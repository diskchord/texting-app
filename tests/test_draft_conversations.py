from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from texting_app import config
from texting_app.db import connect, ensure_conversation, init_db, upsert_message
from texting_app.drafts import delete_draft, save_draft
from texting_app.server import _list_conversations


class DraftConversationTests(unittest.TestCase):
    first_number = "+15550000001"
    second_number = "+15550000002"

    def setUp(self) -> None:
        temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(temp_dir.cleanup)
        self.conn = connect(Path(temp_dir.name) / "switchboard.sqlite")
        self.addCleanup(self.conn.close)
        with patch.object(config, "PERSONAL_NUMBERS", []):
            init_db(self.conn)
        self.sequence = 0

    def conversation(self, *, shared: str = "", hidden: bool = False, number: str = "") -> int:
        self.sequence += 1
        remote = f"+1207555{self.sequence:04}"
        own_number = number or self.first_number
        conversation_id = ensure_conversation(self.conn, [remote], [own_number])
        upsert_message(
            self.conn,
            conversation_id=conversation_id,
            direction="inbound",
            from_number=remote,
            to_numbers=[own_number],
            cc_numbers=[],
            text=f"Conversation history {self.sequence}",
            occurred_at=f"2026-10-15T10:{self.sequence:02}:00-04:00",
        )
        if hidden:
            self.conn.execute("UPDATE conversations SET is_archived = 1 WHERE id = ?", (conversation_id,))
        if shared:
            save_draft(self.conn, conversation_id, {"text": shared})
        self.conn.commit()
        return conversation_id

    def listing(self, **query: str) -> dict:
        return _list_conversations(self.conn, {key: [value] for key, value in query.items()})

    def test_drafts_include_shared_and_local_hidden_threads_and_exclude_other_messages(self) -> None:
        shared = self.conversation(shared="Review this reply")
        hidden_shared = self.conversation(shared="Hidden reply", hidden=True)
        local = self.conversation()
        hidden_local = self.conversation(hidden=True)
        scheduled = self.conversation()
        self.conn.execute(
            """
            INSERT INTO scheduled_messages(
              conversation_id, from_number, to_numbers, text, media_urls,
              scheduled_for, status, created_at, updated_at
            ) VALUES (?, ?, '[]', 'Already queued', '[]', ?, 'queued', ?, ?)
            """,
            (scheduled, self.first_number, *["2026-10-16T10:00:00-04:00"] * 3),
        )
        sent = self.conversation()
        upsert_message(
            self.conn,
            conversation_id=sent,
            direction="outbound",
            from_number=self.first_number,
            to_numbers=[f"+1207555{self.sequence:04}"],
            cc_numbers=[],
            text="Already sent",
            status="sent",
            occurred_at="2026-10-16T11:00:00-04:00",
        )
        result = self.listing(drafts="1", local_draft_ids=f"{local},{hidden_local},{shared},{local},999999")
        self.assertEqual([item["id"] for item in result["conversations"]], [hidden_local, local, hidden_shared, shared])
        self.assertFalse(result["has_more"])
        self.assertIsNone(result["conversations"][0]["shared_draft"])
        self.assertEqual(result["conversations"][-1]["shared_draft"]["text"], "Review this reply")

    def test_filter_is_applied_before_pagination(self) -> None:
        first = self.conversation(shared="Old draft")
        second = self.conversation()
        third = self.conversation(shared="Recent draft", hidden=True)
        for _ in range(5):
            self.conversation()
        query = {"drafts": "true", "local_draft_ids": str(second), "limit": "2"}
        first_page = self.listing(**query)
        self.assertEqual([item["id"] for item in first_page["conversations"]], [third, second])
        self.assertTrue(first_page["has_more"])
        cursor = first_page["conversations"][-1]
        second_page = self.listing(**query, before=cursor["sort_at"], before_id=str(cursor["id"]))
        self.assertEqual([item["id"] for item in second_page["conversations"]], [first])
        self.assertFalse(second_page["has_more"])

    def test_local_ids_and_shared_drafts_cannot_bypass_assigned_number_access(self) -> None:
        visible_shared = self.conversation(shared="Visible shared draft", hidden=True)
        visible_local = self.conversation()
        private_shared = self.conversation(shared="Another account's draft", number=self.second_number)
        private_local = self.conversation(number=self.second_number)
        result = _list_conversations(
            self.conn,
            {"drafts": ["1"], "local_draft_ids": [f"{visible_local},{private_local},{private_shared}"]},
            assigned_phone=self.first_number,
        )
        self.assertEqual([item["id"] for item in result["conversations"]], [visible_local, visible_shared])
        private_search = _list_conversations(
            self.conn,
            {"drafts": ["1"], "search": ["Another account"]},
            assigned_phone=self.first_number,
        )
        self.assertEqual(private_search["conversations"], [])

    def test_draft_search_matches_shared_text_and_respects_existing_history_search(self) -> None:
        shared = self.conversation(shared="Please REVIEW the launch checklist")
        local = self.conversation()
        self.conversation(shared="Unrelated proposal")
        result = self.listing(drafts="1", search="launch review")
        self.assertEqual([item["id"] for item in result["conversations"]], [shared])
        self.assertEqual(self.listing(search="launch review")["conversations"], [])
        local_result = self.listing(drafts="1", local_draft_ids=str(local), search="history 2")
        self.assertEqual([item["id"] for item in local_result["conversations"]], [local])
        self.assertEqual(self.listing(drafts="1", search="launch absent")["conversations"], [])

    def test_discard_removes_shared_only_thread_but_keeps_an_independent_local_draft(self) -> None:
        conversation_id = self.conversation(shared="Proposed reply")
        draft = self.listing(drafts="1")["conversations"][0]["shared_draft"]
        delete_draft(self.conn, conversation_id, {"expected_revision": draft["revision"]})
        self.assertEqual(self.listing(drafts="1")["conversations"], [])
        local_result = self.listing(drafts="1", local_draft_ids=str(conversation_id))
        self.assertEqual([item["id"] for item in local_result["conversations"]], [conversation_id])

    def test_local_draft_ids_do_not_change_normal_inbox_or_hidden_views(self) -> None:
        inbox = self.conversation()
        hidden = self.conversation(hidden=True)
        self.assertEqual(
            [item["id"] for item in self.listing(local_draft_ids=str(hidden))["conversations"]],
            [inbox],
        )
        self.assertEqual(
            [item["id"] for item in self.listing(hidden="1", local_draft_ids=str(inbox))["conversations"]],
            [hidden],
        )

    def test_local_draft_ids_are_validated_before_querying(self) -> None:
        for value in ("0", "-1", "1.5", "1) OR 1=1", "9223372036854775808", "²"):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "positive conversation IDs"):
                self.listing(drafts="1", local_draft_ids=value)


if __name__ == "__main__":
    unittest.main()
