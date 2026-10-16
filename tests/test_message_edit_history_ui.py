from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
HARNESS = Path(__file__).with_name("message_edit_history_harness.js")
NODE = shutil.which("node")


def _function_source(script: str, name: str) -> str:
    declaration = re.search(rf"^(?:async )?function {re.escape(name)}\(", script, re.MULTILINE)
    if declaration is None:
        raise AssertionError(f"Missing application function: {name}")
    closing = re.search(r"^}\s*$", script[declaration.start() :], re.MULTILINE)
    if closing is None:
        raise AssertionError(f"Missing closing brace: {name}")
    return script[declaration.start() : declaration.start() + closing.end()]


@unittest.skipUnless(NODE, "Node.js is required for message edit history UI tests")
class MessageEditHistoryUiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        script = (ROOT / "static" / "app.js").read_text()
        state = re.search(r"^const state = \{[\s\S]*?^};", script, re.MULTILINE)
        translations = re.search(r"^const I18N = \{[\s\S]*?^};", script, re.MULTILINE)
        if state is None or translations is None:
            raise AssertionError("Missing application state or translations")
        reaction_constants = script.split("const REACTION_INVISIBLE_PATTERN", 1)[1].split("const COLUMN_LIMITS", 1)[0]
        cls.sources = {
            "state": state.group(0),
            "translations": translations.group(0),
            "reactions": "const REACTION_INVISIBLE_PATTERN" + reaction_constants,
            "diff": (ROOT / "static" / "message-diff.js").read_text().replace("export ", ""),
            "functions": [
                _function_source(script, name)
                for name in (
                    "t", "escapeHtml", "localizedStatusLabel", "cleanReactionText",
                    "emojiLikeSymbolFromText", "normalizeReactionIcon", "parseMessageReaction",
                    "reactionComparableText", "findReactionTargetMessage", "messagesWithInlineReactions",
                    "messageCanBeReactedTo", "messageCanBeRetried", "reactionTargetFromEvent",
                    "renderMessageEditHistory", "renderMessageEditVersions", "renderMessageEditHistoryModal",
                    "openMessageEditHistory", "closeMessageEditHistory", "handleMessageEditHistoryKeydown",
                    "messageById", "renderMessages", "messageIdentityKey", "messageChronologyKey",
                    "messageActivityKey", "commitRenderedInboundWatermark", "oldestLoadedMessage", "refreshedMessagesQuery",
                    "mergeRefreshedMessageTail", "mergeRefreshedThreadPayload", "newMessageItemCount",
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

    def test_current_message_has_localized_history_button_without_inline_versions(self) -> None:
        self.run_scenario("render_history")

    def test_dialog_highlights_successive_changes_including_a_reverted_revision(self) -> None:
        self.run_scenario("version_diffs")

    def test_version_history_escapes_message_text_and_timestamps(self) -> None:
        self.run_scenario("safe_history")

    def test_open_dialog_survives_refresh_but_closes_on_thread_switch_or_removal(self) -> None:
        self.run_scenario("preserve_dialog")

    def test_dialog_keyboard_navigation_traps_focus_and_escape_restores_the_trigger(self) -> None:
        self.run_scenario("dialog_keyboard")

    def test_edit_history_button_does_not_activate_message_reactions(self) -> None:
        self.run_scenario("history_reactions")

    def test_reactions_stay_on_the_message_when_the_quoted_text_was_edited(self) -> None:
        self.run_scenario("reactions")

    def test_cached_older_messages_update_and_old_edit_notices_disappear(self) -> None:
        self.run_scenario("cached_revisions")

    def test_read_watermark_tracks_the_rendered_revision_without_reordering_messages(self) -> None:
        self.run_scenario("read_watermark")

    def test_refresh_requests_use_a_bounded_cursor_for_all_loaded_messages(self) -> None:
        self.run_scenario("refresh_cursor")


if __name__ == "__main__":
    unittest.main()
