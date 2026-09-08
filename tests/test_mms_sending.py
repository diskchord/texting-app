from __future__ import annotations

import hashlib
import json
import tempfile
import unittest
from contextlib import ExitStack, closing
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch
from urllib.parse import urlparse
from uuid import uuid4

from PIL import Image

from texting_app import config, settings
from texting_app.db import connect, init_db
from texting_app.mms_media import MMS_MEDIA_MAX_BYTES
from texting_app.server import (
    schedule_api_message,
    send_api_message,
    send_scheduled_message_now,
)


class MmsSendingTests(unittest.TestCase):
    sender = "+15551230001"
    recipients = ["+12075551234", "+12075551235", "+12075551236"]

    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.root = Path(self.temp_dir.name)
        self.upload_dir = self.root / "uploads"
        self.upload_dir.mkdir()
        self.stack = ExitStack()
        for key, value in {
            "DATA_DIR": self.root,
            "DB_PATH": self.root / "switchboard.sqlite",
            "MEDIA_DIR": self.root / "media",
            "PUBLIC_UPLOAD_DIR": self.upload_dir,
            "PUBLIC_UPLOAD_BASE_URL": "https://switchboard.example/mms",
            "PERSONAL_NUMBERS": [self.sender],
            "TELNYX_API_KEY": "test-key",
            "TELNYX_API_BASE": "https://api.telnyx.com/v2",
            "MESSAGING_PROVIDER": "telnyx",
            "MESSAGING_PROVIDER_BY_NUMBER": {},
        }.items():
            self.stack.enter_context(patch.object(config, key, value))
        settings.invalidate_settings_cache()
        with closing(connect()) as conn:
            init_db(conn)
            conn.commit()
        settings.update_values({"settings": {
            "uploads.public_directory": str(self.upload_dir),
            "uploads.public_base_url": "https://switchboard.example/mms",
            "messaging.provider": "telnyx",
            "messaging.provider_by_number": "{}",
            "telnyx.api_key": "test-key",
        }})
        self.original = self.upload_dir / "phone-photo.jpg"
        Image.effect_noise((2400, 1800), 100).convert("RGB").save(self.original, quality=100)
        self.original_hash = hashlib.sha256(self.original.read_bytes()).hexdigest()
        self.assertGreater(self.original.stat().st_size, 1_000_000)

    def tearDown(self) -> None:
        settings.invalidate_settings_cache()
        self.stack.close()
        self.temp_dir.cleanup()

    def _draft(self, path: Path | None = None) -> dict:
        return {
            "from_number": self.sender,
            "to_numbers": self.recipients,
            "text": "Sorry",
            "media_urls": [f"https://switchboard.example/mms/{(path or self.original).name}"],
        }

    def _provider_response(self, _url: str, payload: dict, _key: str) -> dict:
        return {
            "data": {
                "id": str(uuid4()),
                "received_at": "2026-09-07T21:44:24Z",
                "to": [{"phone_number": phone, "status": "queued"} for phone in self.recipients],
            }
        }

    def _assert_prepared_attachment(self, message_id: int, provider_request) -> str:
        endpoint, payload, _key = provider_request.call_args.args
        self.assertEqual(endpoint, "https://api.telnyx.com/v2/messages/group_mms")
        self.assertEqual(payload["to"], self.recipients)
        self.assertEqual(payload["text"], "Sorry")
        sent_url = payload["media_urls"][0]
        self.assertNotEqual(sent_url, self._draft()["media_urls"][0])
        sent_file = self.upload_dir / Path(urlparse(sent_url).path).name
        self.assertLessEqual(sent_file.stat().st_size, MMS_MEDIA_MAX_BYTES)
        with Image.open(sent_file) as image:
            self.assertEqual(image.format, "JPEG")
            image.verify()
        with closing(connect()) as conn:
            attachment = conn.execute("SELECT * FROM attachments WHERE message_id = ?", (message_id,)).fetchone()
        self.assertEqual(attachment["remote_url"], sent_url)
        self.assertEqual(attachment["local_path"], str(sent_file))
        self.assertEqual(attachment["content_type"], "image/jpeg")
        self.assertEqual(attachment["size"], sent_file.stat().st_size)
        self.assertEqual(hashlib.sha256(self.original.read_bytes()).hexdigest(), self.original_hash)
        return sent_url

    def test_immediate_group_send_and_manual_retry_use_prepared_attachment(self) -> None:
        with patch("texting_app.telnyx._json_request", side_effect=self._provider_response) as request:
            result = send_api_message(self._draft())
        sent_url = self._assert_prepared_attachment(result["message_id"], request)
        retry_draft = {**self._draft(), "media_urls": [sent_url]}
        with patch("texting_app.telnyx._json_request", side_effect=self._provider_response) as request:
            retry = send_api_message(retry_draft)
        self.assertEqual(request.call_args.args[1]["media_urls"], [sent_url])
        self.assertNotEqual(retry["message_id"], result["message_id"])

    def test_scheduled_send_prepares_media_and_records_derivative_metadata(self) -> None:
        draft = {
            **self._draft(),
            "scheduled_for": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
        }
        scheduled = schedule_api_message(draft)["scheduled_message"]
        with patch("texting_app.telnyx._json_request", side_effect=self._provider_response) as request:
            result = send_scheduled_message_now(scheduled["id"])
        self.assertTrue(result["sent"])
        self._assert_prepared_attachment(result["scheduled_message"]["message_id"], request)

    def test_oversized_unconvertible_media_fails_before_provider_submission(self) -> None:
        video = self.upload_dir / "clip.mp4"
        video.write_bytes(b"x" * (MMS_MEDIA_MAX_BYTES + 1))
        with patch("texting_app.telnyx._json_request") as request:
            with self.assertRaises(ValueError):
                send_api_message(self._draft(video))
        request.assert_not_called()

        scheduled = schedule_api_message({
            **self._draft(video),
            "scheduled_for": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
        })["scheduled_message"]
        with patch("texting_app.telnyx._json_request") as request, patch("builtins.print"):
            result = send_scheduled_message_now(scheduled["id"])
        request.assert_not_called()
        self.assertFalse(result["sent"])
        self.assertEqual(result["scheduled_message"]["status"], "failed")
        self.assertTrue(result["scheduled_message"]["failure"])
        with closing(connect()) as conn:
            row = conn.execute("SELECT media_urls FROM scheduled_messages WHERE id = ?", (scheduled["id"],)).fetchone()
        self.assertEqual(json.loads(row["media_urls"]), self._draft(video)["media_urls"])


if __name__ == "__main__":
    unittest.main()
