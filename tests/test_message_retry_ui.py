from __future__ import annotations

import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT_PATH = ROOT / "static" / "app.js"


def _function_source(script: str, name: str) -> str:
    match = re.search(
        rf"(?:async\s+)?function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{",
        script,
    )
    if not match:
        return ""
    following = re.search(
        r"\n(?:async\s+)?function\s+[A-Za-z_$]",
        script[match.end() :],
    )
    end = match.end() + following.start() if following else len(script)
    return script[match.start() : end]


class MessageRetryUiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.script = SCRIPT_PATH.read_text()

    def test_failed_outbound_messages_render_a_localized_retry_button(self) -> None:
        render_messages = _function_source(self.script, "renderMessages")
        retry_eligibility = _function_source(self.script, "messageCanBeRetried")

        self.assertTrue(render_messages)
        self.assertTrue(retry_eligibility)
        self.assertGreaterEqual(
            self.script.count('"message.retry"'),
            3,
            "Retry must be translated in each supported language dictionary.",
        )
        retry_marker = 'data-retry-message-id="${escapeHtml(messageId)}"'
        self.assertIn(retry_marker, render_messages)
        retry_index = render_messages.index(retry_marker)
        retry_context = render_messages[max(0, retry_index - 800) : retry_index + 500]
        self.assertIn('message.direction === "outbound"', retry_eligibility)
        self.assertRegex(
            retry_eligibility,
            r'message\.(?:status_kind|status)\s*===\s*"(?:failed|delivery_failed)"',
        )
        self.assertIn('message.source !== "scheduled"', retry_eligibility)
        self.assertIn("!isFaxMessage(message)", retry_eligibility)
        self.assertRegex(
            retry_context,
            r'<button\s+class="[^"]*message-inline-action[^"]*"\s+type="button"[^>]*'
            r'data-retry-message-id=',
        )
        self.assertIn('t("message.retry")', retry_context)

    def test_failed_scheduled_messages_reuse_send_now_with_a_retry_label(self) -> None:
        render_messages = _function_source(self.script, "renderMessages")

        scheduled_marker = 'data-send-scheduled-id="${escapeHtml(scheduledMessageId)}"'
        self.assertIn(scheduled_marker, render_messages)
        action_index = render_messages.index(scheduled_marker)
        action_context = render_messages[max(0, action_index - 1800) : action_index + 700]
        self.assertIn('message.source === "scheduled"', action_context)
        self.assertIn('statusKind === "failed"', action_context)
        self.assertIn('t("schedule.send_now")', action_context)
        self.assertIn('t("message.retry")', action_context)
        self.assertRegex(
            action_context,
            r'<button\s+class="[^"]*message-inline-action[^"]*"\s+type="button"[^>]*'
            r'data-send-scheduled-id=',
        )

    def test_retry_click_is_delegated_before_message_bubble_actions(self) -> None:
        bind_events = _function_source(self.script, "bindEvents")

        self.assertTrue(bind_events)
        selector_index = bind_events.find('[data-retry-message-id]')
        retry_call_index = bind_events.find("retryFailedMessage(", selector_index)
        reaction_index = bind_events.find("reactionTargetFromEvent(event)", selector_index)
        self.assertGreaterEqual(selector_index, 0)
        self.assertGreater(retry_call_index, selector_index)
        self.assertGreater(reaction_index, retry_call_index)
        retry_branch = bind_events[selector_index:reaction_index]
        self.assertIn("event.preventDefault()", retry_branch)
        self.assertRegex(retry_branch, r"\.dataset\.retryMessageId\b")
        self.assertRegex(retry_branch, r"retryFailedMessage\([^)]*,\s*[^)]*\)")
        self.assertIn("return;", retry_branch)

    def test_retry_reconstructs_the_original_send_without_touching_the_composer(self) -> None:
        retry_draft = _function_source(self.script, "retryDraftFromMessage")
        retry_message = _function_source(self.script, "retryFailedMessage")

        self.assertTrue(retry_draft)
        self.assertTrue(retry_message)
        self.assertIn("messageById(", retry_message)
        for field in (
            "conversation_id",
            "from_number",
            "to_numbers",
            "text",
            "media_urls",
        ):
            with self.subTest(field=field):
                self.assertRegex(retry_draft, rf"\b{field}\b")
        self.assertIn("attachments", retry_draft)
        self.assertIn("remote_url", retry_draft)
        self.assertIn("retryDraftFromMessage(message)", retry_message)
        self.assertIn('/api/messages', retry_message)
        self.assertIn('method: "POST"', retry_message)
        self.assertRegex(retry_message, r"button\.disabled\s*=\s*true")
        self.assertRegex(retry_message, r"(?:button|activeButton)\.disabled\s*=\s*false")
        self.assertIn("let sendSucceeded = false", retry_message)
        self.assertIn("sendSucceeded = true", retry_message)

        retry_sources = retry_draft + retry_message
        for composer_mutation in (
            "currentComposerDraft",
            "clearComposerDraft",
            "restoreComposerSnapshot",
            "restoreFailedSendDraft",
            "els.messageText",
            "els.mediaUrls",
            "state.uploadedMedia",
        ):
            with self.subTest(composer_mutation=composer_mutation):
                self.assertNotIn(composer_mutation, retry_sources)

    def test_failed_optimistic_messages_survive_refresh_long_enough_to_retry(self) -> None:
        merge_tail = _function_source(self.script, "mergeRefreshedMessageTail")

        self.assertTrue(merge_tail)
        self.assertIn('message.source === "optimistic"', merge_tail)
        self.assertRegex(
            merge_tail,
            r'message\.(?:status|status_kind)\s*===\s*"(?:delivery_failed|failed)"',
        )
        self.assertNotRegex(
            merge_tail,
            r"if\s*\([^\n]*!nextMessages\.length[^\n]*\)\s*return\s+nextMessages\s*;",
            "An empty server thread must not discard a client-only failed message before it can be retried.",
        )


if __name__ == "__main__":
    unittest.main()
