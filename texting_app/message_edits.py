from __future__ import annotations

import json
import re
import sqlite3
from datetime import datetime
from difflib import SequenceMatcher

from .timeutil import now_est


# SMS edit notices do not identify the original message. Only associate a
# notice when a recent message from the same sender is an unambiguous match.
EDIT_WINDOW_SECONDS = 15 * 60
_EDIT_NOTICE = re.compile(r'Edited to (?:“([\s\S]*)”|"([\s\S]*)")', re.IGNORECASE)
_REACTION = re.compile(
    r'^(?:Liked|Loved|Laughed at|Emphasized|Questioned|Disliked|Reacted .+ to) [“"]',
    re.IGNORECASE,
)


def edited_text(text: str) -> str | None:
    match = _EDIT_NOTICE.fullmatch((text or "").strip())
    if not match:
        return None
    replacement = match[1] if match[1] is not None else match[2]
    return replacement if replacement.strip() else None


def _timestamp(value: str) -> datetime | None:
    try:
        parsed = datetime.fromisoformat(value)
        return parsed if parsed.tzinfo is not None else None
    except (TypeError, ValueError):
        return None


def _recipients(row) -> tuple[set[str], set[str]]:
    # Preserve recipient roles as well as membership: limited-user visibility
    # is based on To, so moving a number between To and CC can change access.
    return set(json.loads(row["to_numbers"])), set(json.loads(row["cc_numbers"]))


def _comparable(text: str) -> str:
    return " ".join(text.split()).casefold()


def _revisions(conn: sqlite3.Connection, message_id: int) -> list[sqlite3.Row]:
    return conn.execute(
        "SELECT id, text, occurred_at FROM messages WHERE edit_of_message_id = ? "
        "ORDER BY julianday(occurred_at), id",
        (message_id,),
    ).fetchall()


def _find_target(conn: sqlite3.Connection, notice, replacement: str) -> int | None:
    notice_time = _timestamp(notice["occurred_at"])
    if notice_time is None:
        return None
    candidates = conn.execute(
        """
        SELECT * FROM messages
        WHERE conversation_id = ? AND from_number = ? AND direction = 'inbound'
          AND edit_of_message_id IS NULL AND id != ?
          AND upper(message_type) IN ('SMS', 'MMS')
          AND julianday(occurred_at) BETWEEN julianday(?) - ? / 86400.0 AND julianday(?)
        """,
        (notice["conversation_id"], notice["from_number"], notice["id"],
         notice["occurred_at"], EDIT_WINDOW_SECONDS + 1, notice["occurred_at"]),
    ).fetchall()
    scored: list[tuple[float, int]] = []
    comparable = _comparable(replacement)
    for candidate in candidates:
        candidate_time = _timestamp(candidate["occurred_at"])
        if candidate_time is None or (candidate_time, candidate["id"]) >= (notice_time, notice["id"]):
            continue
        # SQLite Julian-day arithmetic can round across the exact boundary.
        # The query includes a small cushion; enforce the window precisely here.
        if (notice_time - candidate_time).total_seconds() > EDIT_WINDOW_SECONDS:
            continue
        if _recipients(candidate) != _recipients(notice):
            continue
        original = candidate["original_text"] if candidate["original_text"] is not None else candidate["text"]
        if not original.strip() or edited_text(original) is not None or _REACTION.match(original.strip()):
            continue
        variants = [original]
        for revision in _revisions(conn, candidate["id"]):
            revision_time = _timestamp(revision["occurred_at"])
            if revision_time and (revision_time, revision["id"]) < (notice_time, notice["id"]):
                value = edited_text(revision["text"])
                if value is not None:
                    variants.append(value)
        score = max(
            SequenceMatcher(None, _comparable(value), comparable, autojunk=False).ratio()
            for value in variants
        )
        if score >= 0.65:
            scored.append((score, candidate["id"]))
    scored.sort(reverse=True)
    if not scored or (len(scored) > 1 and scored[0][0] - scored[1][0] < 0.1):
        return None
    return scored[0][1]


