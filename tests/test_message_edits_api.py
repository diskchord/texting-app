from __future__ import annotations

import tempfile
import unittest
from contextlib import ExitStack
from pathlib import Path
from unittest.mock import patch

from texting_app import config
from texting_app.assistant_api import (
    get_conversation_context,
    list_conversations,
    list_unread_conversations,
    list_unresolved_action_reviews,
    record_action_review,
)
from texting_app.db import connect, ensure_conversation, init_db, upsert_message
from texting_app.message_edits import reconcile_message_edits
from texting_app.server import _get_messages


class EditedMessageApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        directory = Path(self.stack.enter_context(tempfile.TemporaryDirectory()))
        self.stack.enter_context(patch.object(config, "DB_PATH", directory / "messages.sqlite"))
        self.stack.enter_context(patch.object(config, "PERSONAL_NUMBERS", []))
        self.conn = connect()
        self.addCleanup(self.conn.close)
        init_db(self.conn)
        self.sender = "+12075551234"
        self.recipient = "+15551230001"
        self.conversation_id = ensure_conversation(self.conn, [self.sender], [self.recipient])

    def message(self, text: str, minute: int, recipient: str | None = None) -> int:
        message_id = upsert_message(
            self.conn,
            conversation_id=self.conversation_id,
            direction="inbound",
            from_number=self.sender,
            to_numbers=[recipient or self.recipient],
            cc_numbers=[],
            text=text,
            occurred_at=f"2026-09-17T10:{minute:02d}:00-04:00",
        )
        reconcile_message_edits(self.conn, self.conversation_id)
        self.conn.commit()
        return message_id

    def test_assistant_sees_current_message_and_reviews_new_edits_once(self) -> None:
        original = self.message("Please print the green invoice.", 0)
        edit = self.message('Edited to “Please print the blue invoice.”', 1)

        context = get_conversation_context(self.conversation_id, {"message_limit": ["1"]})
        self.assertEqual(len(context["messages"]), 1)
        message = context["messages"][0]
        self.assertEqual(message["id"], original)
        self.assertEqual(message["text"], "Please print the blue invoice.")
        self.assertEqual(message["read_through_message_id"], edit)
        self.assertEqual(message["edit_history"][0]["text"], "Please print the green invoice.")

        summary = list_unread_conversations({})["conversations"][0]
        self.assertEqual(summary["unread_count"], 1)
        self.assertEqual(summary["latest_unread_message_id"], edit)
        self.assertEqual(summary["latest_unread_canonical_message_id"], original)
        self.assertEqual(summary["latest_unread_text"], message["text"])
        record_action_review({"conversation_id": self.conversation_id, "through_message_id": edit})
        self.assertEqual(list_unread_conversations({})["conversations"], [])

        later_edit = self.message('Edited to “Please print the red invoice.”', 2)
        reopened = list_unread_conversations({})["conversations"][0]
        self.assertEqual(reopened["latest_unread_message_id"], later_edit)
        self.assertEqual(reopened["unread_count"], 1)
        review = list_unresolved_action_reviews({})["action_reviews"][0]
        self.assertTrue(review["has_new_messages"])
        self.assertEqual(review["through_message_text"], "Please print the red invoice.")

    def test_all_history_finds_read_edits_and_pages_by_canonical_messages(self) -> None:
        original = self.message("Please print the green invoice.", 0)
        newer = self.message("Another unrelated question.", 1)
        edit = self.message('Edited to “Please print the blue invoice.”', 2)
        self.conn.execute(
            "UPDATE conversations SET dealt_with_at = ? WHERE id = ?",
            ("2026-09-17T10:03:00-04:00", self.conversation_id),
        )
        self.conn.commit()

        self.assertEqual(list_unread_conversations({})["conversations"], [])
        summary = list_conversations({"scope": ["all"]})["conversations"][0]
        self.assertFalse(summary["is_unread"])
        self.assertEqual(summary["latest_message_id"], edit)
        self.assertEqual(summary["latest_message_canonical_message_id"], original)
        self.assertEqual(summary["latest_message_text"], "Please print the blue invoice.")
        self.assertIsNone(summary["latest_unread_message_id"])

        first = get_conversation_context(self.conversation_id, {"message_limit": ["1"]})
        self.assertEqual([message["id"] for message in first["messages"]], [newer])
        self.assertTrue(first["has_more"])
        older = get_conversation_context(self.conversation_id, {
            "message_limit": ["1"],
            "before": [first["next_before"]],
            "before_id": [str(first["next_before_id"])],
        })
        self.assertEqual([message["id"] for message in older["messages"]], [original])
        self.assertEqual(older["messages"][0]["read_through_message_id"], edit)
        self.assertEqual(older["messages"][0]["text"], "Please print the blue invoice.")
        self.assertEqual(older["messages"][0]["edit_history"][0]["text"], "Please print the green invoice.")
        self.assertFalse(older["has_more"])
        self.assertIsNone(older["next_before"])
        self.assertIsNone(older["next_before_id"])

    def test_refresh_returns_old_canonical_and_removes_cached_notice_without_skewing_page(self) -> None:
        original = self.message("Please print the green invoice.", 0)
        edit = self.message('Edited to “Please print the blue invoice.”', 1)
        newest = self.message("Another unrelated question.", 2)

        result = _get_messages(self.conn, self.conversation_id, {
            "limit": ["1"], "loaded_after": ["2026-09-17T10:01:00-04:00"],
            "loaded_after_id": [str(edit)],
        })
        self.assertEqual([message["id"] for message in result["messages"]], [newest])
        self.assertEqual(result["older_count"], 1)
        self.assertTrue(result["has_more"])
        self.assertEqual(result["replaced_message_ids"], [edit])
        self.assertEqual([message["id"] for message in result["updated_messages"]], [original])
        self.assertEqual(result["updated_messages"][0]["text"], "Please print the blue invoice.")

    def test_refresh_updates_obey_phone_and_conversation_scope(self) -> None:
        original = self.message("Please print the green invoice.", 0)
        self.message('Edited to “Please print the blue invoice.”', 1)
        other_number = "+15551230002"
        ensure_conversation(self.conn, [self.sender], [other_number])
        private = self.message("Private message for another account.", 2, other_number)
        private_edit = self.message('Edited to “Private message for the second account.”', 3, other_number)
        other_conversation = ensure_conversation(self.conn, ["+12075559876"], [self.recipient])
        other = upsert_message(
            self.conn, conversation_id=other_conversation, direction="inbound",
            from_number="+12075559876", to_numbers=[self.recipient], cc_numbers=[],
            text="Different conversation.", occurred_at="2026-09-17T10:04:00-04:00",
        )
        result = _get_messages(self.conn, self.conversation_id, {
            "limit": ["1"], "loaded_after": ["2026-09-17T10:00:00-04:00"],
            "loaded_after_id": [str(original)],
        }, assigned_phone=self.recipient, limited_user_id=1)
        self.assertEqual([message["id"] for message in result["messages"]], [original])
        self.assertEqual(result["updated_messages"], [])
        self.assertEqual(len(result["replaced_message_ids"]), 1)
        self.assertNotIn(private_edit, result["replaced_message_ids"])
        self.assertEqual(result["older_count"], 0)

    def test_cached_notice_replacement_fills_gap_before_cached_page_with_scoped_messages(self) -> None:
        original = self.message("Please print the green invoice.", 0)
        intervening = [self.message(f"Unrelated message number {minute}.", minute) for minute in range(1, 5)]
        private = self.message("Private message for another phone number.", 2, "+15551230002")
        edit = self.message('Edited to “Please print the blue invoice.”', 5)
        newest = self.message("Newest conversation message.", 6)

        result = _get_messages(self.conn, self.conversation_id, {
            "limit": ["1"], "loaded_after": ["2026-09-17T10:05:00-04:00"],
            "loaded_after_id": [str(edit)],
        }, assigned_phone=self.recipient, limited_user_id=1)

        self.assertEqual([message["id"] for message in result["messages"]], [newest])
        updates = {message["id"] for message in result["updated_messages"]}
        self.assertEqual(updates, {original, *intervening})
        self.assertNotIn(private, updates)
        self.assertEqual(result["replaced_message_ids"], [edit])
        self.assertEqual(result["older_count"], len(updates))


if __name__ == "__main__":
    unittest.main()
