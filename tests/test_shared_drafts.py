from __future__ import annotations

import http.client
import json
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack, closing
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

from texting_app import auth, config
from texting_app.db import connect, ensure_conversation, init_db, upsert_message
from texting_app.server import TextingHandler, _refresh_tokens, create_limited_user


class _DraftHandler(TextingHandler):
    def log_message(self, _format: str, *_args) -> None:
        pass


class SharedDraftTests(unittest.TestCase):
    numbers = ("+15550000001", "+15550000002", "+15550000003")
    remote = "+12075551234"
    assistant_token = "draft-assistant-token"
    messaging_token = "draft-messaging-token"

    def setUp(self) -> None:
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        root = Path(self.stack.enter_context(tempfile.TemporaryDirectory()))
        for name, value in {
            "DATA_DIR": root,
            "MEDIA_DIR": root / "media",
            "DB_PATH": root / "switchboard.sqlite",
            "PERSONAL_NUMBERS": list(self.numbers),
            "DEFAULT_IDENTITY_LABELS": {},
            "AUTH_USERNAME": "admin",
            "AUTH_PASSWORD_HASH": "configured-admin-password",
            "AUTH_SECRET_KEY": "draft-session-secret",
            "AUTH_DISABLED": False,
            "API_TOKEN": self.messaging_token,
            "ASSISTANT_API_TOKEN": self.assistant_token,
        }.items():
            self.stack.enter_context(patch.object(config, name, value))
        hash_password = auth.hash_password
        self.stack.enter_context(
            patch("texting_app.server.auth.hash_password", lambda value: hash_password(value, 1000))
        )
        self.provider_send = self.stack.enter_context(patch("texting_app.server.send_provider_message"))
        with closing(connect()) as conn:
            init_db(conn)
            self.conversation_id = ensure_conversation(conn, [self.remote], [self.numbers[0]])
            self.assertEqual(
                ensure_conversation(conn, [self.remote], [self.numbers[1]]), self.conversation_id
            )
            message_ids = []
            for index, number in enumerate(self.numbers[:2]):
                message_ids.append(upsert_message(
                    conn,
                    conversation_id=self.conversation_id,
                    direction="inbound",
                    from_number=self.remote,
                    to_numbers=[number],
                    cc_numbers=[],
                    text=f"Message for line {index + 1}",
                    occurred_at=f"2026-10-15T10:0{index}:00-04:00",
                ))
            self.other_id = ensure_conversation(conn, ["+12075559876"], [self.numbers[2]])
            upsert_message(
                conn,
                conversation_id=self.other_id,
                direction="inbound",
                from_number="+12075559876",
                to_numbers=[self.numbers[2]],
                cc_numbers=[],
                text="Unrelated third line",
                occurred_at="2026-10-15T09:00:00-04:00",
            )
            conn.execute(
                """
                INSERT INTO scheduled_messages(
                  conversation_id, from_number, to_numbers, text, media_urls,
                  scheduled_for, status, created_at, updated_at
                ) VALUES (?, ?, ?, 'Already scheduled', '[]', ?, 'queued', ?, ?)
                """,
                (self.conversation_id, self.numbers[0], json.dumps([self.remote]),
                 "2026-10-20T12:00:00-04:00", "2026-10-15T10:02:00-04:00", "2026-10-15T10:02:00-04:00"),
            )
            conn.execute(
                """
                INSERT INTO assistant_action_reviews(
                  conversation_id, through_message_id, first_presented_at,
                  last_presented_at, review_state
                ) VALUES (?, ?, ?, ?, 'presented')
                """,
                (self.conversation_id, message_ids[0], "2026-10-15T10:02:00-04:00", "2026-10-15T10:02:00-04:00"),
            )
            identities = {
                row["phone_number"]: row["id"]
                for row in conn.execute("SELECT id, phone_number FROM identities")
            }
            conn.commit()
        self.users = [
            create_limited_user({
                "username": f"draft-operator-{index}",
                "password": "operator-password",
                "identity_id": identities[number],
            })["user"]
            for index, number in enumerate(self.numbers)
        ]
        self.cookies = [self._session_cookie(user) for user in self.users]
        self.admin_cookie = self._session_cookie()
        with closing(connect()) as conn:
            for index, user in enumerate(self.users[:2]):
                conn.execute(
                    """
                    INSERT INTO limited_user_conversation_states(
                      limited_user_id, conversation_id, dealt_with_at, manual_unread_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?)
                    """,
                    (user["id"], self.conversation_id,
                     "2026-10-15T09:00:00-04:00" if index == 0 else None,
                     "2026-10-15T10:02:00-04:00" if index == 1 else None,
                     "2026-10-15T10:02:00-04:00"),
                )
            conn.commit()
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), _DraftHandler)
        self.thread = threading.Thread(
            target=lambda: self.server.serve_forever(poll_interval=0.01), daemon=True
        )
        self.thread.start()
        self.addCleanup(self._stop_server)

    def _stop_server(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=5)

    def _session_cookie(self, user: dict | None = None) -> str:
        if user is None:
            token = auth.create_session_token("admin", 600)
        else:
            token = auth.create_session_token(
                user["username"], 600, role="limited", user_id=user["id"],
                session_version=user["session_version"],
            )
        return f"{auth.SESSION_COOKIE_NAME}={token}"

    def request(self, method: str, path: str, *, token: str = "", cookie: str = "",
                body: object = None, origin: str = "") -> tuple[int, dict]:
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        if cookie:
            headers["Cookie"] = cookie
        if origin:
            headers["Origin"] = origin
        raw = json.dumps(body).encode() if body is not None else None
        with closing(http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)) as connection:
            connection.request(method, path, body=raw, headers=headers)
            response = connection.getresponse()
            return response.status, json.loads(response.read() or b"{}")

    def _path(self, namespace: str = "/api/assistant/v1", conversation_id: int | None = None) -> str:
        return f"{namespace}/conversations/{self.conversation_id if conversation_id is None else conversation_id}/draft"

    def _save(self, text: str = "A shared draft", **extra) -> dict:
        status, result = self.request(
            "POST", self._path(), token=self.assistant_token, body={"text": text, **extra}
        )
        self.assertEqual(status, 200, result)
        return result["draft"]

    def _tokens(self) -> list[dict]:
        with closing(connect()) as conn:
            return [
                _refresh_tokens(conn, self.conversation_id),
                *(_refresh_tokens(conn, self.conversation_id, number, user["id"])
                  for number, user in zip(self.numbers[:2], self.users[:2])),
                _refresh_tokens(conn, None, self.numbers[2], self.users[2]["id"]),
            ]

    def test_draft_persists_and_appears_in_browser_lists_details_and_assistant_context(self) -> None:
        status, result = self.request("GET", self._path(), token=self.assistant_token)
        self.assertEqual((status, result), (200, {"draft": None}))
        text = "Hello! Here is a proposed reply.\nPlease review before sending."
        draft = self._save(text, expected_revision=None)
        self.assertEqual(draft["conversation_id"], self.conversation_id)
        self.assertEqual(draft["text"], text)
        self.assertIsInstance(draft["revision"], str)
        self.assertTrue(draft["revision"])
        self.assertTrue(draft["created_at"])
        self.assertTrue(draft["updated_at"])
        with closing(connect()) as conn:
            init_db(conn)
            init_db(conn)
        for namespace, credentials in (
            ("/api/assistant/v1", {"token": self.assistant_token}),
            ("/api/v1", {"token": self.messaging_token}),
            ("/api", {"cookie": self.admin_cookie}),
        ):
            with self.subTest(namespace=namespace):
                self.assertEqual(self.request("GET", self._path(namespace), **credentials),
                                 (200, {"draft": draft}))
        for cookie in [self.admin_cookie, *self.cookies[:2]]:
            status, listing = self.request("GET", "/api/conversations", cookie=cookie)
            self.assertEqual(status, 200, listing)
            conversation = next(item for item in listing["conversations"] if item["id"] == self.conversation_id)
            self.assertEqual(conversation["shared_draft"], draft)
            status, detail = self.request(
                "GET", f"/api/conversations/{self.conversation_id}/messages", cookie=cookie
            )
            self.assertEqual(status, 200, detail)
            self.assertEqual(detail["conversation"]["shared_draft"], draft)
        status, context = self.request(
            "GET", f"/api/assistant/v1/conversations/{self.conversation_id}/context", token=self.assistant_token
        )
        self.assertEqual(status, 200, context)
        self.assertEqual(context["conversation"]["shared_draft"], draft)

    def test_different_visible_accounts_share_edits_and_unrelated_account_cannot_access(self) -> None:
        draft = self._save()
        browser_path = self._path("/api")
        for cookie in self.cookies[:2]:
            self.assertEqual(self.request("GET", browser_path, cookie=cookie), (200, {"draft": draft}))
        status, updated = self.request(
            "POST", browser_path, cookie=self.cookies[0],
            body={"text": "Revised by the first account", "expected_revision": draft["revision"]},
        )
        self.assertEqual(status, 200, updated)
        self.assertEqual(self.request("GET", browser_path, cookie=self.cookies[1]), (200, updated))
        for method, path, body in (
            ("GET", browser_path, None),
            ("POST", browser_path, {"text": "Unauthorized edit"}),
            ("POST", browser_path + "/delete", {"expected_revision": updated["draft"]["revision"]}),
        ):
            with self.subTest(method=method, path=path):
                status, result = self.request(method, path, cookie=self.cookies[2], body=body)
                self.assertEqual(status, 404, result)
                self.assertNotIn("Revised by", json.dumps(result))
        status, listing = self.request("GET", "/api/conversations", cookie=self.cookies[2])
        self.assertEqual(status, 200, listing)
        self.assertEqual([item["id"] for item in listing["conversations"]], [self.other_id])
        self.assertIsNone(listing["conversations"][0]["shared_draft"])
        self.assertEqual(self.request(
            "POST", browser_path + "/delete", cookie=self.cookies[1],
            body={"expected_revision": updated["draft"]["revision"]},
        ), (200, {"draft": None}))
        self.assertEqual(self.request("GET", browser_path, cookie=self.cookies[0]), (200, {"draft": None}))

    def test_stale_revisions_conflict_and_deleted_revisions_cannot_replace_a_new_draft(self) -> None:
        original = self._save(expected_revision=None)
        updated = self._save("A newer proposal", expected_revision=original["revision"])
        self.assertNotEqual(original["revision"], updated["revision"])
        self.assertEqual(original["created_at"], updated["created_at"])
        for suffix, payload in (
            ("", {"text": "Stale edit", "expected_revision": original["revision"]}),
            ("", {"text": "Cannot create twice", "expected_revision": None}),
            ("/delete", {"expected_revision": original["revision"]}),
        ):
            status, result = self.request("POST", self._path() + suffix, token=self.assistant_token, body=payload)
            self.assertEqual(status, 409, result)
            self.assertEqual(result["draft"], updated)
            self.assertEqual(self.request("GET", self._path(), token=self.assistant_token), (200, {"draft": updated}))
        for _ in range(2):
            self.assertEqual(self.request(
                "POST", self._path() + "/delete", token=self.assistant_token,
                body={"expected_revision": updated["revision"]},
            ), (200, {"draft": None}))
        recreated = self._save("A fresh draft", expected_revision=None)
        self.assertNotIn(recreated["revision"], {original["revision"], updated["revision"]})
        status, result = self.request(
            "POST", self._path() + "/delete", token=self.assistant_token,
            body={"expected_revision": updated["revision"]},
        )
        self.assertEqual(status, 409, result)
        self.assertEqual(result["draft"], recreated)

    def test_concurrent_revisions_allow_exactly_one_writer(self) -> None:
        original = self._save()
        barrier = threading.Barrier(2)

        def save(text: str) -> tuple[int, dict]:
            barrier.wait(timeout=5)
            return self.request("POST", self._path(), token=self.assistant_token,
                                body={"text": text, "expected_revision": original["revision"]})

        with ThreadPoolExecutor(max_workers=2) as executor:
            results = list(executor.map(save, ["First concurrent proposal", "Second concurrent proposal"]))
        self.assertEqual(sorted(status for status, _ in results), [200, 409], results)
        winner = next(result["draft"] for status, result in results if status == 200)
        self.assertEqual(self.request("GET", self._path(), token=self.assistant_token), (200, {"draft": winner}))

    def test_same_second_changes_refresh_each_visible_account_without_notifying_other_accounts(self) -> None:
        with patch("texting_app.drafts.now_est", return_value="2026-10-16T10:00:00-04:00"):
            before = self._tokens()
            first = self._save("First proposal")
            after_create = self._tokens()
            second = self._save("Changed within the same second", expected_revision=first["revision"])
            after_update = self._tokens()
            self.assertEqual(first["updated_at"], second["updated_at"])
            self.assertNotEqual(first["revision"], second["revision"])
            self.assertEqual(self.request(
                "POST", self._path() + "/delete", token=self.assistant_token,
                body={"expected_revision": second["revision"]},
            ), (200, {"draft": None}))
            after_delete = self._tokens()
        for earlier, later in zip([before, after_create, after_update], [after_create, after_update, after_delete]):
            for account in range(3):
                with self.subTest(account=account):
                    self.assertNotEqual(earlier[account]["list"], later[account]["list"])
                    self.assertNotEqual(earlier[account]["conversation"], later[account]["conversation"])
            self.assertEqual(earlier[3], later[3])

    def test_drafts_do_not_send_schedule_mark_read_archive_or_change_action_reviews(self) -> None:
        def snapshot() -> dict:
            with closing(connect()) as conn:
                result = {
                    table: [tuple(row) for row in conn.execute(f"SELECT * FROM {table} ORDER BY rowid")]
                    for table in ("messages", "scheduled_messages", "assistant_action_reviews", "limited_user_conversation_states")
                }
                result["conversation_markers"] = [tuple(row) for row in conn.execute(
                    "SELECT id, dealt_with_at, manual_unread_at, is_archived, archived_at, last_message_at FROM conversations ORDER BY id"
                )]
                return result

        with closing(connect()) as conn:
            conn.execute("UPDATE conversations SET is_archived = 1, archived_at = ? WHERE id = ?",
                         ("2026-10-15T10:03:00-04:00", self.conversation_id))
            conn.commit()
        before = snapshot()
        draft = self._save("Drafting must leave all message state untouched")
        self.assertEqual(snapshot(), before)
        self.assertEqual(self.request("GET", self._path(), token=self.assistant_token), (200, {"draft": draft}))
        draft = self._save("Updated draft", expected_revision=draft["revision"])
        self.assertEqual(snapshot(), before)
        self.assertEqual(self.request(
            "POST", self._path() + "/delete", token=self.assistant_token,
            body={"expected_revision": draft["revision"]},
        ), (200, {"draft": None}))
        self.assertEqual(snapshot(), before)
        self.provider_send.assert_not_called()

    def test_validation_rejects_invalid_text_revisions_and_send_options(self) -> None:
        draft = self._save()
        invalid_payloads = [
            {}, [], {"text": None}, {"text": 42}, {"text": ""}, {"text": " \n\t "},
            {"text": "x" * 10001}, {"text": "Valid", "expected_revision": 1},
            {"text": "Valid", "expected_revision": False},
            {"text": "Valid", "expected_revision": ""},
            *({"text": "Valid", key: value} for key, value in (
                ("media_urls", []), ("from_number", self.numbers[0]),
                ("to_numbers", [self.remote]), ("scheduled_for", "2026-10-20T12:00:00-04:00"),
            )),
        ]
        for body in invalid_payloads:
            with self.subTest(body=str(body)[:100]):
                status, result = self.request("POST", self._path(), token=self.assistant_token, body=body)
                self.assertEqual(status, 400, result)
        for body in ({}, {"expected_revision": None}, {"expected_revision": ""},
                     {"expected_revision": 1}, {"expected_revision": draft["revision"], "text": "unexpected"}):
            with self.subTest(delete_body=body):
                status, result = self.request("POST", self._path() + "/delete", token=self.assistant_token, body=body)
                self.assertEqual(status, 400, result)
        self.assertEqual(self.request("GET", self._path(), token=self.assistant_token), (200, {"draft": draft}))
        self.assertEqual(len(self._save("x" * 10000)["text"]), 10000)
        self.provider_send.assert_not_called()

    def test_programmatic_scopes_require_their_own_token_even_with_a_browser_session(self) -> None:
        for namespace, valid_token, wrong_token in (
            ("/api/assistant/v1", self.assistant_token, self.messaging_token),
            ("/api/v1", self.messaging_token, self.assistant_token),
        ):
            path = self._path(namespace)
            for method, suffix, body in (
                ("GET", "", None), ("POST", "", {"text": "Proposed reply"}),
                ("POST", "/delete", {"expected_revision": "unused"}),
            ):
                for token in ("", "wrong-token", wrong_token):
                    with self.subTest(namespace=namespace, method=method, suffix=suffix, token=token):
                        status, _ = self.request(method, path + suffix, token=token, cookie=self.admin_cookie, body=body)
                        self.assertEqual(status, 401)
            status, result = self.request("POST", path, token=valid_token, body={"text": "Saved with bearer only"})
            self.assertEqual(status, 200, result)
            self.assertEqual(self.request("GET", path, token=valid_token), (200, result))
            self.assertEqual(self.request(
                "POST", path + "/delete", token=valid_token,
                body={"expected_revision": result["draft"]["revision"]},
            ), (200, {"draft": None}))
        status, _ = self.request("POST", "/api/v1/messages", token=self.assistant_token, body={"text": "Must not send"})
        self.assertEqual(status, 401)
        self.provider_send.assert_not_called()

    def test_browser_routes_require_a_session_and_reject_cross_origin_writes(self) -> None:
        draft = self._save()
        for method, suffix, body in (
            ("GET", "", None), ("POST", "", {"text": "Unauthorized edit"}),
            ("POST", "/delete", {"expected_revision": draft["revision"]}),
        ):
            for token in ("", self.assistant_token, self.messaging_token):
                status, _ = self.request(method, self._path("/api") + suffix, token=token, body=body)
                self.assertEqual(status, 401)
            if method == "POST":
                for cookie in (self.admin_cookie, self.cookies[0]):
                    status, _ = self.request(method, self._path("/api") + suffix, cookie=cookie,
                                             body=body, origin="https://unrelated.example")
                    self.assertEqual(status, 403)
        self.assertEqual(self.request("GET", self._path(), token=self.assistant_token), (200, {"draft": draft}))

    def test_missing_conversations_return_not_found_in_each_namespace(self) -> None:
        for namespace, credentials in (
            ("/api/assistant/v1", {"token": self.assistant_token}),
            ("/api/v1", {"token": self.messaging_token}),
            ("/api", {"cookie": self.admin_cookie}),
        ):
            for method, suffix, body in (
                ("GET", "", None), ("POST", "", {"text": "Cannot create a conversation"}),
                ("POST", "/delete", {"expected_revision": "unused"}),
            ):
                with self.subTest(namespace=namespace, method=method, suffix=suffix):
                    status, result = self.request(method, self._path(namespace, 999999) + suffix,
                                                  body=body, **credentials)
                    self.assertEqual(status, 404, result)


if __name__ == "__main__":
    unittest.main()
