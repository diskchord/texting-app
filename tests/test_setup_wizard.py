from __future__ import annotations

import base64
import json
import tempfile
import unittest
from contextlib import ExitStack, closing
from pathlib import Path
from unittest.mock import Mock, patch

from texting_app import config
from texting_app.db import SETUP_WIZARD_METADATA_KEY, connect, init_db
from texting_app.server import LIMITED_USER_ADMIN_POST_PATHS, TextingHandler, _bootstrap
from texting_app.setup_wizard import (
    SetupWizardError,
    set_setup_wizard_status,
    setup_wizard_state,
    test_setup_provider,
)


class _JsonResponse:
    def __init__(self, payload: dict) -> None:
        self.body = json.dumps(payload).encode("utf-8")

    def __enter__(self):
        return self

    def __exit__(self, _exc_type, _exc, _traceback) -> None:
        return None

    def read(self, limit: int = -1) -> bytes:
        return self.body if limit < 0 else self.body[:limit]


class SetupWizardStateTests(unittest.TestCase):
    sender = "+15551230001"

    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        root = Path(self.temp_dir.name)
        self.stack = ExitStack()
        self.stack.enter_context(patch.object(config, "DATA_DIR", root))
        self.stack.enter_context(patch.object(config, "MEDIA_DIR", root / "media"))
        self.stack.enter_context(patch.object(config, "DB_PATH", root / "switchboard.sqlite"))
        self.stack.enter_context(patch.object(config, "PERSONAL_NUMBERS", [self.sender]))

    def tearDown(self) -> None:
        self.stack.close()
        self.temp_dir.cleanup()

    def test_fresh_database_starts_pending_but_legacy_database_is_completed(self) -> None:
        with closing(connect()) as conn:
            init_db(conn)
            fresh = setup_wizard_state(conn)
            stored_fresh = conn.execute(
                "SELECT value FROM app_metadata WHERE key = ?",
                (SETUP_WIZARD_METADATA_KEY,),
            ).fetchone()["value"]

        legacy_path = Path(self.temp_dir.name) / "legacy.sqlite"
        with closing(connect(legacy_path)) as conn:
            conn.execute("CREATE TABLE legacy_install_marker(id INTEGER PRIMARY KEY)")
            conn.commit()
            init_db(conn)
            legacy = setup_wizard_state(conn)
            stored_legacy = conn.execute(
                "SELECT value FROM app_metadata WHERE key = ?",
                (SETUP_WIZARD_METADATA_KEY,),
            ).fetchone()["value"]

        self.assertEqual(fresh, {"status": "pending", "auto_open": True})
        self.assertEqual(stored_fresh, "pending")
        self.assertEqual(legacy, {"status": "completed", "auto_open": False})
        self.assertEqual(stored_legacy, "completed")

    def test_bootstrap_auto_opens_only_for_pending_administrators(self) -> None:
        with closing(connect()) as conn:
            init_db(conn)
            admin = _bootstrap(conn)
            limited = _bootstrap(
                conn,
                {
                    "role": "limited",
                    "username": "operator",
                    "user_id": 91,
                    "phone_number": self.sender,
                },
            )

        self.assertEqual(admin["setup_wizard"], {"status": "pending", "auto_open": True})
        self.assertEqual(limited["setup_wizard"], {"status": "pending", "auto_open": False})

    def test_status_only_accepts_final_values_and_persists_them(self) -> None:
        with closing(connect()) as conn:
            init_db(conn)

        for invalid in (None, "", "pending", "unknown", True):
            with self.subTest(status=invalid):
                with self.assertRaisesRegex(SetupWizardError, "completed or dismissed"):
                    set_setup_wizard_status({"status": invalid})

        for status in ("dismissed", "completed"):
            with self.subTest(status=status):
                result = set_setup_wizard_status({"status": status})
                self.assertEqual(
                    result,
                    {"setup_wizard": {"status": status, "auto_open": False}},
                )
                with closing(connect()) as conn:
                    stored = conn.execute(
                        "SELECT value FROM app_metadata WHERE key = ?",
                        (SETUP_WIZARD_METADATA_KEY,),
                    ).fetchone()["value"]
                    self.assertEqual(stored, status)
                    self.assertEqual(
                        setup_wizard_state(conn),
                        {"status": status, "auto_open": False},
                    )

    def test_limited_users_cannot_mutate_or_probe_setup(self) -> None:
        self.assertTrue(
            {
                "/api/setup/status",
                "/api/setup/provider-test",
            }.issubset(LIMITED_USER_ADMIN_POST_PATHS)
        )

    @patch("texting_app.server.set_setup_wizard_status")
    def test_status_route_dispatches_the_request_payload(self, set_status: Mock) -> None:
        payload = {"status": "completed"}
        set_status.return_value = {
            "setup_wizard": {"status": "completed", "auto_open": False}
        }
        handler = TextingHandler.__new__(TextingHandler)
        handler.path = "/api/setup/status"
        handler._begin_request = Mock(return_value=True)
        handler._require_auth = Mock(return_value=True)
        handler._read_json = Mock(return_value=payload)
        handler._send_json = Mock()

        handler.do_POST()

        set_status.assert_called_once_with(payload)
        handler._send_json.assert_called_once_with(set_status.return_value)

    @patch("texting_app.server.test_setup_provider")
    def test_provider_route_dispatches_the_request_payload(self, test_provider: Mock) -> None:
        payload = {"provider": "telnyx", "api_key": "secret"}
        test_provider.return_value = {"provider": "telnyx", "ok": True}
        handler = TextingHandler.__new__(TextingHandler)
        handler.path = "/api/setup/provider-test"
        handler._begin_request = Mock(return_value=True)
        handler._require_auth = Mock(return_value=True)
        handler._read_json = Mock(return_value=payload)
        handler._send_json = Mock()

        handler.do_POST()

        test_provider.assert_called_once_with(payload)
        handler._send_json.assert_called_once_with(test_provider.return_value)


