from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")
HARNESS = Path(__file__).with_name("shared_draft_harness.js")


def _function_source(script: str, name: str) -> str:
    declaration = re.search(rf"^(?:async )?function {re.escape(name)}\(", script, re.MULTILINE)
    if declaration is None:
        raise AssertionError(f"Missing application function: {name}")
    closing = re.search(r"^}\s*$", script[declaration.start() :], re.MULTILINE)
    if closing is None:
        raise AssertionError(f"Missing closing brace: {name}")
    return script[declaration.start() : declaration.start() + closing.end()]


@unittest.skipUnless(NODE, "Node.js is required for shared draft UI tests")
class SharedDraftUiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        script = (ROOT / "static" / "app.js").read_text()
        state = re.search(r"^const state = \{[\s\S]*?^};", script, re.MULTILINE)
        translations = re.search(r"^const I18N = \{[\s\S]*?^};", script, re.MULTILINE)
        if state is None or translations is None:
            raise AssertionError("Missing application state or translations")
        cls.sources = {
            "state": state.group(0),
            "translations": translations.group(0),
            "markup": (ROOT / "static" / "index.html").read_text(),
            "functions": [
                _function_source(script, name)
                for name in (
                    "t", "escapeHtml", "localizedStatusLabel", "conversationSharedDraft",
                    "currentSharedDraft", "renderSharedDraft", "useSharedDraft",
                    "clearDiscardedSharedDraft", "discardSharedDraft", "conversationDraftSnapshot",
                    "composerDraftPreviewText", "renderConversations", "renderConversationsPreservingScroll",
                    "visibleConversationRows", "localDraftConversationIds", "openLocalDraft", "startNewConversation",
                    "renderCategoryTabs", "applyStaticTranslations",
                    "conversationListState", "renderConversationSearchLoadingState",
                    "renderConversationSearchNoResultsState", "clearComposerDraft", "deleteSavedComposerDraft",
                    "currentRecipients", "composerSnapshot", "composerIsEmpty", "restoreComposerSnapshot",
                    "normalizedDraftRecipients", "composerDraftKey", "composerSnapshotHasContent",
                    "saveComposerSnapshotForKey", "saveComposerDraftForCurrentRecipients",
                    "saveAndRenderComposerDraftForCurrentRecipients", "restoreComposerDraftForRecipients",
                    "restoreFailedSendDraft", "sendContextIsActive",
                    "applyThreadPayload",
                )
            ],
        }

    def run_scenario(self, scenario: str) -> None:
        result = subprocess.run(
            [NODE, str(HARNESS), scenario],
            input=json.dumps(self.sources), text=True, capture_output=True,
            timeout=15, cwd=ROOT,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_shared_text_is_safe_and_localized_in_card_and_list_preview(self) -> None:
        self.run_scenario("safe_render")

    def test_using_shared_draft_preserves_local_text_media_and_shared_copy(self) -> None:
        self.run_scenario("local_content")

    def test_switching_threads_keeps_local_drafts_and_displays_the_correct_shared_copy(self) -> None:
        self.run_scenario("switch_threads")

    def test_discard_uses_the_revision_and_stays_scoped_after_switching_threads(self) -> None:
        self.run_scenario("discard_switch")

    def test_discard_completion_preserves_a_newer_shared_revision(self) -> None:
        self.run_scenario("discard_replaced")

    def test_discard_conflict_refreshes_without_erasing_local_or_shared_text(self) -> None:
        self.run_scenario("discard_conflict")

    def test_drafts_only_lists_local_text_media_and_shared_drafts(self) -> None:
        self.run_scenario("drafts_filter")

    def test_cleared_and_discarded_drafts_leave_the_list(self) -> None:
        self.run_scenario("drafts_removed")

    def test_drafts_without_a_conversation_can_be_reopened(self) -> None:
        self.run_scenario("new_recipient_draft")

    def test_drafts_empty_state_is_distinct_from_search_no_results(self) -> None:
        self.run_scenario("drafts_empty")

    def test_drafts_icon_keeps_localized_accessible_name_after_rendering(self) -> None:
        self.run_scenario("drafts_icon")

    def test_new_reply_reappears_after_previous_send_removed_its_conversation(self) -> None:
        self.run_scenario("drafts_current_thread_reappears")

    def test_failed_send_draft_reappears_from_cache_without_changing_active_composer(self) -> None:
        self.run_scenario("drafts_cached_failed_send")


if __name__ == "__main__":
    unittest.main()