def reconcile_message_edits(conn: sqlite3.Connection, conversation_id: int | None = None) -> int:
    """Fold confidently matched notices into originals, retaining every event.

    The caller commits the transaction. Run after attachment metadata is stored
    so a message carrying media is never mistaken for a text-only edit notice.
    Pending notices are retried, allowing an original or earlier edit to arrive
    after its replacement. Reprocessing already-linked notices is a no-op.
    """
    where = " AND m.conversation_id = ?" if conversation_id is not None else ""
    params = (conversation_id,) if conversation_id is not None else ()
    notices = conn.execute(
        f"""
        SELECT m.* FROM messages m
        WHERE m.edit_of_message_id IS NULL AND m.direction = 'inbound'
          AND upper(m.message_type) IN ('SMS', 'MMS')
          AND ltrim(m.text) LIKE 'Edited to %'
          AND NOT EXISTS (SELECT 1 FROM attachments a WHERE a.message_id = m.id)
          {where}
        ORDER BY julianday(m.occurred_at), m.id
        """,
        params,
    ).fetchall()
    applied = 0
    for notice in notices:
        replacement = edited_text(notice["text"])
        if replacement is None:
            continue
        target_id = _find_target(conn, notice, replacement)
        if target_id is None:
            continue
        timestamp = now_est()
        conn.execute(
            "UPDATE messages SET original_text = COALESCE(original_text, text) WHERE id = ?",
            (target_id,),
        )
        conn.execute(
            "UPDATE messages SET edit_of_message_id = ?, updated_at = ? WHERE id = ?",
            (target_id, timestamp, notice["id"]),
        )
        latest = _revisions(conn, target_id)[-1]
        conn.execute(
            "UPDATE messages SET text = ?, edited_at = ?, updated_at = ? WHERE id = ?",
            (edited_text(latest["text"]), latest["occurred_at"], timestamp, target_id),
        )
        conn.execute(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (timestamp, notice["conversation_id"]),
        )
        applied += 1
    return applied


def edit_history_for_messages(conn: sqlite3.Connection, message_ids: list[int]) -> dict[int, list[dict]]:
    histories: dict[int, list[dict]] = {message_id: [] for message_id in message_ids}
    # Keep batches below SQLite's variable limit, including large cached threads.
    for start in range(0, len(message_ids), 500):
        batch = message_ids[start:start + 500]
        placeholders = ",".join("?" for _ in batch)
        originals = conn.execute(
            f"SELECT id, original_text, occurred_at FROM messages "
            f"WHERE id IN ({placeholders}) AND original_text IS NOT NULL",
            batch,
        ).fetchall()
        for original in originals:
            histories[original["id"]].append(
                {"text": original["original_text"], "occurred_at": original["occurred_at"]}
            )
        revisions = conn.execute(
            f"SELECT edit_of_message_id, text, occurred_at FROM messages "
            f"WHERE edit_of_message_id IN ({placeholders}) ORDER BY julianday(occurred_at), id",
            batch,
        ).fetchall()
        for revision in revisions:
            histories[revision["edit_of_message_id"]].append(
                {"text": edited_text(revision["text"]), "occurred_at": revision["occurred_at"]}
            )
        for original in originals:
            # The latest revision is already the message body, not a prior version.
            histories[original["id"]].pop()
    return histories


def backfill_message_edits(conn: sqlite3.Connection) -> None:
    key = "message_edits_v1"
    if conn.execute("SELECT 1 FROM app_metadata WHERE key = ?", (key,)).fetchone():
        return
    reconcile_message_edits(conn)
    conn.execute(
        "INSERT INTO app_metadata(key, value, updated_at) VALUES (?, 'completed', ?)",
        (key, now_est()),
    )
