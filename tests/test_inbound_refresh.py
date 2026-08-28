from __future__ import annotations

import re
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from texting_app import config
from texting_app.db import connect, ensure_conversation, init_db, upsert_message
from texting_app.server import _get_messages, _list_conversations, _refresh_tokens, refresh_state


APP_JS_PATH = Path(__file__).resolve().parents[1] / "static" / "app.js"


class InboundRefreshTests(unittest.TestCase):
    sender = "+15550000001"
    remote = "+12075550101"

    def test_global_contact_rename_changes_group_conversation_token_without_a_message(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            database_path = Path(temp_dir) / "switchboard.sqlite"
            with patch.object(config, "DB_PATH", database_path), patch.object(
                config,
                "PERSONAL_NUMBERS",
                [self.sender],
            ):
                with closing(connect()) as conn:
                    init_db(conn)
                    conversation_id = ensure_conversation(
                        conn,
                        [self.remote, "+12075550102"],
                        [self.sender],
                    )
                    conn.commit()
                    before = _refresh_tokens(conn, conversation_id)

                    conn.execute(
                        """
                        UPDATE contacts
                        SET display_name = 'Renamed participant',
                            updated_at = '2099-01-01T00:00:00-05:00'
                        WHERE id = (
                          SELECT contact_id
                          FROM conversation_participants
                          WHERE conversation_id = ? AND phone_number = ?
                        )
                        """,
                        (conversation_id, self.remote),
                    )
                    conn.commit()
                    after = _refresh_tokens(conn, conversation_id)
                    message_count = conn.execute(
                        "SELECT COUNT(*) FROM messages WHERE conversation_id = ?",
                        (conversation_id,),
                    ).fetchone()[0]

                self.assertEqual(message_count, 0)
                self.assertNotEqual(before["conversation"], after["conversation"])

    def test_limited_contact_rename_changes_that_users_group_token_without_a_message(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            database_path = Path(temp_dir) / "switchboard.sqlite"
            with patch.object(config, "DB_PATH", database_path), patch.object(
                config,
                "PERSONAL_NUMBERS",
                [self.sender],
            ):
                with closing(connect()) as conn:
                    init_db(conn)
                    conversation_id = ensure_conversation(
                        conn,
                        [self.remote, "+12075550102"],
                        [self.sender],
                    )
                    identity_id = conn.execute(
                        "SELECT id FROM identities WHERE phone_number = ?",
                        (self.sender,),
                    ).fetchone()["id"]
                    limited_user_id = int(
                        conn.execute(
                            """
                            INSERT INTO limited_users(
                              username, password_hash, identity_id, created_at, updated_at
                            )
                            VALUES ('operator', 'unused', ?,
                              '2026-08-19T09:00:00-04:00',
                              '2026-08-19T09:00:00-04:00')
                            """,
                            (identity_id,),
                        ).lastrowid
                    )
                    conn.execute(
                        """
                        INSERT INTO limited_user_contacts(
                          limited_user_id, phone_number, display_name, source, created_at, updated_at
                        )
                        VALUES (?, ?, 'Before rename', 'user',
                          '2026-08-19T09:00:00-04:00',
                          '2026-08-19T09:00:00-04:00')
                        """,
                        (limited_user_id, self.remote),
                    )
                    conn.commit()
                    before = _refresh_tokens(
                        conn,
                        conversation_id,
                        self.sender,
                        limited_user_id,
                    )

                    conn.execute(
                        """
                        UPDATE limited_user_contacts
                        SET display_name = 'After rename',
                            updated_at = '2099-01-01T00:00:00-05:00'
                        WHERE limited_user_id = ? AND phone_number = ?
                        """,
                        (limited_user_id, self.remote),
                    )
                    conn.commit()
                    after = _refresh_tokens(
                        conn,
                        conversation_id,
                        self.sender,
                        limited_user_id,
                    )
                    message_count = conn.execute(
                        "SELECT COUNT(*) FROM messages WHERE conversation_id = ?",
                        (conversation_id,),
                    ).fetchone()[0]

                self.assertEqual(message_count, 0)
                self.assertNotEqual(before["conversation"], after["conversation"])

    def test_inbound_message_changes_refresh_tokens_and_is_immediately_queryable(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            database_path = Path(temp_dir) / "switchboard.sqlite"
            with patch.object(config, "DB_PATH", database_path), patch.object(
                config,
                "PERSONAL_NUMBERS",
                [self.sender],
            ):
                with closing(connect()) as conn:
                    init_db(conn)
                    conversation_id = ensure_conversation(conn, [self.remote], [self.sender])
                    conn.commit()

                query = {"conversation_id": [str(conversation_id)]}
                before = refresh_state(query)["tokens"]

                with closing(connect()) as conn:
                    upsert_message(
                        conn,
                        conversation_id=conversation_id,
                        direction="inbound",
                        from_number=self.remote,
                        to_numbers=[self.sender],
                        cc_numbers=[],
                        text="Arrived during polling",
                        occurred_at="2026-08-12T09:00:00-04:00",
                    )
                    conn.commit()

                after = refresh_state(query)["tokens"]
                with closing(connect()) as conn:
                    conversations = _list_conversations(conn, {})["conversations"]
                    thread = _get_messages(conn, conversation_id)

                self.assertNotEqual(after["list"], before["list"])
                self.assertNotEqual(after["conversation"], before["conversation"])
                self.assertEqual(conversations[0]["last_text"], "Arrived during polling")
                self.assertEqual(thread["messages"][-1]["text"], "Arrived during polling")

    def test_visible_conversation_polls_within_five_seconds_while_composing(self) -> None:
        source = APP_JS_PATH.read_text()

        minimum = re.search(r"const MIN_AUTO_REFRESH_SECONDS = (\d+);", source)
        self.assertIsNotNone(minimum)
        self.assertLessEqual(int(minimum.group(1)), 5)
        self.assertIn("state.autoRefreshSeconds * 1000", source)
        conversation_poll = source.split("function scheduleStatusPoll", 1)[1].split(
            "function clearAutoRefresh",
            1,
        )[0]
        self.assertIn("!conversationThreadIsVisible()", conversation_poll)
        self.assertIn("state.openConversationController", conversation_poll)
        self.assertIn("globalPollIsFrequentEnough", conversation_poll)
        self.assertIn("MIN_AUTO_REFRESH_SECONDS * 1000", conversation_poll)
        self.assertIn("pollForChanges({ passive: true })", conversation_poll)
        self.assertNotIn("messageText", conversation_poll)
        self.assertNotIn("activeElement", conversation_poll)
        visible_thread = source.split("function conversationThreadIsVisible", 1)[1].split(
            "function scheduleStatusPoll",
            1,
        )[0]
        self.assertIn("isDesktopLayout()", visible_thread)
        self.assertIn('document.body.classList.contains("mobile-thread-open")', visible_thread)
        self.assertNotIn("pollForChanges({ prime:", source)
        self.assertIn(
            "const listChanged = force || !hasPrevious || previous.list !== nextTokens.list;",
            source,
        )
        self.assertIn("Number(previousConversationId) !== Number(conversationId)", source)

    def test_refresh_tokens_are_committed_only_after_reconciliation_succeeds(self) -> None:
        source = APP_JS_PATH.read_text()
        change_poll = source.split("async function performChangePoll", 1)[1].split(
            "function pollForChanges",
            1,
        )[0]
        self.assertIn("const nextTokens = payload.tokens || {};", change_poll)
        self.assertLess(
            change_poll.index("await Promise.all(refreshes);"),
            change_poll.index("state.refreshTokens = {"),
        )
        self.assertIn("(await conversationRefresh) === true", change_poll)
        self.assertIn("(await listRefresh) === true", change_poll)
        self.assertIn("listReconciled ? {} : { list: previous.list }", change_poll)
        self.assertIn("conversationReconciled ? {} : { conversation: previous.conversation }", change_poll)
        self.assertIn("conversationReconciled ? conversationId : previousConversationId", change_poll)

        thread_poll = source.split("async function refreshCurrentConversationStatus", 1)[1].split(
            "function canUsePullRefresh",
            1,
        )[0]
        self.assertIn("state.statusPollInFlight && !force && !knownChanged", thread_poll)
        self.assertIn("state.openConversationController", thread_poll)
        self.assertGreaterEqual(thread_poll.count("return false;"), 3)
        self.assertIn("const commitObservedConversationToken = () =>", thread_poll)
        self.assertLess(
            thread_poll.index("const freshPayload = await api"),
            thread_poll.index("const payload = mergeRefreshedThreadPayload"),
        )
        self.assertLess(
            thread_poll.index("cacheCurrentThread();"),
            thread_poll.rindex("commitObservedConversationToken();"),
        )

    def test_superseded_conversation_list_refresh_does_not_consume_its_token(self) -> None:
        source = APP_JS_PATH.read_text()
        load_conversations = source.split("async function loadConversations", 1)[1].split(
            "function cacheThreadPayload",
            1,
        )[0]

        self.assertIn("if (requestSeq !== state.conversationRequestSeq) return false;", load_conversations)
        self.assertIn("if (!searchQueryIsCurrent()) return false;", load_conversations)
        self.assertIn("state.hasMoreConversations = payload.has_more;\n    return true;", load_conversations)

    def test_loading_older_messages_always_restores_background_poll(self) -> None:
        source = APP_JS_PATH.read_text()
        load_older = source.split("async function loadOlderMessages", 1)[1].split(
            "function startNewConversation",
            1,
        )[0]

        self.assertIn("if (schedulePoll) clearStatusPoll();", load_older)
        self.assertIn("try {", load_older)
        self.assertIn("} finally {", load_older)
        self.assertIn("if (schedulePoll) scheduleStatusPoll();", load_older)
        self.assertLess(
            load_older.index("if (schedulePoll) clearStatusPoll();"),
            load_older.index("try {"),
        )
        self.assertLess(
            load_older.index("} finally {"),
            load_older.index("if (schedulePoll) scheduleStatusPoll();"),
        )

    def test_mobile_history_reopen_resumes_conversation_poll(self) -> None:
        source = APP_JS_PATH.read_text()
        navigation = source.split("function handleNavigationPop", 1)[1].split(
            "window.textingCloseThreadForNativeBack",
            1,
        )[0]

        self.assertIn("setMobileThreadOpen(true);", navigation)
        self.assertIn("scheduleStatusPoll();", navigation)
        self.assertIn("refreshForegroundData({ force: true, passive: true })", navigation)

    def test_thread_open_failures_restore_polling_and_new_drafts_do_not_keep_old_timer(self) -> None:
        source = APP_JS_PATH.read_text()
        open_conversation = source.split("async function openConversation", 1)[1].split(
            "async function openAdjacentConversation",
            1,
        )[0]
        start_new = source.split("function startNewConversation", 1)[1].split(
            "async function matchExistingGroupDraft",
            1,
        )[0]

        self.assertGreaterEqual(open_conversation.count("scheduleStatusPoll();"), 3)
        self.assertLess(
            start_new.index("state.currentConversationId = null;"),
            start_new.index("setMobileThreadOpen(true);"),
        )

    def test_live_composer_input_updates_the_draft_without_rerendering_the_list(self) -> None:
        source = APP_JS_PATH.read_text()
        input_handler = source.split("function handleComposerTextInput", 1)[1].split(
            "function handleMessagesScroll",
            1,
        )[0]

        self.assertIn("saveComposerDraftForCurrentRecipients();", input_handler)
        self.assertNotIn("renderConversations", input_handler)

    def test_thread_revalidation_does_not_restore_a_stale_draft_over_live_input(self) -> None:
        source = APP_JS_PATH.read_text()
        open_conversation = source.split("async function openConversation", 1)[1].split(
            "async function openAdjacentConversation",
            1,
        )[0]
        post_request = open_conversation.split("let payload;", 1)[1]

        self.assertEqual(open_conversation.count("restoreComposerDraftForRecipients();"), 2)
        self.assertIn(
            "if (stageDesktopSwitch) {\n    restoreComposerDraftForRecipients();\n  }",
            post_request,
        )
        self.assertNotIn(
            "selectFromNumber(preferredReplyIdentity(state.currentConversation, state.messages));\n"
            "  restoreComposerDraftForRecipients();",
            post_request,
        )

    def test_manual_read_is_guarded_by_the_latest_rendered_inbound_message(self) -> None:
        source = APP_JS_PATH.read_text()

        self.assertIn("state.renderedInboundMessageId = latestRenderedInbound", source)
        self.assertIn("requestBody.read_through_message_id = readThroughMessageId ?? null", source)
        self.assertIn("payload.read_applied === false", source)
        self.assertIn("requireRenderedWatermark: shouldMarkRead", source)

    def test_automatic_read_waits_for_render_and_uses_the_same_watermark_guard(self) -> None:
        source = APP_JS_PATH.read_text()
        auto_read = source.split("function markConversationReadOnOpen", 1)[1].split(
            "async function openConversation",
            1,
        )[0]
        open_conversation = source.split("async function openConversation", 1)[1].split(
            "async function openAdjacentConversation",
            1,
        )[0]

        self.assertIn("state.renderedInboundWatermarkReady", auto_read)
        self.assertIn("readThroughMessageId: state.renderedInboundMessageId", auto_read)
        self.assertIn("enforceReadThrough: true", auto_read)
        self.assertEqual(open_conversation.count("markConversationReadOnOpen("), 1)
        self.assertLess(
            open_conversation.index("renderMessages(state.messages"),
            open_conversation.index("markConversationReadOnOpen("),
        )

    def test_read_state_uses_latest_inbound_even_when_preview_is_outbound(self) -> None:
        source = APP_JS_PATH.read_text()
        read_fallback = source.split("function conversationIsRead", 1)[1].split(
            "function setContactNameEditor",
            1,
        )[0]
        freshness_merge = source.split(
            "function mergeThreadConversationFreshnessIntoList",
            1,
        )[1].split("function mergeConversationIntoLoadedState", 1)[0]
        read_patch = source.split("function applyConversationReadPatch", 1)[1].split(
            "function mergeConversationReadPatchIntoLoadedState",
            1,
        )[0]

        self.assertIn("last_inbound_occurred_at", read_fallback)
        self.assertIn('"last_inbound_occurred_at"', freshness_merge)
        self.assertIn("last_inbound_occurred_at", read_patch)


if __name__ == "__main__":
    unittest.main()
