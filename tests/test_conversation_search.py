from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP_JS = ROOT / "static" / "app.js"
HARNESS = Path(__file__).with_name("conversation_search_harness.js")
NODE = shutil.which("node")


def _function_source(script: str, name: str) -> str:
    declaration = re.search(rf"^(?:async )?function {re.escape(name)}\(", script, re.MULTILINE)
    if declaration is None:
        raise AssertionError(f"Missing application function: {name}")
    closing = re.search(r"^}\s*$", script[declaration.start() :], re.MULTILINE)
    if closing is None:
        raise AssertionError(f"Missing closing brace for application function: {name}")
    return script[declaration.start() : declaration.start() + closing.end()]


@unittest.skipUnless(NODE, "Node.js is required for dynamic conversation-search tests")
class ConversationSearchTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        script = APP_JS.read_text()
        state = re.search(r"^const state = \{[\s\S]*?^};", script, re.MULTILINE)
        if state is None:
            raise AssertionError("Missing initial application state")
        cls.sources = {
            "state": state.group(0),
            "functions": [
                _function_source(script, name)
                for name in (
                    "clamp",
                    "refreshQuery",
                    "conversationCursor",
                    "localDraftConversationIds",
                    "composerSnapshotHasContent",
                    "conversationListMatchesCurrentFilters",
                    "updateConversationSearchClear",
                    "scheduleConversationSearchLoad",
                    "clearConversationSearch",
                    "loadConversations",
                    "performChangePoll",
                )
            ],
        }

    def run_scenario(self, scenario: str) -> None:
        result = subprocess.run(
            [NODE, str(HARNESS), scenario],
            input=json.dumps(self.sources),
            text=True,
            capture_output=True,
            timeout=15,
            cwd=ROOT,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_failed_clear_reload_recovers_on_poll_without_database_changes(self) -> None:
        self.run_scenario("failed_clear_poll_recovery")

    def test_clear_button_ignores_an_older_search_response(self) -> None:
        self.run_scenario("clear_overlapping_search")

    def test_native_clear_loads_immediately_and_rejects_an_older_page(self) -> None:
        self.run_scenario("native_clear_during_append")

    def test_retyping_the_same_query_cannot_accept_an_older_request(self) -> None:
        self.run_scenario("same_query_retyped")

    def test_current_search_pagination_still_appends_without_duplicates(self) -> None:
        self.run_scenario("current_append")

    def test_polling_preserves_active_search_debounce_and_request(self) -> None:
        self.run_scenario("poll_preserves_search_work")

    def test_clear_repairs_an_already_blank_field_with_stale_results(self) -> None:
        self.run_scenario("already_blank_stale_results")

    def test_pagination_cannot_start_from_a_different_search_context(self) -> None:
        self.run_scenario("append_requires_current_context")

    def test_page_responses_are_checked_against_current_query_and_category(self) -> None:
        self.run_scenario("append_response_filter_guards")

    def test_drafts_request_includes_only_existing_conversations_with_local_content(self) -> None:
        self.run_scenario("drafts_request_local_ids")

    def test_drafts_pagination_uses_server_cursor_and_preserves_local_ids(self) -> None:
        self.run_scenario("drafts_append")

    def test_late_drafts_responses_cannot_replace_another_category(self) -> None:
        self.run_scenario("drafts_category_switch")


if __name__ == "__main__":
    unittest.main()
