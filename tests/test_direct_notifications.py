from __future__ import annotations

import json
import tempfile
import unittest
from contextlib import ExitStack, closing
from pathlib import Path
from unittest.mock import patch

from texting_app import config, settings
from texting_app.db import connect, ensure_conversation, init_db, upsert_message
from texting_app.notifications import direct_configuration
from texting_app.server import _mobile_notifications


class DirectNotificationTests(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        root = Path(self.stack.enter_context(tempfile.TemporaryDirectory()))
        for key, value in (("DATA_DIR", root), ("MEDIA_DIR", root / "media"),
                           ("DB_PATH", root / "test.sqlite"),
                           ("PERSONAL_NUMBERS", ["+15550000001", "+15550000002"])):
            self.stack.enter_context(patch.object(config, key, value))
        self.stack.callback(settings.invalidate_settings_cache)
        settings.invalidate_settings_cache()
        self.conn = self.stack.enter_context(closing(connect()))
        init_db(self.conn)
        settings.update_values({"settings": {
            "notifications.native_enabled": True,
            "notifications.native_delivery": "direct",
            "notifications.direct_endpoint": "https://ntfy.example.test/wakeups",
            "notifications.direct_publish_token": "private-publisher-token",
            "notifications.direct_subscribe_token": "read-only-token",
        }})

    def message(self, index=0, recipient="+15550000001", occurred_at="2026-09-12T10:00:00-04:00"):
        conversation = ensure_conversation(self.conn, ["+15550000003"], [recipient])
        message = upsert_message(
            self.conn, conversation_id=conversation, direction="inbound",
            from_number="+15550000003", to_numbers=[recipient], cc_numbers=[],
            text=f"Message {index}", occurred_at=occurred_at, source="telnyx",
            telnyx_id=f"message-{index}",
        )
        self.conn.commit()
        return message

    def test_phone_gets_only_subscription_credentials(self):
        response = _mobile_notifications(self.conn, {"after_id": ["latest"]})
        self.assertEqual(response["direct"], {
            "endpoint": "https://ntfy.example.test/wakeups/json",
            "authorization": "Bearer read-only-token",
        })
        self.assertNotIn("private-publisher-token", json.dumps(response))
        self.assertNotIn("read-only-token", json.dumps(settings.configured_values()))

    def test_disabling_or_switching_to_poll_removes_subscription(self):
        settings.update_values({"settings": {"notifications.native_delivery": "poll"}})
        self.assertEqual(direct_configuration(), {})
        settings.update_values({"settings": {"notifications.native_delivery": "direct", "notifications.native_enabled": False}})
        self.assertEqual(direct_configuration(), {})

    def test_invalid_direct_configuration_is_rejected_atomically(self):
        for endpoint in ("", "https://ntfy.example.test/", "file:///secret", "http://[invalid",
                         "https://user:password@ntfy.example.test/wakeups", "https://ntfy.example.test/wakeups?auth=secret",
                         "https://ntfy.example.test/wakeups#fragment"):
            with self.subTest(endpoint=endpoint):
                with self.assertRaises(settings.SettingsError):
                    settings.update_values({"settings": {"notifications.direct_endpoint": endpoint, "notifications.ntfy_enabled": True}})
                self.assertEqual(settings.get_value("notifications.direct_endpoint"), "https://ntfy.example.test/wakeups")

    def test_content_topic_cannot_be_shared_with_limited_clients(self):
        with self.assertRaises(settings.SettingsError):
            settings.update_values({"settings": {"notifications.ntfy_endpoint": "https://ntfy.example.test/wakeups/?auth=private"}})

    def test_initial_cursor_uses_highest_insertion_id_without_replaying_history(self):
        self.message(1)
        late = self.message(2, occurred_at="2026-09-11T10:00:00-04:00")
        response = _mobile_notifications(self.conn, {"after_id": ["latest"]})
        self.assertEqual(response["latest_id"], late)
        self.assertEqual(response["notifications"], [])

    def test_empty_inbox_baseline_does_not_skip_first_message(self):
        response = _mobile_notifications(self.conn, {"after_id": ["latest"]})
        self.assertEqual(response["latest_id"], 0)
        first = self.message()
        response = _mobile_notifications(self.conn, {"after_id": ["0"]})
        self.assertEqual([m["message_id"] for m in response["notifications"]], [first])

    def test_late_provider_timestamp_is_delivered_by_id(self):
        first = self.message(1)
        late = self.message(2, occurred_at="2026-09-11T10:00:00-04:00")
        response = _mobile_notifications(self.conn, {"after_id": [str(first)]})
        self.assertEqual([m["message_id"] for m in response["notifications"]], [late])

    def test_pagination_does_not_skip_backlog(self):
        expected = [self.message(index) for index in range(105)]
        received = []
        cursor = 0
        for _ in range(4):
            response = _mobile_notifications(self.conn, {"after_id": [str(cursor)], "limit": ["50"]})
            received.extend(item["message_id"] for item in response["notifications"])
            cursor = response["latest_id"]
            if not response["has_more"]:
                break
        self.assertEqual(received, expected)
        self.assertFalse(response["has_more"])

    def test_limited_user_fetch_remains_scoped(self):
        allowed = self.message(1)
        forbidden = self.message(2, recipient="+15550000002")
        response = _mobile_notifications(self.conn, {"after_id": ["0"]}, "+15550000001", 17)
        self.assertEqual([m["message_id"] for m in response["notifications"]], [allowed])
        self.assertNotEqual(response["latest_id"], forbidden)
        self.assertEqual(response["account_scope"], "limited:17")
        self.assertNotIn("private-publisher-token", json.dumps(response))

    def test_legacy_timestamp_cursor_remains_supported(self):
        first = self.message(1)
        second = self.message(2)
        response = _mobile_notifications(self.conn, {"since": [f"2026-09-12T10:00:00-04:00|{first}"]})
        self.assertEqual([m["message_id"] for m in response["notifications"]], [second])


if __name__ == "__main__":
    unittest.main()
