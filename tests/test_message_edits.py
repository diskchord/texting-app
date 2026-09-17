from __future__ import annotations

import json
import sqlite3
import tempfile
import unittest
from contextlib import ExitStack
from pathlib import Path
from unittest.mock import patch

from texting_app import config
from texting_app.db import (
    SCHEMA,
    add_attachment,
    connect,
    ensure_conversation,
    init_db,
    message_id_for_provider_ref,
    upsert_message,
)
from texting_app.message_edits import edit_history_for_messages, reconcile_message_edits
from texting_app.server import _get_messages, _list_conversations, set_conversation_dealt
from texting_app.telnyx import _store_webhook_message
from texting_app.twilio import _store_inbound_message


class MessageEditTests(unittest.TestCase):
    sender = "+12075551234"
    recipient = "+15551230001"
    original = (
        "We have received the invoice on the email and are printing it now and we will send payment.  "
        "Thank you very much, Alex!"
    )
    revised = original.replace("on the email", "in the email")
    original_at = "2026-09-17T16:24:00-04:00"
    edited_at = "2026-09-17T16:28:00-04:00"

    def setUp(self) -> None:
        temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(temp_dir.cleanup)
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.stack.enter_context(patch.object(config, "DB_PATH", Path(temp_dir.name) / "switchboard.sqlite"))
        self.stack.enter_context(patch.object(config, "PERSONAL_NUMBERS", [self.recipient]))
        self.conn = connect()
        self.addCleanup(self.conn.close)
        init_db(self.conn)
        self.conversation_id = ensure_conversation(self.conn, [self.sender], [self.recipient])

    def message(self, text: str, occurred_at: str | None = None, **overrides) -> int:
        values = {
            "conversation_id": self.conversation_id,
            "direction": "inbound",
            "from_number": self.sender,
            "to_numbers": [self.recipient],
            "cc_numbers": [],
            "text": text,
            "occurred_at": occurred_at or self.original_at,
        }
        values.update(overrides)
        return upsert_message(self.conn, **values)

    def edit(self, text: str | None = None, occurred_at: str | None = None, **overrides) -> int:
        return self.message(f"Edited to “{text or self.revised}”", occurred_at or self.edited_at, **overrides)

    def row(self, message_id: int) -> dict:
        return dict(self.conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone())

    def history(self, message_id: int) -> list[dict]:
        return edit_history_for_messages(self.conn, [message_id])[message_id]

    def test_invoice_correction_updates_original_and_preserves_provider_event(self) -> None:
        original_id = self.message(self.original, telnyx_id="original-provider-id", raw_json={"text": self.original})
        event_text = f"Edited to “{self.revised}”"
        edit_id = self.edit(telnyx_id="edit-provider-id", raw_json={"text": event_text})

        self.assertEqual(reconcile_message_edits(self.conn, self.conversation_id), 1)

        original = self.row(original_id)
        event = self.row(edit_id)
        self.assertEqual(original["text"], self.revised)
        self.assertEqual(original["original_text"], self.original)
        self.assertEqual(original["occurred_at"], self.original_at)
        self.assertEqual(original["edited_at"], self.edited_at)
        self.assertEqual(original["telnyx_id"], "original-provider-id")
        self.assertEqual(json.loads(original["raw_json"]), {"text": self.original})
        self.assertEqual(event["edit_of_message_id"], original_id)
        self.assertEqual(event["text"], event_text)
        self.assertEqual(event["telnyx_id"], "edit-provider-id")
        self.assertEqual(json.loads(event["raw_json"]), {"text": event_text})
        self.assertEqual(self.history(original_id), [{"text": self.original, "occurred_at": self.original_at}])

    def test_multiple_edits_and_revert_keep_each_previous_version(self) -> None:
        original_id = self.message(self.original)
        first_id = self.edit()
        reconcile_message_edits(self.conn)
        second_text = self.revised.replace("printing it now", "printing it today")
        second_at = "2026-09-17T16:30:00-04:00"
        second_id = self.edit(second_text, second_at)
        reconcile_message_edits(self.conn)
        revert_at = "2026-09-17T16:31:00-04:00"
        revert_id = self.edit(self.original, revert_at)
        reconcile_message_edits(self.conn)

        self.assertEqual(self.row(original_id)["text"], self.original)
        self.assertEqual(self.row(original_id)["edited_at"], revert_at)
        self.assertEqual(
            self.history(original_id),
            [
                {"text": self.original, "occurred_at": self.original_at},
                {"text": self.revised, "occurred_at": self.edited_at},
                {"text": second_text, "occurred_at": second_at},
            ],
        )
        for edit_id in (first_id, second_id, revert_id):
            self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)

    def test_late_older_edit_rebuilds_history_without_replacing_newest_text(self) -> None:
        original_id = self.message(self.original)
        newest_text = self.revised.replace("printing it now", "printing it today")
        newest_at = "2026-09-17T16:32:00-04:00"
        self.edit(newest_text, newest_at)
        reconcile_message_edits(self.conn)
        self.edit()

        reconcile_message_edits(self.conn)

        self.assertEqual(self.row(original_id)["text"], newest_text)
        self.assertEqual(self.row(original_id)["edited_at"], newest_at)
        self.assertEqual(
            self.history(original_id),
            [
                {"text": self.original, "occurred_at": self.original_at},
                {"text": self.revised, "occurred_at": self.edited_at},
            ],
        )

    def test_edit_arriving_before_original_is_matched_after_original_arrives(self) -> None:
        edit_id = self.edit()
        self.assertEqual(reconcile_message_edits(self.conn), 0)
        self.assertIsNone(self.row(edit_id)["edit_of_message_id"])
        original_id = self.message(self.original)

        self.assertEqual(reconcile_message_edits(self.conn), 1)

        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)

    def test_reconciliation_is_idempotent(self) -> None:
        original_id = self.message(self.original)
        self.edit()
        reconcile_message_edits(self.conn)
        history_before = self.history(original_id)
        original_before = self.row(original_id)

        self.assertEqual(reconcile_message_edits(self.conn), 0)
        self.assertEqual(reconcile_message_edits(self.conn, self.conversation_id), 0)

        self.assertEqual(self.history(original_id), history_before)
        self.assertEqual(self.row(original_id), original_before)
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0], 2)

    def test_ascii_quotes_and_multiline_body_are_preserved(self) -> None:
        original_text = self.original + '\nPlease label it "Paid".'
        revised_text = self.revised + '\nPlease label it "Paid".'
        original_id = self.message(original_text)
        self.message(f'Edited to "{revised_text}"', self.edited_at, message_type="MMS")

        self.assertEqual(reconcile_message_edits(self.conn), 1)

        self.assertEqual(self.row(original_id)["text"], revised_text)
        self.assertEqual(self.history(original_id)[0]["text"], original_text)

    def test_ordinary_text_that_mentions_editing_is_not_consumed(self) -> None:
        original_id = self.message(self.original)
        texts = [
            f'She said: Edited to “{self.revised}”',
            f'Edited to “{self.revised}” and sent again',
            f'Edited to {self.revised}',
            f'Edited to “{self.revised}"',
        ]
        event_ids = [self.message(text, self.edited_at) for text in texts]

        self.assertEqual(reconcile_message_edits(self.conn), 0)

        self.assertEqual(self.row(original_id)["text"], self.original)
        for event_id in event_ids:
            self.assertIsNone(self.row(event_id)["edit_of_message_id"])

    def test_unrelated_or_ambiguous_edit_stays_visible(self) -> None:
        first_id = self.message(self.original)
        unrelated_id = self.edit("A piano delivery has been scheduled for next Tuesday.")
        self.assertEqual(reconcile_message_edits(self.conn), 0)
        self.assertIsNone(self.row(unrelated_id)["edit_of_message_id"])
        second_id = self.message(self.original, "2026-09-17T16:25:00-04:00")
        ambiguous_id = self.edit()

        self.assertEqual(reconcile_message_edits(self.conn), 0)

        self.assertIsNone(self.row(ambiguous_id)["edit_of_message_id"])
        self.assertEqual(self.row(first_id)["text"], self.original)
        self.assertEqual(self.row(second_id)["text"], self.original)
        self.assertEqual(len(_get_messages(self.conn, self.conversation_id)["messages"]), 4)

    def test_edits_require_matching_sender_recipient_direction_type_and_time(self) -> None:
        original_id = self.message(self.original)
        cases = {
            "different sender": {"from_number": "+12075559876"},
            "different recipient": {"to_numbers": ["+15551230002"]},
            "extra recipient": {"cc_numbers": ["+12075559876"]},
            "outbound edit": {"direction": "outbound"},
            "non-text event": {"message_type": "FAX"},
            "too late": {"occurred_at": "2026-09-17T16:40:00-04:00"},
            "before original": {"occurred_at": "2026-09-17T16:23:00-04:00"},
        }
        for name, values in cases.items():
            with self.subTest(name=name):
                edit_id = self.edit(**values)
                self.assertEqual(reconcile_message_edits(self.conn), 0)
                self.assertIsNone(self.row(edit_id)["edit_of_message_id"])
                self.assertEqual(self.row(original_id)["text"], self.original)

    def test_recipient_order_does_not_prevent_matching(self) -> None:
        recipients = [self.recipient, "+12075559876"]
        original_id = self.message(self.original, to_numbers=recipients)
        edit_id = self.edit(to_numbers=list(reversed(recipients)))

        self.assertEqual(reconcile_message_edits(self.conn), 1)

        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)

    def test_recipients_moving_between_to_and_cc_do_not_match(self) -> None:
        other_recipient = "+15551230002"
        original_id = self.message(self.original, to_numbers=[self.recipient], cc_numbers=[other_recipient])
        edit_id = self.edit(to_numbers=[other_recipient], cc_numbers=[self.recipient])

        self.assertEqual(reconcile_message_edits(self.conn), 0)

        self.assertEqual(self.row(original_id)["text"], self.original)
        self.assertIsNone(self.row(edit_id)["edit_of_message_id"])

    def test_exact_fifteen_minute_boundary_matches_but_later_edit_does_not(self) -> None:
        original_id = self.message(self.original, "2026-09-17T00:02:00+00:00")
        edit_id = self.edit(occurred_at="2026-09-17T00:17:00+00:00")

        self.assertEqual(reconcile_message_edits(self.conn), 1)

        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)
        late_edit_id = self.edit(self.original, "2026-09-17T00:17:01+00:00")
        self.assertEqual(reconcile_message_edits(self.conn), 0)
        self.assertIsNone(self.row(late_edit_id)["edit_of_message_id"])
        self.assertEqual(self.row(original_id)["text"], self.revised)

    def test_edit_notices_with_attachments_are_not_collapsed(self) -> None:
        original_id = self.message(self.original)
        attached_edit_id = self.edit(message_type="MMS")
        add_attachment(self.conn, attached_edit_id, remote_url="https://example.test/edit.jpg", content_type="image/jpeg")
        self.assertEqual(reconcile_message_edits(self.conn), 0)
        self.assertIsNone(self.row(attached_edit_id)["edit_of_message_id"])
        self.assertEqual(self.row(original_id)["text"], self.original)

    def test_editing_a_message_caption_preserves_original_attachment(self) -> None:
        original_id = self.message(self.original, message_type="MMS")
        attachment_id = add_attachment(
            self.conn, original_id, remote_url="https://example.test/original.jpg", content_type="image/jpeg"
        )
        text_edit_id = self.edit()

        self.assertEqual(reconcile_message_edits(self.conn), 1)

        self.assertEqual(self.row(text_edit_id)["edit_of_message_id"], original_id)
        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(
            self.conn.execute("SELECT message_id FROM attachments WHERE id = ?", (attachment_id,)).fetchone()[0],
            original_id,
        )

    def test_matching_never_crosses_conversations_and_can_be_scoped(self) -> None:
        original_id = self.message(self.original)
        other_conversation_id = ensure_conversation(self.conn, [self.sender, "+12075559876"], [self.recipient])
        other_edit_id = self.edit(conversation_id=other_conversation_id)
        self.assertEqual(reconcile_message_edits(self.conn), 0)
        other_original_id = self.message(self.original, conversation_id=other_conversation_id)

        self.assertEqual(reconcile_message_edits(self.conn, self.conversation_id), 0)
        self.assertIsNone(self.row(other_edit_id)["edit_of_message_id"])
        self.assertEqual(reconcile_message_edits(self.conn, other_conversation_id), 1)

        self.assertEqual(self.row(original_id)["text"], self.original)
        self.assertEqual(self.row(other_edit_id)["edit_of_message_id"], other_original_id)

    def test_history_queries_include_empty_history_for_unedited_messages(self) -> None:
        original_id = self.message(self.original)
        self.assertEqual(edit_history_for_messages(self.conn, []), {})
        self.assertEqual(edit_history_for_messages(self.conn, [original_id]), {original_id: []})

    def test_thread_pagination_and_preview_use_updated_message(self) -> None:
        oldest_id = self.message("The older message", "2026-09-17T16:20:00-04:00")
        original_id = self.message(self.original)
        self.edit()
        reconcile_message_edits(self.conn)
        newest_id = self.message("The newest message", "2026-09-17T16:29:00-04:00")
        latest = _get_messages(self.conn, self.conversation_id, {"limit": ["1"]})
        self.assertEqual([message["id"] for message in latest["messages"]], [newest_id])
        self.assertEqual(latest["older_count"], 2)
        middle = _get_messages(
            self.conn,
            self.conversation_id,
            {"limit": ["1"], "before": [latest["messages"][0]["occurred_at"]], "before_id": [str(newest_id)]},
        )
        self.assertEqual([message["id"] for message in middle["messages"]], [original_id])
        self.assertEqual(middle["messages"][0]["text"], self.revised)
        self.assertEqual(middle["messages"][0]["edit_history"], self.history(original_id))
        self.assertEqual(middle["older_count"], 1)
        oldest = _get_messages(
            self.conn,
            self.conversation_id,
            {"limit": ["1"], "before": [self.original_at], "before_id": [str(original_id)]},
        )
        self.assertEqual([message["id"] for message in oldest["messages"]], [oldest_id])
        self.assertFalse(oldest["has_more"])

        self.conn.execute("DELETE FROM messages WHERE id = ?", (newest_id,))
        preview = _list_conversations(self.conn, {})["conversations"][0]
        self.assertEqual(preview["last_message_id"], original_id)
        self.assertEqual(preview["last_text"], self.revised)

    def test_search_matches_current_text_without_edit_notification_or_previous_text(self) -> None:
        original_text = "We will send the invoice with the obsoletecode on Friday."
        revised_text = original_text.replace("obsoletecode", "replacementcode")
        self.message(original_text)
        self.edit(revised_text)
        reconcile_message_edits(self.conn)

        current = _list_conversations(self.conn, {"search": ["replacementcode"]})["conversations"]
        self.assertEqual([conversation["id"] for conversation in current], [self.conversation_id])
        self.assertEqual(_list_conversations(self.conn, {"search": ["obsoletecode"]})["conversations"], [])
        self.assertEqual(_list_conversations(self.conn, {"search": ["Edited to"]})["conversations"], [])

    def test_hidden_edit_event_does_not_block_marking_rendered_thread_read(self) -> None:
        original_id = self.message(self.original)
        edit_id = self.edit()
        reconcile_message_edits(self.conn)
        self.conn.commit()
        thread = _get_messages(self.conn, self.conversation_id)
        self.assertEqual([message["id"] for message in thread["messages"]], [original_id])
        self.assertEqual(thread["messages"][0]["read_through_message_id"], edit_id)
        self.assertEqual(thread["messages"][0]["last_activity_at"], self.edited_at)

        result = set_conversation_dealt(
            self.conversation_id, True, read_through_message_id=thread["messages"][0]["read_through_message_id"]
        )

        self.assertTrue(result["read_applied"])
        self.assertFalse(result["conversation"]["needs_attention"])
        self.assertEqual(result["unread_count"], 0)

    def test_edit_arriving_after_render_keeps_thread_unread(self) -> None:
        original_id = self.message(self.original)
        displayed_message = _get_messages(self.conn, self.conversation_id)["messages"][0]
        self.assertEqual(displayed_message["read_through_message_id"], original_id)
        self.edit()
        reconcile_message_edits(self.conn)
        self.conn.commit()

        result = set_conversation_dealt(
            self.conversation_id, True, read_through_message_id=displayed_message["read_through_message_id"]
        )

        self.assertFalse(result["read_applied"])
        self.assertTrue(result["conversation"]["needs_attention"])
        self.assertEqual(result["unread_count"], 1)

    def test_refresh_updates_loaded_older_original_and_removes_loaded_edit_notice(self) -> None:
        original_id = self.message(self.original)
        edit_id = self.edit()
        newest_id = self.message("The newest message", "2026-09-17T16:29:00-04:00")
        other_conversation_id = ensure_conversation(self.conn, ["+12075559876"], [self.recipient])
        self.message(self.original, conversation_id=other_conversation_id)
        self.edit(conversation_id=other_conversation_id)
        reconcile_message_edits(self.conn)

        result = _get_messages(
            self.conn,
            self.conversation_id,
            {"limit": ["1"], "loaded_after": [self.original_at], "loaded_after_id": [str(original_id)]},
        )

        self.assertEqual([message["id"] for message in result["messages"]], [newest_id])
        self.assertEqual([message["id"] for message in result["updated_messages"]], [original_id])
        self.assertEqual(result["updated_messages"][0]["text"], self.revised)
        self.assertEqual(result["updated_messages"][0]["edit_history"], self.history(original_id))
        self.assertEqual(result["replaced_message_ids"], [edit_id])
        self.assertEqual(result["older_count"], 1)

    def test_initialization_backfills_existing_edit_notices_once(self) -> None:
        original_id = self.message(self.original)
        edit_id = self.edit()
        self.conn.execute("DELETE FROM app_metadata WHERE key = 'message_edits_v1'")
        self.conn.commit()

        init_db(self.conn)

        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)
        self.assertEqual(self.history(original_id), [{"text": self.original, "occurred_at": self.original_at}])
        self.assertIsNotNone(
            self.conn.execute("SELECT value FROM app_metadata WHERE key = 'message_edits_v1'").fetchone()
        )
        with patch("texting_app.message_edits.reconcile_message_edits") as reconcile:
            init_db(self.conn)
        reconcile.assert_not_called()

    def test_legacy_schema_migration_adds_columns_before_backfilling_edits(self) -> None:
        legacy = sqlite3.connect(":memory:")
        legacy.row_factory = sqlite3.Row
        self.addCleanup(legacy.close)
        legacy_schema = "\n".join(
            line for line in SCHEMA.splitlines()
            if not line.strip().startswith(("original_text ", "edited_at ", "edit_of_message_id "))
        )
        legacy.executescript(legacy_schema)
        conversation_id = ensure_conversation(legacy, [self.sender], [self.recipient])
        message_ids = []
        for text, timestamp in ((self.original, self.original_at), (f"Edited to “{self.revised}”", self.edited_at)):
            message_ids.append(legacy.execute(
                """
                INSERT INTO messages(conversation_id, direction, from_number, to_numbers, text,
                                     occurred_at, created_at, updated_at)
                VALUES (?, 'inbound', ?, ?, ?, ?, ?, ?)
                """,
                (conversation_id, self.sender, json.dumps([self.recipient]), text, timestamp, timestamp, timestamp),
            ).lastrowid)
        legacy.commit()
        columns_before = {row["name"] for row in legacy.execute("PRAGMA table_info(messages)")}
        self.assertFalse({"original_text", "edited_at", "edit_of_message_id"} & columns_before)

        init_db(legacy)

        original_id, edit_id = message_ids
        original = legacy.execute("SELECT * FROM messages WHERE id = ?", (original_id,)).fetchone()
        edit = legacy.execute("SELECT * FROM messages WHERE id = ?", (edit_id,)).fetchone()
        self.assertEqual(original["text"], self.revised)
        self.assertEqual(original["original_text"], self.original)
        self.assertEqual(original["occurred_at"], self.original_at)
        self.assertEqual(original["edited_at"], self.edited_at)
        self.assertEqual(edit["edit_of_message_id"], original_id)
        self.assertEqual(
            edit_history_for_messages(legacy, [original_id])[original_id],
            [{"text": self.original, "occurred_at": self.original_at}],
        )

    def test_reimporting_original_does_not_undo_its_edit(self) -> None:
        original_id = self.message(self.original, import_source_id="archive-original")
        edit_id = self.edit(import_source_id="archive-edit")
        reconcile_message_edits(self.conn)

        self.assertEqual(self.message(self.original, import_source_id="archive-original"), original_id)
        self.assertEqual(self.edit(import_source_id="archive-edit"), edit_id)
        reconcile_message_edits(self.conn)

        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(self.history(original_id), [{"text": self.original, "occurred_at": self.original_at}])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0], 2)

    def test_telnyx_ingestion_reconciles_edits_and_duplicate_callbacks_keep_identity(self) -> None:
        def event(message_id: str, text: str, timestamp: str) -> dict:
            return {
                "data": {
                    "id": f"event-{message_id}",
                    "event_type": "message.received",
                    "occurred_at": timestamp,
                    "payload": {
                        "id": message_id,
                        "direction": "inbound",
                        "from": {"phone_number": self.sender},
                        "to": [{"phone_number": self.recipient}],
                        "text": text,
                    },
                }
            }

        original_event = event("provider-original", self.original, self.original_at)
        edit_event = event("provider-edit", f"Edited to “{self.revised}”", self.edited_at)
        with patch("texting_app.telnyx._notify_incoming_message"), patch("texting_app.autoreply.maybe_send_autoreply"):
            original_id = _store_webhook_message(self.conn, original_event)
            edit_id = _store_webhook_message(self.conn, edit_event)
            self.assertEqual(self.row(original_id)["text"], self.revised)
            self.assertEqual(_store_webhook_message(self.conn, edit_event), edit_id)
            self.assertEqual(_store_webhook_message(self.conn, original_event), original_id)

        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)
        self.assertEqual(message_id_for_provider_ref(self.conn, "telnyx", "provider-edit"), edit_id)
        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(self.history(original_id), [{"text": self.original, "occurred_at": self.original_at}])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0], 2)

    def test_twilio_ingestion_reconciles_edits_and_duplicate_callbacks_keep_identity(self) -> None:
        def params(sid: str, text: str, timestamp: str) -> dict:
            return {
                "MessageSid": sid,
                "From": self.sender,
                "To": self.recipient,
                "Body": text,
                "Timestamp": timestamp,
                "NumMedia": "0",
            }

        original_params = params("SM-original", self.original, self.original_at)
        edit_params = params("SM-edit", f"Edited to “{self.revised}”", self.edited_at)
        with patch("texting_app.twilio._notify_incoming_message"), patch("texting_app.autoreply.maybe_send_autoreply"):
            original_id = _store_inbound_message(self.conn, original_params)
            edit_id = _store_inbound_message(self.conn, edit_params)
            self.assertEqual(self.row(original_id)["text"], self.revised)
            self.assertEqual(_store_inbound_message(self.conn, edit_params), edit_id)
            self.assertEqual(_store_inbound_message(self.conn, original_params), original_id)

        self.assertEqual(self.row(edit_id)["edit_of_message_id"], original_id)
        self.assertEqual(message_id_for_provider_ref(self.conn, "twilio", "SM-edit"), edit_id)
        self.assertEqual(self.row(original_id)["text"], self.revised)
        self.assertEqual(self.history(original_id), [{"text": self.original, "occurred_at": self.original_at}])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0], 2)


if __name__ == "__main__":
    unittest.main()