class SetupWizardProviderTests(unittest.TestCase):
    def test_telnyx_probe_is_read_only_authenticated_and_sanitized(self) -> None:
        response = {
            "data": {
                "currency": "USD",
                "balance": "123.45",
                "api_key": "server-echoed-secret",
            }
        }
        with (
            patch.object(config, "TELNYX_API_BASE", "https://telnyx.example/v2"),
            patch("texting_app.setup_wizard.get_value", side_effect=lambda _key, default="": default),
            patch(
                "texting_app.setup_wizard.urllib.request.urlopen",
                return_value=_JsonResponse(response),
            ) as open_url,
        ):
            result = test_setup_provider(
                {"provider": "telnyx", "api_key": "telnyx-super-secret"}
            )

        request = open_url.call_args.args[0]
        self.assertEqual(request.full_url, "https://telnyx.example/v2/balance")
        self.assertEqual(request.get_method(), "GET")
        self.assertIsNone(request.data)
        self.assertEqual(request.get_header("Authorization"), "Bearer telnyx-super-secret")
        self.assertEqual(open_url.call_args.kwargs["timeout"], 10)
        self.assertEqual(
            result,
            {
                "provider": "telnyx",
                "ok": True,
                "message": "Telnyx credentials verified.",
                "account": {"currency": "USD"},
            },
        )
        serialized = json.dumps(result)
        self.assertNotIn("telnyx-super-secret", serialized)
        self.assertNotIn("server-echoed-secret", serialized)
        self.assertNotIn("123.45", serialized)

    def test_twilio_probe_is_read_only_authenticated_and_sanitized(self) -> None:
        response = {
            "sid": "AC00000000000000000000000000000000",
            "friendly_name": "Switchboard account",
            "status": "active",
            "type": "Full",
            "auth_token": "server-echoed-secret",
        }
        account_sid = "AC1234567890"
        auth_token = "twilio-super-secret"
        expected_basic = base64.b64encode(
            f"{account_sid}:{auth_token}".encode("utf-8")
        ).decode("ascii")
        with (
            patch.object(config, "TWILIO_API_BASE", "https://twilio.example"),
            patch("texting_app.setup_wizard.get_value", side_effect=lambda _key, default="": default),
            patch(
                "texting_app.setup_wizard.urllib.request.urlopen",
                return_value=_JsonResponse(response),
            ) as open_url,
        ):
            result = test_setup_provider(
                {
                    "provider": "twilio",
                    "account_sid": account_sid,
                    "auth_token": auth_token,
                }
            )

        request = open_url.call_args.args[0]
        self.assertEqual(
            request.full_url,
            f"https://twilio.example/2010-04-01/Accounts/{account_sid}.json",
        )
        self.assertEqual(request.get_method(), "GET")
        self.assertIsNone(request.data)
        self.assertEqual(request.get_header("Authorization"), f"Basic {expected_basic}")
        self.assertEqual(open_url.call_args.kwargs["timeout"], 10)
        self.assertEqual(
            result,
            {
                "provider": "twilio",
                "ok": True,
                "message": "Twilio credentials verified.",
                "account": {
                    "name": "Switchboard account",
                    "status": "active",
                    "type": "Full",
                },
            },
        )
        serialized = json.dumps(result)
        self.assertNotIn(account_sid, serialized)
        self.assertNotIn(auth_token, serialized)
        self.assertNotIn("server-echoed-secret", serialized)

    def test_blank_credentials_fall_back_to_effective_saved_settings(self) -> None:
        saved_account_sid = "ACsaved1234567890"
        saved_auth_token = "saved-auth-token"
        saved_api_base = "https://saved.twilio.example"
        saved_values = {
            "twilio.account_sid": saved_account_sid,
            "twilio.auth_token": saved_auth_token,
            "twilio.api_base": saved_api_base,
        }
        expected_basic = base64.b64encode(
            f"{saved_account_sid}:{saved_auth_token}".encode("utf-8")
        ).decode("ascii")

        with (
            patch(
                "texting_app.setup_wizard.get_value",
                side_effect=lambda key, default="": saved_values.get(key, default),
            ),
            patch(
                "texting_app.setup_wizard.urllib.request.urlopen",
                return_value=_JsonResponse({"status": "active"}),
            ) as open_url,
        ):
            result = test_setup_provider(
                {
                    "provider": "twilio",
                    "account_sid": "   ",
                    # auth_token is deliberately omitted.
                    "api_base": "https://payload-must-not-control-host.example",
                }
            )

        request = open_url.call_args.args[0]
        self.assertEqual(
            request.full_url,
            f"{saved_api_base}/2010-04-01/Accounts/{saved_account_sid}.json",
        )
        self.assertEqual(request.get_header("Authorization"), f"Basic {expected_basic}")
        self.assertEqual(result["account"], {"status": "active"})
        self.assertNotIn("payload-must-not-control-host", request.full_url)

    def test_provider_probe_rejects_unknown_or_incomplete_credentials(self) -> None:
        with self.assertRaisesRegex(SetupWizardError, "Telnyx API key"):
            with patch("texting_app.setup_wizard.get_value", return_value=""):
                test_setup_provider({"provider": "telnyx"})
        with self.assertRaisesRegex(SetupWizardError, "Twilio account SID and auth token"):
            with patch("texting_app.setup_wizard.get_value", return_value=""):
                test_setup_provider({"provider": "twilio", "account_sid": "AC123"})
        with self.assertRaisesRegex(SetupWizardError, "Telnyx or Twilio"):
            test_setup_provider({"provider": "carrier-pigeon"})


if __name__ == "__main__":
    unittest.main()
