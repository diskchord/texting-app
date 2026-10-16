from __future__ import annotations

import hashlib
import secrets

from .timeutil import now_est


MAX_DRAFT_TEXT_LENGTH = 10_000


class DraftConflictError(Exception):
    def __init__(self, draft: dict | None) -> None:
        super().__init__("The shared draft has changed. Reload it before saving or discarding.")
        self.draft = draft


def _require_conversation(conn, conversation_id: int) -> None:
    if not isinstance(conversation_id, int) or isinstance(conversation_id, bool) or conversation_id <= 0:
        raise ValueError("conversation_id must be a positive integer.")
    if not conn.execute("SELECT 1 FROM conversations WHERE id = ?", (conversation_id,)).fetchone():
        raise LookupError("Conversation not found.")


def get_draft(conn, conversation_id: int) -> dict | None:
    """Read a shared draft after the caller has checked conversation access."""
    _require_conversation(conn, conversation_id)
    row = conn.execute(
        "SELECT conversation_id, text, revision, created_at, updated_at "
        "FROM conversation_drafts WHERE conversation_id = ?",
        (conversation_id,),
    ).fetchone()
    return dict(row) if row else None


def drafts_for_conversations(conn, conversation_ids) -> dict[int, dict]:
    """Load drafts for an already authorized set of conversations."""
    ids = list(dict.fromkeys(conversation_ids))
    drafts = {}
    for offset in range(0, len(ids), 500):
        chunk = ids[offset : offset + 500]
        placeholders = ",".join("?" for _ in chunk)
        for row in conn.execute(
            f"SELECT conversation_id, text, revision, created_at, updated_at "
            f"FROM conversation_drafts WHERE conversation_id IN ({placeholders})",
            chunk,
        ):
            drafts[int(row["conversation_id"])] = dict(row)
    return drafts


def _validate_payload(payload: dict, *, deleting: bool = False) -> None:
    if not isinstance(payload, dict):
        raise ValueError("A JSON object is required.")
    allowed = {"expected_revision"} if deleting else {"text", "expected_revision"}
    if set(payload) - allowed:
        raise ValueError("Unsupported draft fields: " + ", ".join(sorted(set(payload) - allowed)) + ".")
    if deleting and "expected_revision" not in payload:
        raise ValueError("expected_revision is required when discarding a shared draft.")
    if "expected_revision" in payload:
        revision = payload["expected_revision"]
        if not (revision is None and not deleting) and not (
            isinstance(revision, str) and revision.strip()
        ):
            raise ValueError("expected_revision must be a nonempty string" + ("." if deleting else " or null."))
    if not deleting:
        text = payload.get("text")
        if not isinstance(text, str) or not text.strip():
            raise ValueError("text must be a nonempty string.")
        if len(text) > MAX_DRAFT_TEXT_LENGTH:
            raise ValueError(f"text must be at most {MAX_DRAFT_TEXT_LENGTH} characters.")


def save_draft(conn, conversation_id: int, payload: dict) -> dict:
    """Save under a write transaction; the caller checks access and commits."""
    _validate_payload(payload)
    if not conn.in_transaction:
        conn.execute("BEGIN IMMEDIATE")
    current = get_draft(conn, conversation_id)
    if "expected_revision" in payload and payload["expected_revision"] != (
        current["revision"] if current else None
    ):
        raise DraftConflictError(current)
    timestamp = now_est()
    draft = {
        "conversation_id": conversation_id,
        "text": payload["text"],
        "revision": secrets.token_urlsafe(24),
        "created_at": current["created_at"] if current else timestamp,
        "updated_at": timestamp,
    }
    conn.execute(
        """
        INSERT INTO conversation_drafts(conversation_id, text, revision, created_at, updated_at)
        VALUES (:conversation_id, :text, :revision, :created_at, :updated_at)
        ON CONFLICT(conversation_id) DO UPDATE SET
          text = excluded.text, revision = excluded.revision, updated_at = excluded.updated_at
        """,
        draft,
    )
    return draft


def delete_draft(conn, conversation_id: int, payload: dict) -> None:
    """Discard the observed draft without deleting a concurrent replacement."""
    _validate_payload(payload, deleting=True)
    if not conn.in_transaction:
        conn.execute("BEGIN IMMEDIATE")
    current = get_draft(conn, conversation_id)
    if current is None:
        return
    if payload["expected_revision"] != current["revision"]:
        raise DraftConflictError(current)
    conn.execute("DELETE FROM conversation_drafts WHERE conversation_id = ?", (conversation_id,))


def draft_refresh_token(conn, assigned_phone: str | None = None) -> str:
    """Include every visible draft revision, including changes within one second."""
    where = ""
    params = []
    if assigned_phone:
        where = """
        WHERE EXISTS (
          SELECT 1 FROM conversation_participants cp
          WHERE cp.conversation_id = d.conversation_id
            AND cp.role = 'self' AND cp.phone_number = ?
        )
        """
        params.append(assigned_phone)
    digest = hashlib.sha256()
    for row in conn.execute(
        f"SELECT d.conversation_id, d.revision FROM conversation_drafts d {where} ORDER BY d.conversation_id",
        params,
    ):
        digest.update(f"{row['conversation_id']}:{row['revision']}\n".encode())
    return digest.hexdigest()
