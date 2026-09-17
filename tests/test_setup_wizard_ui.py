from __future__ import annotations

import re
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "static" / "index.html"
SCRIPT_PATH = ROOT / "static" / "app.js"
STYLES_PATH = ROOT / "static" / "styles.css"


class _ElementsByIdParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.elements: dict[str, tuple[str, dict[str, str | None]]] = {}

    def handle_starttag(self, tag: str, attrs) -> None:
        attributes = dict(attrs)
        element_id = attributes.get("id")
        if element_id:
            self.elements[element_id] = (tag, attributes)


def _function_source(script: str, name: str) -> str:
    match = re.search(rf"(?:async\s+)?function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{", script)
    if not match:
        return ""
    following = re.search(r"\n(?:async\s+)?function\s+[A-Za-z_$]", script[match.end() :])
    end = match.end() + following.start() if following else len(script)
    return script[match.start() : end]


class SetupWizardUiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.index = INDEX_PATH.read_text()
        self.script = SCRIPT_PATH.read_text()
        self.styles = STYLES_PATH.read_text()
        parser = _ElementsByIdParser()
        parser.feed(self.index)
        self.elements = parser.elements

    def test_wizard_dialog_scaffold_and_settings_relaunch_control_exist(self) -> None:
        expected_ids = {
            "setupWizardModal",
            "setupWizardCard",
            "setupWizardProgress",
            "setupWizardHeading",
            "setupWizardContent",
            "setupWizardError",
            "setupWizardClose",
            "setupWizardSkip",
            "setupWizardBack",
            "setupWizardNext",
            "settingsSetupButton",
        }
        self.assertTrue(expected_ids.issubset(self.elements))

        modal_tag, modal = self.elements["setupWizardModal"]
        self.assertEqual(modal_tag, "div")
        self.assertEqual(modal.get("role"), "dialog")
        self.assertEqual(modal.get("aria-modal"), "true")
        self.assertIn(modal.get("aria-labelledby"), self.elements)
        if modal.get("aria-describedby"):
            self.assertIn(modal["aria-describedby"], self.elements)
        self.assertIn("hidden", (modal.get("class") or "").split())

        error_tag, error = self.elements["setupWizardError"]
        self.assertEqual(error.get("role"), "alert")
        self.assertIn(error.get("aria-live"), {"polite", "assertive"})
        for element_id in (
            "setupWizardClose",
            "setupWizardSkip",
            "setupWizardBack",
            "setupWizardNext",
            "settingsSetupButton",
        ):
            tag, attrs = self.elements[element_id]
            self.assertEqual(tag, "button")
            self.assertEqual(attrs.get("type"), "button")

    def test_steps_are_ordered_and_explain_required_and_optional_work(self) -> None:
        match = re.search(
            r"const\s+SETUP_WIZARD_STEPS\s*=\s*\[(.*?)\];",
            self.script,
            re.DOTALL,
        )
        self.assertIsNotNone(match)
        step_ids = re.findall(r"\bid\s*:\s*[\"']([^\"']+)[\"']", match.group(1))
        self.assertEqual(step_ids, ["provider", "credentials", "sender", "apps", "review"])
        self.assertIn("data-setup-step", self.script)
        for key in (
            "setup.step_provider",
            "setup.step_credentials",
            "setup.step_sender",
            "setup.step_apps",
            "setup.step_review",
            "setup.required",
            "setup.required_incoming",
            "setup.optional",
        ):
            self.assertIn(f'"{key}"', self.script)

    def test_wizard_uses_partial_settings_provider_probe_and_identity_routes(self) -> None:
        save_settings = _function_source(self.script, "saveSetupSettings")
        capture_values = _function_source(self.script, "captureSetupFieldValues")
        provider_test = _function_source(self.script, "testSetupProviderConnection")
        create_identity = _function_source(self.script, "createSetupIdentity")

        self.assertIn("keys", save_settings)
        self.assertIn('/api/settings', save_settings)
        self.assertIn("captureSetupFieldValues(keys)", save_settings)
        self.assertRegex(
            capture_values,
            r"keys\.(?:forEach|map|reduce)|for\s*\([^)]*\bkey\b[^)]*\bkeys\b",
        )
        self.assertIn('/api/setup/provider-test', provider_test)
        self.assertIn('method: "POST"', provider_test)
        self.assertIn('/api/identities', create_identity)
        self.assertIn('method: "POST"', create_identity)

    def test_secret_draft_survives_the_busy_state_rerender_before_save(self) -> None:
        advance = _function_source(self.script, "advanceSetupWizard")
        capture_values = _function_source(self.script, "captureSetupFieldValues")
        save_settings = _function_source(self.script, "saveSetupSettings")

        capture_position = advance.find("captureSetupWizardDraft()")
        busy_position = advance.find("state.setupWizard.busy = true")
        render_position = advance.find("renderSetupWizard()", busy_position)
        save_position = advance.find("saveSetupSettings(", render_position)
        self.assertTrue(
            0 <= capture_position < busy_position < render_position < save_position,
            (capture_position, busy_position, render_position, save_position),
        )

        # Busy rendering deliberately blanks secret inputs, so saving must read
        # the already captured draft instead of recapturing from the DOM.
        self.assertNotIn("captureSetupWizardDraft", capture_values)
        self.assertIn("state.setupWizard.draftSettings[key]", capture_values)
        self.assertIn("captureSetupFieldValues(keys)", save_settings)

    def test_optional_app_saves_are_scoped_and_hidden_secrets_are_cleared(self) -> None:
        app_keys = _function_source(self.script, "setupAppsKeys")
        change_handler = _function_source(self.script, "handleSetupWizardContentChange")
        unconditional_keys = app_keys.split("const contactsProvider", 1)[0]

        for dependent_key in (
            "fastmail.api_token",
            "google.client_id",
            "google.client_secret",
            "google.refresh_token",
            "notifications.ntfy_endpoint",
            "revai.access_token",
            "revai.api_base",
        ):
            self.assertNotIn(dependent_key, unconditional_keys)

        self.assertRegex(
            app_keys,
            r'contactsProvider\s*===\s*["\']fastmail["\'][^\n]+fastmail\.api_token',
        )
        self.assertRegex(
            app_keys,
            r'contactsProvider\s*===\s*["\']google["\'][^\n]+google\.client_id[^\n]+google\.client_secret[^\n]+google\.refresh_token',
        )
        self.assertRegex(
            app_keys,
            r'notifications\.ntfy_enabled[^\n]+keys\.push\(["\']notifications\.ntfy_endpoint',
        )
        self.assertRegex(
            app_keys,
            r'transcription\.voicemail_provider[^\n]+===\s*["\']revai["\'][\s\S]+keys\.push\(["\']revai\.access_token["\'],\s*["\']revai\.api_base',
        )

        for hidden_secret in (
            "fastmail.api_token",
            "google.client_secret",
            "google.refresh_token",
            "revai.access_token",
        ):
            self.assertRegex(
                change_handler,
                rf'delete\s+state\.setupWizard\.draftSettings\[["\']{re.escape(hidden_secret)}["\']\]',
            )

    def test_auto_open_precedes_initial_thread_and_recipient_focus(self) -> None:
        init_source = _function_source(self.script, "init")
        initial_view = _function_source(self.script, "initializeInitialView")
        self.assertTrue(init_source)
        ordered_calls = (
            "applyRuntimeSettings()",
            "renderBootstrap()",
            "renderConversations()",
            "maybeAutoOpenSetupWizard(",
        )
        positions = [init_source.find(call) for call in ordered_calls]
        self.assertTrue(all(position >= 0 for position in positions), positions)
        self.assertEqual(positions, sorted(positions))
        auto_open_position = positions[-1]
        initial_view_position = init_source.find("initializeInitialView(")
        if initial_view_position >= 0:
            self.assertGreater(initial_view_position, auto_open_position)
            self.assertIn("startNewConversation(", initial_view)
        else:
            self.assertGreater(init_source.find("openConversation(", auto_open_position), auto_open_position)
            self.assertGreater(init_source.find("startNewConversation(", auto_open_position), auto_open_position)
        self.assertRegex(
            init_source,
            r"(?:if\s*\(\s*!\s*(?:await\s+)?maybeAutoOpenSetupWizard\([^)]*\)\s*\)|"
            r"(?:const|let)\s+\w+\s*=\s*(?:await\s+)?maybeAutoOpenSetupWizard\([^)]*\))",
        )

        open_wizard = _function_source(self.script, "openSetupWizard")
        start_new = _function_source(self.script, "startNewConversation")
        self.assertNotIn("recipientInput.focus", open_wizard)
        self.assertIn("recipientInput.focus", start_new)

    def test_relaunch_dismiss_and_completion_are_wired(self) -> None:
        update_status = _function_source(self.script, "updateSetupWizardStatus")
        dismiss = _function_source(self.script, "dismissSetupWizard")
        finish = _function_source(self.script, "finishSetupWizard")
        bind_events = _function_source(self.script, "bindEvents")

        self.assertIn('/api/setup/status', update_status)
        self.assertIn('method: "POST"', update_status)
        self.assertRegex(dismiss, r"updateSetupWizardStatus\([\"']dismissed[\"']\)")
        self.assertRegex(finish, r"updateSetupWizardStatus\([\"']completed[\"']\)")
        self.assertIn("settingsSetupButton", bind_events)
        self.assertIn("openSetupWizard", bind_events)

    def test_dialog_traps_focus_and_makes_the_background_inert(self) -> None:
        trap_focus = _function_source(self.script, "trapSetupWizardFocus")
        focusable = _function_source(self.script, "setupWizardFocusableElements")
        open_wizard = _function_source(self.script, "openSetupWizard")
        close_wizard = _function_source(self.script, "closeSetupWizard")
        combined = open_wizard + close_wizard

        self.assertIn('event.key !== "Tab"', trap_focus)
        self.assertIn("shiftKey", trap_focus)
        self.assertRegex(focusable, r"querySelectorAll\([^)]*(?:button|input|select)")
        self.assertIn("inert", combined)
        self.assertIn("focus", open_wizard)
        self.assertIn("trapSetupWizardFocus", self.script)
        self.assertRegex(self.script, r"event\.key\s*===\s*[\"']Escape[\"']")

    def test_every_english_setup_key_is_translated_to_spanish_and_french(self) -> None:
        english = self.script.split("  en: {", 1)[1].split("\n  },\n  es: {", 1)[0]
        spanish = self.script.split("  es: {", 1)[1].split("\n  },\n  fr: {", 1)[0]
        french = self.script.split("  fr: {", 1)[1].split("\n  },\n};", 1)[0]
        setup_keys = set(re.findall(r'[\"\'](setup\.[^\"\']+)[\"\']\s*:', english))

        self.assertGreaterEqual(len(setup_keys), 8)
        for language, source in (("es", spanish), ("fr", french)):
            translated = set(re.findall(r'[\"\'](setup\.[^\"\']+)[\"\']\s*:', source))
            self.assertEqual(setup_keys - translated, set(), f"Missing {language} keys")

    def test_wizard_is_responsive_and_keyboard_aware(self) -> None:
        self.assertIn(".setup-wizard-modal", self.styles)
        self.assertIn(".setup-wizard-card", self.styles)
        self.assertRegex(
            self.styles,
            r"body\.keyboard-open\s+\.setup-wizard-modal\s*\{[^}]+\}",
        )
        mobile = self.styles.split("@media (max-width: 760px)", 1)[1]
        self.assertIn(".setup-wizard-modal", mobile)
        self.assertIn(".setup-wizard-card", mobile)
        self.assertRegex(mobile, r"\.setup-wizard-card\s*\{[^}]*(?:width|height|max-height):", re.DOTALL)

    def test_core_assets_use_matching_current_revisions(self) -> None:
        script_revision = re.search(r'/static/app\.js\?v=([^\"&]+)', self.index)
        style_revision = re.search(r'/static/styles\.css\?v=([^\"&]+)', self.index)
        self.assertIsNotNone(script_revision)
        self.assertIsNotNone(style_revision)
        self.assertTrue(script_revision.group(1))
        self.assertNotEqual(script_revision.group(1), "tablet-keyboard-inset-1")
        self.assertEqual(style_revision.group(1), script_revision.group(1))


if __name__ == "__main__":
    unittest.main()
