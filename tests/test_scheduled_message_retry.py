from __future__ import annotations

import tempfile
import unittest
from contextlib import ExitStack, closing
from pathlib import Path
from unittest.mock import patch

from texting_app import config
from texting_app.db import connect, ensure_conversation, init_db
from texting_app.server import process_due_scheduled_messages, send_scheduled_message_now


class ScheduledMessageRetryTests(unittest.TestCase):
    sender = "+15551230001"
    recipient = "+12075551234"

    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        root = Path(self.temp_dir.name)
        self.stack = ExitStack()
        self.stack.enter_context(patch.object(config, "DATA_DIR", root))
        self.stack.enter_context(patch.object(config, "MEDIA_DIR", root / "media"))
        self.stack.enter_context(patch.object(config, "DB_PATH", root / "switchboard.sqlite"))
        self.stack.enter_context(patch.object(config, "PERSONAL_NUMBERS", [self.sender]))
        with closing(connect()) as conn:
            init_db(conn)
            self.conversation_id = ensure_conversation(
                conn,
                [self.recipient],
                [self.sender],
            )
            conn.commit()

    def tearDown(self) -> None:
        self.stack.close()
        self.temp_dir.cleanup()

    def _insert_scheduled_message(
        self,
        *,
        status: str = "failed",
        failure: str = "Provider rejected the first attempt",
    ) -> int:
        with closing(connect()) as conn:
            cursor = conn.execute(
                """
                INSERT INTO scheduled_messages(
                  conversation_id, from_number, to_numbers, text, media_urls,
                  scheduled_for, status, provider, failure, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, 'telnyx', ?, ?, ?)
                """,
                (
                    self.conversation_id,
                    self.sender,
                    f'["{self.recipient}"]',
                    "Retry this message",
                    '["https://switchboard.example/uploads/photo.jpg"]',
                    "2026-08-27T09:00:00-04:00",
                    status,
                    failure,
                    "2026-08-27T08:55:00-04:00",
                    "2026-08-27T09:01:00-04:00",
                ),
            )
            conn.commit()
            return int(cursor.lastrowid)

    def _scheduled_row(self, scheduled_id: int) -> dict:
        with closing(connect()) as conn:
            row = conn.execute(
                "SELECT * FROM scheduled_messages WHERE id = ?",
                (scheduled_id,),
            ).fetchone()
            self.assertIsNotNone(row)
            return dict(row)

    def test_send_now_sends_both_queued_and_failed_scheduled_messages(self) -> None:
        for initial_status in ("queued", "failed"):
            with self.subTest(initial_status=initial_status):
                scheduled_id = self._insert_scheduled_message(status=initial_status)
                with patch(
                    "texting_app.server.send_provider_message",
                    return_value={"provider": "telnyx"},
                ) as send_provider:
                    result = send_scheduled_message_now(scheduled_id)

                send_provider.assert_called_once_with(
                    from_number=self.sender,
                    to_numbers=[self.recipient],
                    text="Retry this message",
                    media_urls=["https://switchboard.example/uploads/photo.jpg"],
                    conversation_id=self.conversation_id,
                )
                self.assertTrue(result["sent"])
                self.assertEqual(result["scheduled_message"]["status"], "sent")
                row = self._scheduled_row(scheduled_id)
                self.assertEqual(row["status"], "sent")
                self.assertEqual(row["provider"], "telnyx")
                self.assertEqual(row["failure"], "")
                self.assertTrue(row["sent_at"])

    def test_failed_retry_records_the_latest_error_and_can_be_retried_again(self) -> None:
        scheduled_id = self._insert_scheduled_message()

        with patch(
            "texting_app.server.send_provider_message",
            side_effect=RuntimeError("Provider is still unavailable"),
        ), patch("builtins.print"):
            failed_result = send_scheduled_message_now(scheduled_id)

        self.assertFalse(failed_result["sent"])
        self.assertEqual(failed_result["scheduled_message"]["status"], "failed")
        self.assertEqual(
            failed_result["scheduled_message"]["failure"],
            "Provider is still unavailable",
        )
        failed_row = self._scheduled_row(scheduled_id)
        self.assertEqual(failed_row["status"], "failed")
        self.assertEqual(failed_row["failure"], "Provider is still unavailable")

        with patch(
            "texting_app.server.send_provider_message",
            return_value={"provider": "twilio"},
        ) as send_provider:
            successful_result = send_scheduled_message_now(scheduled_id)

        send_provider.assert_called_once()
        self.assertTrue(successful_result["sent"])
        retried_row = self._scheduled_row(scheduled_id)
        self.assertEqual(retried_row["status"], "sent")
        self.assertEqual(retried_row["provider"], "twilio")
        self.assertEqual(retried_row["failure"], "")

    def test_background_worker_does_not_automatically_retry_failed_messages(self) -> None:
        scheduled_id = self._insert_scheduled_message()

        with patch("texting_app.server.send_provider_message") as send_provider:
            processed = process_due_scheduled_messages()

        self.assertEqual(processed, 0)
        send_provider.assert_not_called()
        row = self._scheduled_row(scheduled_id)
        self.assertEqual(row["status"], "failed")
        self.assertEqual(row["failure"], "Provider rejected the first attempt")

    def test_send_now_rejects_a_scheduled_message_already_being_sent(self) -> None:
        scheduled_id = self._insert_scheduled_message(status="sending", failure="")

        with patch("texting_app.server.send_provider_message") as send_provider:
            with self.assertRaisesRegex(ValueError, "queued|failed|retried|sent now"):
                send_scheduled_message_now(scheduled_id)

        send_provider.assert_not_called()


if __name__ == "__main__":
    unittest.main()
