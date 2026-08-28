from __future__ import annotations

import base64
import json
import urllib.error
import urllib.request
from contextlib import closing
from typing import Any
from urllib.parse import quote

from . import config
from .db import SETUP_WIZARD_METADATA_KEY, connect, init_db
from .settings import get_value
from .timeutil import now_est


SETUP_WIZARD_STATUSES = {"pending", "completed", "dismissed"}
SETUP_WIZARD_FINAL_STATUSES = {"completed", "dismissed"}
PROVIDER_TEST_TIMEOUT_SECONDS = 10
PROVIDER_TEST_RESPONSE_LIMIT = 1024 * 1024


class SetupWizardError(ValueError):
    pass


def setup_wizard_state(conn, *, is_admin: bool = True) -> dict[str, Any]:
    row = conn.execute(
        "SELECT value FROM app_metadata WHERE key = ?",
        (SETUP_WIZARD_METADATA_KEY,),
    ).fetchone()
    status = str(row["value"] if row else "pending").strip().lower()
    if status not in SETUP_WIZARD_STATUSES:
        status = "pending"
    return {
        "status": status,
        "auto_open": bool(is_admin and status == "pending"),
    }


def set_setup_wizard_status(payload: dict[str, Any]) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise SetupWizardError("Setup status payload must be an object.")
    status = str(payload.get("status") or "").strip().lower()
    if status not in SETUP_WIZARD_FINAL_STATUSES:
        raise SetupWizardError("Setup status must be completed or dismissed.")
    with closing(connect()) as conn:
        init_db(conn)
        conn.execute(
            """
            INSERT INTO app_metadata(key, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET
              value = excluded.value,
              updated_at = excluded.updated_at
            """,
            (SETUP_WIZARD_METADATA_KEY, status, now_est()),
        )
        conn.commit()
        state = setup_wizard_state(conn, is_admin=True)
    return {"setup_wizard": state}


def _effective_credential(
    payload: dict[str, Any],
    payload_key: str,
    setting_key: str,
    default: str,
) -> str:
    supplied = str(payload.get(payload_key) or "").strip()
    return supplied or get_value(setting_key, default).strip()


def _read_json(request: urllib.request.Request, provider_label: str) -> dict[str, Any]:
    try:
        with urllib.request.urlopen(
            request,
            timeout=PROVIDER_TEST_TIMEOUT_SECONDS,
        ) as response:
            raw = response.read(PROVIDER_TEST_RESPONSE_LIMIT + 1)
    except urllib.error.HTTPError as exc:
        if exc.code in {401, 403}:
            raise SetupWizardError(
                f"{provider_label} rejected the supplied credentials."
            ) from exc
        raise SetupWizardError(
            f"{provider_label} connection test failed (HTTP {exc.code})."
        ) from exc
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise SetupWizardError(f"Could not reach {provider_label}.") from exc
    if len(raw) > PROVIDER_TEST_RESPONSE_LIMIT:
        raise SetupWizardError(f"{provider_label} returned an unexpectedly large response.")
    try:
        payload = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise SetupWizardError(f"{provider_label} returned an invalid response.") from exc
    if not isinstance(payload, dict):
        raise SetupWizardError(f"{provider_label} returned an invalid response.")
    return payload


def _result_value(value: Any, max_length: int = 160) -> str:
    return " ".join(str(value or "").split())[:max_length]


def _test_telnyx(payload: dict[str, Any]) -> dict[str, Any]:
    api_key = _effective_credential(
        payload,
        "api_key",
        "telnyx.api_key",
        config.TELNYX_API_KEY,
    )
    if not api_key:
        raise SetupWizardError("Enter a Telnyx API key.")
    api_base = get_value("telnyx.api_base", config.TELNYX_API_BASE).strip().rstrip("/")
    if not api_base:
        raise SetupWizardError("Telnyx API base is not configured.")
    response = _read_json(
        urllib.request.Request(
            f"{api_base}/balance",
            method="GET",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Accept": "application/json",
            },
        ),
        "Telnyx",
    )
    data = response.get("data") if isinstance(response.get("data"), dict) else {}
    account = {}
    currency = _result_value(data.get("currency"), 16)
    if currency:
        account["currency"] = currency
    return {
        "provider": "telnyx",
        "ok": True,
        "message": "Telnyx credentials verified.",
        "account": account,
    }


def _test_twilio(payload: dict[str, Any]) -> dict[str, Any]:
    account_sid = _effective_credential(
        payload,
        "account_sid",
        "twilio.account_sid",
        config.TWILIO_ACCOUNT_SID,
    )
    auth_token = _effective_credential(
        payload,
        "auth_token",
        "twilio.auth_token",
        config.TWILIO_AUTH_TOKEN,
    )
    if not account_sid or not auth_token:
        raise SetupWizardError("Enter a Twilio account SID and auth token.")
    api_base = get_value("twilio.api_base", config.TWILIO_API_BASE).strip().rstrip("/")
    if not api_base:
        raise SetupWizardError("Twilio API base is not configured.")
    basic = base64.b64encode(f"{account_sid}:{auth_token}".encode("utf-8")).decode("ascii")
    response = _read_json(
        urllib.request.Request(
            f"{api_base}/2010-04-01/Accounts/{quote(account_sid, safe='')}.json",
            method="GET",
            headers={
                "Authorization": f"Basic {basic}",
                "Accept": "application/json",
            },
        ),
        "Twilio",
    )
    account = {}
    for source, target in (
        ("friendly_name", "name"),
        ("status", "status"),
        ("type", "type"),
    ):
        value = _result_value(response.get(source))
        if value:
            account[target] = value
    return {
        "provider": "twilio",
        "ok": True,
        "message": "Twilio credentials verified.",
        "account": account,
    }


def test_setup_provider(payload: dict[str, Any]) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise SetupWizardError("Provider test payload must be an object.")
    provider = str(payload.get("provider") or "").strip().lower()
    if provider == "telnyx":
        return _test_telnyx(payload)
    if provider == "twilio":
        return _test_twilio(payload)
    raise SetupWizardError("Provider must be Telnyx or Twilio.")


test_setup_provider.__test__ = False
