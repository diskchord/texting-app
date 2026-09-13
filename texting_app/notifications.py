"""Direct Android wakeups; message content stays in the authenticated API."""
from __future__ import annotations

import re
import urllib.error
import urllib.request
from urllib.parse import unquote, urlsplit, urlunsplit

from . import settings


def _topic_url(value: str) -> str:
    value = value.strip().rstrip("/")
    parts = urlsplit(value)
    if (
        any(char.isspace() for char in value)
        or parts.scheme not in {"http", "https"}
        or not parts.hostname
        or parts.username is not None
        or parts.password is not None
        or parts.query
        or parts.fragment
        or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", parts.path.rsplit("/", 1)[-1])
    ):
        raise ValueError("Invalid direct push topic URL")
    parts.port  # Validate the optional port, too.
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path, "", ""))


def validate_direct_settings(values: dict[str, str]) -> None:
    endpoint = values.get("notifications.direct_endpoint", "").strip()
    active = values.get("notifications.native_enabled") == "1" and values.get("notifications.native_delivery") == "direct"
    if not endpoint:
        if active:
            raise settings.SettingsError("Direct push requires a dedicated ntfy topic URL.")
        return
    try:
        normalized = _topic_url(endpoint)
    except ValueError as exc:
        raise settings.SettingsError("Direct push needs an HTTP(S) topic URL without credentials, query parameters, or a fragment.") from exc
    legacy = values.get("notifications.ntfy_endpoint", "").strip()
    if legacy:
        if "://" not in legacy:
            legacy = "https://" + legacy
        parts = urlsplit(legacy)
        legacy = urlunsplit((parts.scheme.lower(), parts.netloc.lower(), unquote(parts.path).rstrip("/"), "", ""))
        if unquote(normalized) == legacy:
            raise settings.SettingsError("Use a separate topic for direct push so Android clients cannot read ntfy app message previews.")


def direct_configuration() -> dict[str, str]:
    if not settings.get_bool("notifications.native_enabled") or settings.get_value("notifications.native_delivery") != "direct":
        return {}
    values = {key: settings.get_value(key) for key in (
        "notifications.native_enabled", "notifications.native_delivery",
        "notifications.direct_endpoint", "notifications.ntfy_endpoint",
    )}
    try:
        validate_direct_settings(values)
        endpoint = _topic_url(values["notifications.direct_endpoint"])
    except (ValueError, settings.SettingsError):
        return {}
    token = settings.get_value("notifications.direct_subscribe_token")
    return {"endpoint": endpoint + "/json", "authorization": "Bearer " + token if token else ""}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # Never forward a topic's publishing credential to a redirect target.
        return None


def publish_direct_wakeup() -> None:
    direct = direct_configuration()
    if not direct:
        return
    try:
        headers = {"Content-Type": "text/plain; charset=utf-8"}
        token = settings.get_value("notifications.direct_publish_token")
        if token:
            headers["Authorization"] = "Bearer " + token
        request = urllib.request.Request(
            direct["endpoint"].removesuffix("/json"),
            data=b'{"type":"switchboard.sync"}', headers=headers, method="POST",
        )
        with urllib.request.build_opener(_NoRedirect()).open(request, timeout=5):
            pass
    except urllib.error.HTTPError as exc:
        print(f"direct push wakeup failed: HTTP {exc.code}", flush=True)
        exc.close()
    except Exception as exc:
        print(f"direct push wakeup failed: {type(exc).__name__}", flush=True)
