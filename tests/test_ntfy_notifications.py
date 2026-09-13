from __future__ import annotations

import io
import tempfile
import threading
import unittest
from contextlib import ExitStack, closing, redirect_stdout
from email.header import decode_header, make_header
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

from texting_app import config, settings, telnyx, twilio
from texting_app.db import connect, init_db


class _NtfyHandler(BaseHTTPRequestHandler):
    def log_message(self, _format, *_args):
        pass

    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        # A separate connection must see the message before publishing begins.
        with closing(connect()) as conn:
            committed_messages = conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0]
        self.server.requests.append((self.path, self.headers, body, committed_messages))
        self.send_response(self.server.response_status)
        if getattr(self.server, "redirect_to", ""):
            self.send_header("Location", self.server.redirect_to)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"{}")


class NtfyNotificationTests(unittest.TestCase):
    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        root = Path(self.stack.enter_context(tempfile.TemporaryDirectory()))
        for name, value in (
            ("DATA_DIR", root),
            ("DB_PATH", root / "switchboard.sqlite"),
            ("MEDIA_DIR", root / "media"),
            ("PERSONAL_NUMBERS", ["+15550000002"]),
        ):
            self.stack.enter_context(patch.object(config, name, value))
        self.stack.callback(settings.invalidate_settings_cache)
        settings.invalidate_settings_cache()
        with closing(connect()) as conn:
            init_db(conn)
        self.stack.enter_context(patch("texting_app.autoreply.maybe_send_autoreply"))
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), _NtfyHandler)
        self.server.requests = []
        self.server.response_status = 200
        thread = threading.Thread(
            target=lambda: self.server.serve_forever(poll_interval=0.01), daemon=True
        )
        thread.start()
        self.stack.callback(thread.join, 5)
        self.stack.callback(self.server.server_close)
        self.stack.callback(self.server.shutdown)
        self.endpoint = f"http://127.0.0.1:{self.server.server_port}/private-topic"
        self.configure(**{
            "notifications.ntfy_enabled": True,
            "notifications.ntfy_endpoint": self.endpoint,
        })

    def configure(self, **values):
        settings.update_values({"settings": values})

    def notify(self, sender="Test Sender", text="Synthetic test message", media_count=0):
        telnyx._notify_incoming_message(
            from_number="+15550000001", sender_name=sender, text=text, media_count=media_count
        )

    def test_unicode_titles_survive_real_http_transport(self):
        for sender in ("Test Sender", "Zoë", "Test 📨", "李明", "📨" * 150):
            with self.subTest(sender=sender):
                before = len(self.server.requests)
                self.notify(sender=sender, text="Hello 👋 — café")
                self.assertEqual(len(self.server.requests), before + 1)
                path, headers, body, _ = self.server.requests[-1]
                self.assertEqual(path, "/private-topic")
                self.assertTrue(headers["Title"].isascii())
                title = str(make_header(decode_header(headers["Title"])))
                self.assertEqual(title, f"Text from {sender}"[:120])
                self.assertEqual(body.decode("utf-8"), "Hello 👋 — café")
                self.assertEqual(headers["Tags"], "speech_balloon")
                self.assertEqual(headers["Priority"], "default")

    def test_header_newlines_are_removed(self):
        self.notify(sender="Alice\r\nPriority: urgent")
        headers = self.server.requests[-1][1]
        self.assertEqual(headers["Title"], "Text from Alice  Priority: urgent")
        self.assertEqual(headers.get_all("Priority"), ["default"])

    def test_sms_and_attachment_summaries(self):
        for text, count, expected in (
            (" Text ", 0, "Text"),
            ("Photo", 1, "Photo\n\n1 attachment"),
            ("", 2, "2 attachments"),
            (" ", 0, "New text message"),
        ):
            with self.subTest(text=text, count=count):
                self.notify(text=text, media_count=count)
                self.assertEqual(self.server.requests[-1][2].decode("utf-8"), expected)

    def test_saved_disabled_or_empty_endpoint_skips_publishing(self):
        with patch.object(config, "NTFY_ENABLED", True), patch.object(config, "NTFY_ENDPOINT", self.endpoint):
            self.configure(**{"notifications.ntfy_enabled": False})
            self.notify()
            self.configure(**{"notifications.ntfy_enabled": True, "notifications.ntfy_endpoint": ""})
            self.notify()
        self.assertEqual(self.server.requests, [])

    def test_endpoint_without_scheme_uses_https(self):
        self.configure(**{"notifications.ntfy_endpoint": "ntfy.example.test/private-topic"})
        self.assertEqual(telnyx._ntfy_url(), "https://ntfy.example.test/private-topic")

    def test_telnyx_inbound_commits_before_publish_and_duplicate_does_not_notify(self):
        event = {"data": {"event_type": "message.received", "payload": {
            "id": "telnyx-inbound", "from": {"phone_number": "+15550000001"},
            "to": [{"phone_number": "+15550000002"}], "text": "Incoming SMS",
            "direction": "inbound",
        }}}
        with closing(connect()) as conn:
            first = telnyx._store_webhook_message(conn, event)
            again = telnyx._store_webhook_message(conn, event)
            self.assertEqual(first, again)
        self.assertEqual(len(self.server.requests), 1)
        self.assertEqual(self.server.requests[0][3], 1)
        self.assertEqual(self.server.requests[0][2], b"Incoming SMS")

    def test_twilio_inbound_mms_commits_before_publish_and_duplicate_does_not_notify(self):
        params = {
            "MessageSid": "SM-test", "From": "+15550000001", "To": "+15550000002",
            "Body": "Incoming MMS", "NumMedia": "1",
            "MediaUrl0": "https://api.twilio.com/media/ME-test", "MediaContentType0": "image/jpeg",
        }
        with closing(connect()) as conn:
            first = twilio._store_inbound_message(conn, params)
            again = twilio._store_inbound_message(conn, params)
            self.assertEqual(first, again)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM attachment_ingestion_jobs").fetchone()[0], 1)
        self.assertEqual(len(self.server.requests), 1)
        self.assertEqual(self.server.requests[0][3], 1)
        self.assertEqual(self.server.requests[0][2], b"Incoming MMS\n\n1 attachment")

    def test_telnyx_outbound_does_not_notify(self):
        event = {"data": {"event_type": "message.sent", "payload": {
            "id": "telnyx-outbound", "from": "+15550000002", "to": ["+15550000001"],
            "text": "Outgoing SMS", "direction": "outbound",
        }}}
        with closing(connect()) as conn:
            telnyx._store_webhook_message(conn, event)
        self.assertEqual(self.server.requests, [])

    def test_fax_received_notifies(self):
        event = {"data": {"event_type": "fax.received", "payload": {
            "fax_id": "fax-test", "from": "+15550000001", "to": "+15550000002",
            "direction": "inbound", "status": "received",
            "media_url": "https://media.example.test/fax.pdf",
        }}}
        with closing(connect()) as conn:
            telnyx._store_webhook_message(conn, event)
        self.assertEqual(len(self.server.requests), 1)
        self.assertEqual(self.server.requests[0][3], 1)
        self.assertIn(b"1 attachment", self.server.requests[0][2])

    def test_http_failures_are_reported_without_exposing_topic_or_query_credentials(self):
        self.configure(**{"notifications.ntfy_endpoint": self.endpoint + "?auth=private-auth"})
        for status in (401, 403, 429, 503):
            with self.subTest(status=status), redirect_stdout(io.StringIO()) as output:
                self.server.response_status = status
                self.notify()
                self.assertIn(f"HTTP {status}", output.getvalue())
                self.assertNotIn("private-topic", output.getvalue())
                self.assertNotIn("private-auth", output.getvalue())

    def test_timeout_and_invalid_url_do_not_escape_notification_delivery(self):
        with patch.object(telnyx.urllib.request, "urlopen", side_effect=TimeoutError("private-topic")):
            with redirect_stdout(io.StringIO()) as output:
                self.notify()
            self.assertIn("TimeoutError", output.getvalue())
            self.assertNotIn("private-topic", output.getvalue())
        self.configure(**{"notifications.ntfy_endpoint": "http://[invalid"})
        with redirect_stdout(io.StringIO()) as output:
            self.notify()
        self.assertIn("ValueError", output.getvalue())

    def test_failed_publish_preserves_inbound_message(self):
        self.server.response_status = 503
        params = {"MessageSid": "SM-failure", "From": "+15550000001", "To": "+15550000002", "Body": "Keep me"}
        with closing(connect()) as conn, redirect_stdout(io.StringIO()):
            message_id = twilio._store_inbound_message(conn, params)
        with closing(connect()) as observer:
            self.assertEqual(observer.execute("SELECT text FROM messages WHERE id = ?", (message_id,)).fetchone()[0], "Keep me")

    def test_direct_push_works_when_ntfy_app_delivery_is_disabled(self):
        self.configure(**{
            "notifications.ntfy_enabled": False,
            "notifications.native_enabled": True,
            "notifications.native_delivery": "direct",
            "notifications.direct_endpoint": self.endpoint.replace("private-topic", "wakeups"),
            "notifications.direct_publish_token": "publish-only-token",
            "notifications.direct_subscribe_token": "subscribe-only-token",
        })
        self.notify(sender="Private Name", text="Private message", media_count=2)
        self.assertEqual(len(self.server.requests), 1)
        path, headers, body, _ = self.server.requests[0]
        self.assertEqual(path, "/wakeups")
        self.assertEqual(headers["Authorization"], "Bearer publish-only-token")
        self.assertEqual(body, b'{"type":"switchboard.sync"}')
        self.assertNotIn("Private", str(headers) + body.decode())

    def test_direct_failure_does_not_suppress_ntfy_app_delivery(self):
        self.configure(**{
            "notifications.native_enabled": True,
            "notifications.native_delivery": "direct",
            "notifications.direct_endpoint": self.endpoint.replace("private-topic", "wakeups"),
        })
        self.server.response_status = 503
        with redirect_stdout(io.StringIO()) as output:
            self.notify()
        self.assertEqual([r[0] for r in self.server.requests], ["/wakeups", "/private-topic"])
        self.assertIn("direct push wakeup failed: HTTP 503", output.getvalue())
        self.assertIn("ntfy notification failed: HTTP 503", output.getvalue())

    def test_direct_publisher_does_not_follow_credential_leaking_redirects(self):
        self.configure(**{
            "notifications.ntfy_enabled": False,
            "notifications.native_enabled": True,
            "notifications.native_delivery": "direct",
            "notifications.direct_endpoint": self.endpoint.replace("private-topic", "wakeups"),
            "notifications.direct_publish_token": "secret-publisher-token",
        })
        self.server.response_status = 302
        self.server.redirect_to = self.endpoint.replace("private-topic", "redirect-target")
        with redirect_stdout(io.StringIO()) as output:
            self.notify()
        self.assertEqual(len(self.server.requests), 1)
        self.assertIn("HTTP 302", output.getvalue())
        self.assertNotIn("secret-publisher-token", output.getvalue())


if __name__ == "__main__":
    unittest.main()
