from __future__ import annotations

import tempfile
import unittest
from contextlib import ExitStack
from datetime import datetime, timedelta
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
from texting_app.db import add_attachment, connect, ensure_conversation, init_db, upsert_message


SELF_NUMBER = "+15551230001"
JANE_NUMBER = "+12075551234"
ROBERT_NUMBER = "+12075559876"


class AssistantApiDataTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        root = Path(self.temp_dir.name)
        self.stack = ExitStack()
        self.stack.enter_context(patch.object(config, "DATA_DIR", root))
        self.stack.enter_context(patch.object(config, "MEDIA_DIR", root / "media"))
        self.stack.enter_context(patch.object(config, "DB_PATH", root / "switchboard.sqlite"))
        self.stack.enter_context(patch.object(config, "PERSONAL_NUMBERS", [SELF_NUMBER]))

        conn = connect()
        init_db(conn)
        self.jane_conversation_id = ensure_conversation(
            conn, [JANE_NUMBER], [SELF_NUMBER]
        )
        jane_contact_id = conn.execute(
            """
            SELECT contact_id FROM conversation_participants
            WHERE conversation_id = ? AND role = 'participant'
            """,
            (self.jane_conversation_id,),
        ).fetchone()["contact_id"]
        conn.execute(
            "UPDATE contacts SET display_name = 'Jane Smith' WHERE id = ?",
            (jane_contact_id,),
        )
        conn.execute(
            "INSERT INTO contact_emails(contact_id, email, label) VALUES (?, ?, ?)",
            (jane_contact_id, "jane@example.com", "home"),
        )
        self.jane_message_1 = upsert_message(
            conn,
            conversation_id=self.jane_conversation_id,
            direction="inbound",
            from_number=JANE_NUMBER,
            to_numbers=[SELF_NUMBER],
            cc_numbers=[],
            text="Hello, this is Jane.",
            occurred_at="2026-07-31T10:00:00-04:00",
        )
        self.jane_message_2 = upsert_message(
            conn,
            conversation_id=self.jane_conversation_id,
            direction="inbound",
            from_number=JANE_NUMBER,
            to_numbers=[SELF_NUMBER],
            cc_numbers=[],
            text="Could we move next Monday's appointment?",
            occurred_at="2026-07-31T10:01:00-04:00",
        )
        add_attachment(
            conn,
            self.jane_message_2,
            content_type="image/jpeg",
            size=42,
            filename="piano.jpg",
        )
        conn.execute(
            """
            INSERT INTO scheduled_messages(
              conversation_id, from_number, to_numbers, text, media_urls,
              scheduled_for, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, '[]', ?, 'queued', ?, ?)
            """,
            (
                self.jane_conversation_id,
                SELF_NUMBER,
                f'["{JANE_NUMBER}"]',
                "Existing queued reply",
                "2026-07-31T12:00:00-04:00",
                "2026-07-31T10:02:00-04:00",
                "2026-07-31T10:02:00-04:00",
            ),
        )

        self.robert_conversation_id = ensure_conversation(
            conn, [ROBERT_NUMBER], [SELF_NUMBER]
        )
        robert_contact_id = conn.execute(
            """
            SELECT contact_id FROM conversation_participants
            WHERE conversation_id = ? AND role = 'participant'
            """,
            (self.robert_conversation_id,),
        ).fetchone()["contact_id"]
        conn.execute(
            "UPDATE contacts SET display_name = 'Robert Jones' WHERE id = ?",
            (robert_contact_id,),
        )
        self.robert_message = upsert_message(
            conn,
            conversation_id=self.robert_conversation_id,
            direction="inbound",
            from_number=ROBERT_NUMBER,
            to_numbers=[SELF_NUMBER],
            cc_numbers=[],
            text="No transcript available.",
            occurred_at="2026-07-31T09:00:00-04:00",
            message_type="Voicemail",
        )
        conn.execute(
            "UPDATE conversations SET is_archived = 1 WHERE id = ?",
            (self.robert_conversation_id,),
        )
        conn.commit()
        conn.close()

    def tearDown(self) -> None:
        self.stack.close()
        self.temp_dir.cleanup()

    def test_unread_summaries_are_minimal_filterable_and_do_not_change_unread_state(self) -> None:
        before = self._conversation_markers(self.jane_conversation_id)

        result = list_unread_conversations({})

        self.assertEqual(result, list_conversations({}))
        self.assertFalse(result["has_more"])
        self.assertEqual(len(result["conversations"]), 1)
        summary = result["conversations"][0]
        self.assertEqual(summary["conversation_id"], self.jane_conversation_id)
        self.assertEqual(summary["contact_name"], "Jane Smith")
        self.assertEqual(summary["phone_number"], JANE_NUMBER)
        self.assertEqual(summary["personal_numbers"], [SELF_NUMBER])
        self.assertEqual(summary["latest_unread_message_id"], self.jane_message_2)
        self.assertEqual(
            summary["latest_unread_text"],
            "Could we move next Monday's appointment?",
        )
        self.assertEqual(summary["unread_count"], 2)
        self.assertTrue(summary["has_media"])
        self.assertFalse(summary["has_voicemail"])
        self.assertTrue(summary["pending_scheduled_message"])
        self.assertIsNone(summary["review"])
        self.assertEqual(self._conversation_markers(self.jane_conversation_id), before)

        hidden = list_unread_conversations({"include_hidden": ["true"]})
        self.assertEqual(len(hidden["conversations"]), 2)
        voicemail = next(
            item
            for item in hidden["conversations"]
            if item["conversation_id"] == self.robert_conversation_id
        )
        self.assertTrue(voicemail["has_voicemail"])
        self.assertTrue(voicemail["is_hidden"])

        no_match = list_unread_conversations(
            {"personal_number": ["+15559999999"]}
        )
        self.assertEqual(no_match["conversations"], [])

    def test_later_outbound_does_not_mask_an_earlier_unread_inbound(self) -> None:
        conn = connect()
        upsert_message(
            conn,
            conversation_id=self.jane_conversation_id,
            direction="outbound",
            from_number=SELF_NUMBER,
            to_numbers=[JANE_NUMBER],
            cc_numbers=[],
            text="A reply sent by another viewer",
            occurred_at="2026-07-31T10:02:00-04:00",
            status="sent",
        )
        conn.commit()
        conn.close()

        result = list_unread_conversations({})
        context = get_conversation_context(self.jane_conversation_id, {})

        self.assertEqual(
            [item["conversation_id"] for item in result["conversations"]],
            [self.jane_conversation_id],
        )
        summary = result["conversations"][0]
        self.assertEqual(summary["latest_unread_message_id"], self.jane_message_2)
        self.assertEqual(summary["unread_count"], 2)
        self.assertTrue(context["conversation"]["is_unread"])

    def test_context_is_bounded_and_includes_contacts_media_and_queued_messages(self) -> None:
        result = get_conversation_context(
            self.jane_conversation_id, {"message_limit": ["1"]}
        )

        self.assertTrue(result["has_more"])
        self.assertEqual([message["id"] for message in result["messages"]], [self.jane_message_2])
        self.assertTrue(result["messages"][0]["has_media"])
        self.assertEqual(result["messages"][0]["attachments"][0]["filename"], "piano.jpg")
        participant = next(
            item
            for item in result["conversation"]["participants"]
            if item["role"] == "participant"
        )
        self.assertEqual(participant["contact"]["display_name"], "Jane Smith")
        self.assertEqual(
            participant["contact"]["emails"],
            [{"email": "jane@example.com", "label": "home"}],
        )
        self.assertTrue(result["conversation"]["is_unread"])
        self.assertEqual(
            result["pending_scheduled_messages"][0]["text"],
            "Existing queued reply",
        )

    def test_reviews_suppress_repeats_reopen_on_inbound_and_preserve_unread_state(self) -> None:
        before = self._conversation_markers(self.jane_conversation_id)
        created = record_action_review(
            {
                "conversation_id": self.jane_conversation_id,
                "through_message_id": self.jane_message_2,
                "state": "presented",
                "analysis_version": "triage-v1",
            }
        )["action_review"]
        self.assertEqual(created["state"], "presented")
        self.assertEqual(created["analysis_version"], "triage-v1")
        self.assertEqual(self._conversation_markers(self.jane_conversation_id), before)

        suppressed = list_unread_conversations({})
        self.assertEqual(suppressed["conversations"], [])
        all_unread = list_unread_conversations(
            {"only_new_since_last_review": ["false"]}
        )
        self.assertEqual(all_unread["conversations"][0]["review"]["state"], "presented")

        conn = connect()
        new_message_id = upsert_message(
            conn,
            conversation_id=self.jane_conversation_id,
            direction="inbound",
            from_number=JANE_NUMBER,
            to_numbers=[SELF_NUMBER],
            cc_numbers=[],
            text="Wednesday or Friday morning might work.",
            occurred_at="2026-07-31T10:03:00-04:00",
        )
        conn.commit()
        conn.close()

        reopened = list_unread_conversations({})
        self.assertEqual(reopened["conversations"][0]["latest_unread_message_id"], new_message_id)
        unresolved = list_unresolved_action_reviews({})["action_reviews"]
        self.assertEqual(len(unresolved), 1)
        self.assertTrue(unresolved[0]["has_new_messages"])

    def test_deferred_review_returns_after_expiry_and_upsert_keeps_first_timestamp(self) -> None:
        first = record_action_review(
            {
                "conversation_id": self.jane_conversation_id,
                "through_message_id": self.jane_message_2,
                "state": "deferred",
                "defer_until": "2099-08-01T09:00:00-04:00",
            }
        )["action_review"]
        self.assertEqual(list_unread_conversations({})["conversations"], [])

        second = record_action_review(
            {
                "conversation_id": self.jane_conversation_id,
                "through_message_id": self.jane_message_2,
                "state": "deferred",
                "defer_until": "2020-08-01T09:00:00-04:00",
            }
        )["action_review"]
        self.assertEqual(second["first_presented_at"], first["first_presented_at"])
        due = list_unread_conversations({})["conversations"]
        self.assertEqual(len(due), 1)
        unresolved = list_unresolved_action_reviews({})["action_reviews"]
        self.assertTrue(unresolved[0]["deferral_expired"])

    def test_review_validation_rejects_a_message_from_another_conversation(self) -> None:
        with self.assertRaisesRegex(ValueError, "does not belong"):
            record_action_review(
                {
                    "conversation_id": self.jane_conversation_id,
                    "through_message_id": self.robert_message,
                    "state": "resolved",
                }
            )

    def test_all_scope_discovers_read_reviewed_and_outbound_only_conversations(self) -> None:
        record_action_review(
            {
                "conversation_id": self.jane_conversation_id,
                "through_message_id": self.jane_message_2,
                "state": "presented",
            }
        )
        conn = connect()
        conn.execute(
            "UPDATE conversations SET dealt_with_at = ?, is_archived = 0 WHERE id = ?",
            ("2026-07-31T11:00:00-04:00", self.robert_conversation_id),
        )
        outbound_conversation = ensure_conversation(conn, ["+12075550000"], [SELF_NUMBER])
        outbound_message = upsert_message(
            conn,
            conversation_id=outbound_conversation,
            direction="outbound",
            from_number=SELF_NUMBER,
            to_numbers=["+12075550000"],
            cc_numbers=[],
            text="Checking in on an old conversation.",
            occurred_at="2026-07-31T12:00:00-04:00",
            status="sent",
        )
        conn.commit()
        before_reviews = [tuple(row) for row in conn.execute("SELECT * FROM assistant_action_reviews")]
        conn.close()
        conversation_ids = [self.jane_conversation_id, self.robert_conversation_id, outbound_conversation]
        before_markers = {item: self._conversation_markers(item) for item in conversation_ids}

        self.assertEqual(list_conversations({})["conversations"], [])
        self.assertEqual(list_unread_conversations({})["conversations"], [])
        self.assertEqual(list_unread_conversations({"scope": ["all"]})["conversations"], [])
        unread = list_conversations({"scope": ["unread"], "only_new_since_last_review": ["false"]})
        self.assertEqual([item["conversation_id"] for item in unread["conversations"]], [self.jane_conversation_id])

        result = list_conversations({"scope": ["all"]})
        summaries = {item["conversation_id"]: item for item in result["conversations"]}
        self.assertEqual(set(summaries), set(conversation_ids))
        self.assertEqual(summaries[self.jane_conversation_id]["review"]["state"], "presented")
        self.assertTrue(summaries[self.jane_conversation_id]["is_unread"])
        for conversation_id, message_id in (
            (self.robert_conversation_id, self.robert_message),
            (outbound_conversation, outbound_message),
        ):
            with self.subTest(conversation_id=conversation_id):
                summary = summaries[conversation_id]
                self.assertFalse(summary["is_unread"])
                self.assertEqual(summary["unread_count"], 0)
                self.assertIsNone(summary["latest_unread_message_id"])
                self.assertIsNone(summary["latest_unread_canonical_message_id"])
                self.assertIsNone(summary["latest_unread_text"])
                self.assertEqual(summary["latest_message_id"], message_id)
                self.assertEqual(summary["latest_message_canonical_message_id"], message_id)
        self.assertEqual(summaries[outbound_conversation]["latest_message_text"], "Checking in on an old conversation.")
        self.assertEqual(summaries[outbound_conversation]["latest_message_direction"], "outbound")

        new_only = list_conversations({"scope": ["all"], "only_new_since_last_review": ["true"]})
        self.assertNotIn(self.jane_conversation_id, [item["conversation_id"] for item in new_only["conversations"]])
        for conversation_id in conversation_ids:
            get_conversation_context(conversation_id, {})
        self.assertEqual({item: self._conversation_markers(item) for item in conversation_ids}, before_markers)
        conn = connect()
        self.assertEqual([tuple(row) for row in conn.execute("SELECT * FROM assistant_action_reviews")], before_reviews)
        conn.close()

    def test_scope_uses_its_latest_message_for_summary_and_ordering(self) -> None:
        conn = connect()
        outbound_id = upsert_message(
            conn,
            conversation_id=self.robert_conversation_id,
            direction="outbound",
            from_number=SELF_NUMBER,
            to_numbers=[ROBERT_NUMBER],
            cc_numbers=[],
            text="A newer outbound message",
            occurred_at="2026-07-31T12:00:00-04:00",
        )
        conn.commit()
        conn.close()

        unread = list_conversations({"scope": ["unread"], "include_hidden": ["true"]})["conversations"]
        all_messages = list_conversations({"scope": ["all"], "include_hidden": ["true"]})["conversations"]
        self.assertEqual([item["conversation_id"] for item in unread], [self.jane_conversation_id, self.robert_conversation_id])
        self.assertEqual([item["conversation_id"] for item in all_messages], [self.robert_conversation_id, self.jane_conversation_id])
        self.assertEqual(unread[1]["latest_message_id"], self.robert_message)
        self.assertEqual(all_messages[0]["latest_message_id"], outbound_id)
        self.assertEqual(all_messages[0]["latest_unread_message_id"], self.robert_message)

    def test_all_scope_preserves_hidden_and_personal_number_filters(self) -> None:
        conn = connect()
        other_self = "+15551230002"
        other_conversation = ensure_conversation(conn, [JANE_NUMBER], [other_self])
        upsert_message(
            conn,
            conversation_id=other_conversation,
            direction="outbound",
            from_number=other_self,
            to_numbers=[JANE_NUMBER],
            cc_numbers=[],
            text="From another personal number",
            occurred_at="2026-07-31T12:00:00-04:00",
        )
        conn.commit()
        conn.close()

        for include_hidden, expected in (
            ("false", {self.jane_conversation_id}),
            ("true", {self.jane_conversation_id, self.robert_conversation_id}),
        ):
            with self.subTest(include_hidden=include_hidden):
                result = list_conversations({"scope": ["all"], "include_hidden": [include_hidden], "personal_number": [SELF_NUMBER]})
                self.assertEqual({item["conversation_id"] for item in result["conversations"]}, expected)
        result = list_conversations({"scope": ["all"], "personal_number": [other_self]})
        self.assertEqual([item["conversation_id"] for item in result["conversations"]], [other_conversation])

    def test_conversation_cursor_reaches_more_than_one_hundred_with_ties_and_old_imports(self) -> None:
        conn = connect()
        base = datetime.fromisoformat("2026-08-01T12:00:00-04:00")
        expected = [("2026-07-31T10:01:00-04:00", self.jane_message_2, self.jane_conversation_id)]
        for index in range(105):
            phone = f"+1207666{index:04d}"
            conversation_id = ensure_conversation(conn, [phone], [SELF_NUMBER])
            occurred_at = (base + timedelta(seconds=((index * 17) % 105) // 3)).isoformat()
            message_id = upsert_message(
                conn,
                conversation_id=conversation_id,
                direction="inbound",
                from_number=phone,
                to_numbers=[SELF_NUMBER],
                cc_numbers=[],
                text=f"History {index}",
                occurred_at=occurred_at,
            )
            expected.append((occurred_at, message_id, conversation_id))
        conn.commit()
        conn.close()

        for scope in ("all", "unread"):
            with self.subTest(scope=scope):
                query = {"scope": [scope], "limit": ["40"]}
                seen = []
                for _ in range(4):
                    page = list_conversations(query)
                    seen.extend(item["conversation_id"] for item in page["conversations"])
                    if not page["has_more"]:
                        self.assertIsNone(page["next_before"])
                        self.assertIsNone(page["next_before_id"])
                        break
                    final_summary = page["conversations"][-1]
                    self.assertEqual(page["next_before"], final_summary["latest_message_at"])
                    self.assertEqual(page["next_before_id"], final_summary["latest_message_id"])
                    query["before"] = [page["next_before"]]
                    query["before_id"] = [str(page["next_before_id"])]
                else:
                    self.fail("Conversation pagination did not terminate")
                self.assertEqual(seen, [item[2] for item in sorted(expected, reverse=True)])

    def test_context_cursor_reaches_older_history_without_duplicate_or_edit_notice_messages(self) -> None:
        conn = connect()
        base = datetime.fromisoformat("2026-08-01T12:00:00-04:00")
        expected = [("2026-07-31T10:00:00-04:00", self.jane_message_1), ("2026-07-31T10:01:00-04:00", self.jane_message_2)]
        for index in range(105):
            occurred_at = (base + timedelta(seconds=((index * 17) % 105) // 3)).isoformat()
            message_id = upsert_message(
                conn,
                conversation_id=self.jane_conversation_id,
                direction="inbound",
                from_number=JANE_NUMBER,
                to_numbers=[SELF_NUMBER],
                cc_numbers=[],
                text=f"Historical message {index}",
                occurred_at=occurred_at,
            )
            expected.append((occurred_at, message_id))
        edit_id = upsert_message(
            conn,
            conversation_id=self.jane_conversation_id,
            direction="inbound",
            from_number=JANE_NUMBER,
            to_numbers=[SELF_NUMBER],
            cc_numbers=[],
            text="Edited message notice",
            occurred_at="2026-08-02T12:00:00-04:00",
        )
        conn.execute("UPDATE messages SET edit_of_message_id = ? WHERE id = ?", (self.jane_message_2, edit_id))
        conn.commit()
        conn.close()

        query = {"message_limit": ["40"]}
        seen = []
        for _ in range(4):
            page = get_conversation_context(self.jane_conversation_id, query)
            messages = page["messages"]
            chronological = [(item["occurred_at"], item["id"]) for item in messages]
            self.assertEqual(chronological, sorted(chronological))
            seen.extend(item["id"] for item in reversed(messages))
            if not page["has_more"]:
                self.assertIsNone(page["next_before"])
                self.assertIsNone(page["next_before_id"])
                break
            self.assertEqual(page["next_before"], messages[0]["occurred_at"])
            self.assertEqual(page["next_before_id"], messages[0]["id"])
            query["before"] = [page["next_before"]]
            query["before_id"] = [str(page["next_before_id"])]
        else:
            self.fail("Context pagination did not terminate")
        self.assertEqual(seen, [item[1] for item in sorted(expected, reverse=True)])
        self.assertNotIn(edit_id, seen)

    def test_history_queries_validate_scope_cursor_pairs_and_bounds(self) -> None:
        with self.assertRaisesRegex(ValueError, "scope"):
            list_conversations({"scope": ["everything"]})
        for query in (
            {"before": ["2026-08-01T12:00:00-04:00"]},
            {"before_id": ["1"]},
            {"before": ["not-a-timestamp"], "before_id": ["1"]},
            {"before": ["2026-08-01T12:00:00"], "before_id": ["1"]},
            {"before": ["2026-08-01T12:00:00-04:00"], "before_id": ["0"]},
            {"before": ["2026-08-01T12:00:00-04:00"], "before_id": ["not-an-id"]},
        ):
            with self.subTest(query=query):
                with self.assertRaisesRegex(ValueError, "before"):
                    list_conversations(query)
                with self.assertRaisesRegex(ValueError, "before"):
                    get_conversation_context(self.jane_conversation_id, query)
        for value in ("0", "201", "invalid"):
            with self.subTest(value=value):
                with self.assertRaisesRegex(ValueError, "limit"):
                    list_conversations({"scope": ["all"], "limit": [value]})
        for value in ("0", "101", "invalid"):
            with self.subTest(message_limit=value):
                with self.assertRaisesRegex(ValueError, "message_limit"):
                    get_conversation_context(self.jane_conversation_id, {"message_limit": [value]})

    def test_equivalent_cursor_timezone_offsets_return_the_same_history(self) -> None:
        before_id = [str(self.jane_message_2)]
        for before in (
            "2026-07-31T10:01:00-04:00",
            "2026-07-31T14:01:00Z",
            "2026-07-31T16:01:00+02:00",
        ):
            with self.subTest(before=before):
                conversations = list_conversations(
                    {"scope": ["all"], "include_hidden": ["true"], "before": [before], "before_id": before_id}
                )
                self.assertEqual(
                    [item["conversation_id"] for item in conversations["conversations"]],
                    [self.robert_conversation_id],
                )
                context = get_conversation_context(
                    self.jane_conversation_id, {"before": [before], "before_id": before_id}
                )
                self.assertEqual([item["id"] for item in context["messages"]], [self.jane_message_1])

    def _conversation_markers(self, conversation_id: int) -> tuple[str | None, str | None, int]:
        conn = connect()
        row = conn.execute(
            """
            SELECT dealt_with_at, manual_unread_at, is_archived
            FROM conversations WHERE id = ?
            """,
            (conversation_id,),
        ).fetchone()
        conn.close()
        return row["dealt_with_at"], row["manual_unread_at"], row["is_archived"]


if __name__ == "__main__":
    unittest.main()
