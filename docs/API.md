# Switchboard API reference

Switchboard exposes two token-authenticated APIs with deliberately separate scopes:

- The **messaging API** can submit SMS/MMS through configured sending identities, read delivery state, and manage shared text drafts.
- The **action-triage assistant API** can read unread threads or page through full conversation history on request, maintain isolated review state, and manage shared text drafts, but cannot send or schedule messages or change inbox read/hidden state.

These bearer tokens are separate from browser sign-in and from each other.

## Programmatic messaging API

Set a dedicated token and restart Switchboard. Keep this token secret: it can send messages using your configured provider accounts.

```env
TEXTING_API_TOKEN=replace-with-a-long-random-token
```

Generate one with:

```bash
python -m secrets token_urlsafe 32
```

Send an SMS or MMS:

```bash
curl -X POST https://switchboard.example/api/v1/messages \
  -H "Authorization: Bearer $TEXTING_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "from_number": "+15551230001",
    "to_numbers": ["+15551230002"],
    "text": "Sent by another program",
    "media_urls": []
  }'
```

A successful provider submission returns HTTP `201`, the Switchboard message, and a `status_url`. The message is stored in the normal conversation database and appears in the web interface.

Poll the returned URL to observe status callbacks such as `queued`, `sent`, `delivered`, or `delivery_failed`:

```bash
curl https://switchboard.example/api/v1/messages/123 \
  -H "Authorization: Bearer $TEXTING_API_TOKEN"
```

The response includes:

- `accepted`: the provider did not reject the submission.
- `delivered`: a delivery callback has confirmed delivery.
- Provider identifiers and status details.
- Creation, update, and delivery timestamps where available.

Provider callback URLs must remain configured for delivery state to progress after submission.

The messaging bearer token is accepted only under `/api/v1/`. It does not grant access to Switchboard settings or other browser APIs.

## Action-triage assistant API

The assistant API is a separate, read-mostly surface for tools that turn unread threads into action choices, browse message history, or prepare shared replies for review. Configure a unique token and restart Switchboard:

```env
SWITCHBOARD_ASSISTANT_API_TOKEN=replace-with-a-different-long-random-token
```

Generate it with `python -m secrets token_urlsafe 32`. It must differ from `TEXTING_API_TOKEN`; Switchboard disables both programmatic scopes if the configured values match.

The assistant token is accepted only under `/api/assistant/v1/`. It can save or discard shared drafts, but cannot send or schedule messages, change contacts, mark conversations read, hide conversations, access attachment paths, or read raw provider payloads.

### List unread conversations

Request compact triage summaries:

```bash
curl 'https://switchboard.example/api/assistant/v1/unread-conversations?limit=50&only_new_since_last_review=true' \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

Optional query parameters are:

- `personal_number`
- `include_hidden` (default `false`)
- `only_new_since_last_review` (default `true`)
- `limit` (default `50`, maximum `200`)
- `before` and `before_id` (paired pagination values from the previous response)

Each summary includes the latest unread message, unread count, contact and identity phone numbers, media/voicemail flags, queued-message presence, and the latest assistant review.

### Choose unread threads or all conversations

Use the general conversation endpoint to choose a scope per request:

```bash
curl 'https://switchboard.example/api/assistant/v1/conversations?scope=all&limit=50' \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

`scope=unread` is the default and behaves like `/unread-conversations`. `scope=all` includes read, reviewed, and outbound-only conversations with stored messages. Hidden conversations remain opt-in with `include_hidden=true`. The existing unread endpoint always lists unread conversations.

Both endpoints accept the filters listed above. `only_new_since_last_review` defaults to `true` for unread scope and `false` for all scope; an explicit value overrides that default. Setting it to `false` on the unread endpoint includes reviewed unread threads, but does not include read threads. `personal_number` filters conversations by a participating sender identity; it does not restrict messages within a matching conversation.

Summaries add `is_unread`, `latest_message_id`, `latest_message_canonical_message_id`, `latest_message_text`, and `latest_message_direction`. These describe the newest unread event for unread scope, or the newest event in either direction for all scope. `latest_unread_*` fields remain available and are null when no unread message exists. Media and voicemail flags cover unread messages in unread scope and the entire conversation in all scope.

Results are ordered newest first by the selected event's timestamp and ID. When `has_more` is true, pass the returned `next_before` and `next_before_id` as `before` and `before_id` on the next request, keeping the same scope and filters. URL-encode query values, including timestamp offsets. Both cursor fields are null on the last page. Cursors are chronological boundaries, not snapshots; newly active conversations appear at the start of a fresh listing.

### Fetch conversation context and older history

Fetch recent context only when a conversation needs deeper analysis:

```bash
curl 'https://switchboard.example/api/assistant/v1/conversations/142/context?message_limit=20' \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

Context includes bounded message and attachment metadata, participant contact details, and queued outgoing messages. It does not expose attachment paths, provider payloads, or contact-provider raw data.

Context is available for read and unread conversations and includes both incoming and outgoing messages. The first request returns the newest page, with messages ordered oldest first within that page. To read older pages, pass `next_before` and `next_before_id` from the response as `before` and `before_id`:

```bash
curl --get 'https://switchboard.example/api/assistant/v1/conversations/142/context' \
  --data-urlencode 'message_limit=100' \
  --data-urlencode 'before=2026-08-03T09:00:00-04:00' \
  --data-urlencode 'before_id=837' \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

Continue while `has_more` is true to retrieve the complete stored history. Each page includes the current participant and queued-message metadata. Reading summaries or history never changes read, hidden, or assistant-review state.

Recognized edits appear as one message with the current `text`, the original `id` and `occurred_at`, `edited_at`, and an `edit_history` of prior `{text, occurred_at}` versions. Its `read_through_message_id` identifies the latest revision event. Unread summaries keep that event in `latest_unread_message_id` for review tracking and expose the original message as `latest_unread_canonical_message_id`. Use the event ID as `through_message_id` when recording a review so a later edit can reopen it.

`message_limit` defaults to `20` and is capped at `100` per page. Pagination uses canonical message timestamps and IDs, so edit notices do not appear as duplicate messages. `before` must be an ISO 8601 timestamp with a timezone offset, and `before_id` must be a positive integer; provide both together.

### Bridge integration

This repository defines the assistant HTTP API in `texting_app/assistant_api.py` and its routes in `texting_app/server.py`. The separately hosted Switchboard Bridge must expose a conversation-list tool that forwards `scope` and optional review filters to `/api/assistant/v1/conversations`, and forward `before`/`before_id` for list and context requests. Updating this server alone does not add parameters to an already installed bridge's tool schema.

To support drafting, the bridge must also expose tools for reading, saving, and discarding the shared conversation draft using the endpoints below. These tools need only the assistant token, not the messaging token.

### Shared text drafts

Each existing conversation can hold one shared text draft. Drafts are stored in SQLite and survive restarts. Every signed-in account that can access the conversation can see and use the same draft, including limited accounts assigned to different numbers participating in that thread. Drafts are intentionally shared at the conversation level; they do not inherit individual message or sender-number filtering.

Save a draft using the assistant token:

```bash
curl -X POST https://switchboard.example/api/assistant/v1/conversations/142/draft \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text":"Would Tuesday at 3 work for you?"}'
```

The response is HTTP `200` with:

```json
{
  "draft": {
    "conversation_id": 142,
    "text": "Would Tuesday at 3 work for you?",
    "revision": "opaque-revision-token",
    "created_at": "2026-10-16T10:00:00-04:00",
    "updated_at": "2026-10-16T10:00:00-04:00"
  }
}
```

`text` must be a nonblank string of at most 10,000 characters. Drafts contain text only; sender numbers, recipients, attachments, and scheduling fields are not accepted. Saving a draft never submits a message to a provider, queues a send, or changes read/hidden state.

Read the current draft with `GET /api/assistant/v1/conversations/142/draft`. The response is `{"draft":null}` when none exists. Conversation context also includes `conversation.shared_draft`. Missing conversations return `404`.

A save without `expected_revision` replaces the current draft. To avoid replacing someone else's newer work, pass the revision from your last read:

```json
{"text":"Would Wednesday at 3 work for you?","expected_revision":"opaque-revision-token"}
```

Pass `"expected_revision":null` to create a draft only if none exists. Each successful save returns a new revision. A revision mismatch returns HTTP `409` and the current `draft`; fetch or inspect it before deciding whether to retry.

Discard the draft using its current revision:

```bash
curl -X POST https://switchboard.example/api/assistant/v1/conversations/142/draft/delete \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"expected_revision":"opaque-revision-token"}'
```

Discard requires a nonempty `expected_revision`. It returns `{"draft":null}` on success, including when the draft is already absent, or `409` if a newer revision exists. Unknown request fields and invalid values return `400`.

The same routes are available under `/api/v1/conversations/{id}/draft` using `TEXTING_API_TOKEN`, and under `/api/conversations/{id}/draft` using browser authentication. Each namespace retains its existing authentication rules. Browser reads and writes require access to the conversation; inaccessible conversations return `404`.

In the web interface, the shared draft appears above the composer and as a conversation preview when no local draft takes priority. **Use draft** copies it into an empty composer for editing and sending through the normal controls. Existing composer text and attachments are preserved. Copying or sending does not remove the shared draft: use **Discard** to remove it for everyone. Changes appear through the normal refresh polling. Browser typing continues to use local drafts and does not automatically update the shared draft.

The **Drafts** icon beside Inbox, Unread, and Hidden lists local composer drafts and shared drafts, including those in hidden threads. Local drafts belong to the current browser session and can include attachments or recipients without an existing thread. Sent or scheduled messages alone do not qualify. The browser list endpoint supports `drafts=1` with optional comma-separated `local_draft_ids`; it applies conversation access checks and draft filtering before pagination. Search in this category also matches shared draft text.

### Record review state

Record review state through the message that triggered the action item:

```bash
curl -X POST https://switchboard.example/api/assistant/v1/action-reviews \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "conversation_id": 142,
    "through_message_id": 837,
    "state": "deferred",
    "defer_until": "2026-08-03T09:00:00-04:00",
    "analysis_version": "triage-v1"
  }'
```

Valid states are `presented`, `dismissed`, `deferred`, and `resolved`. `defer_until` is required for `deferred` and must include a timezone offset.

The review is upserted by conversation and triggering message. A later inbound message reopens the conversation automatically, while a deferred item becomes eligible again after its deferral expires. Review writes never alter the ordinary Switchboard unread or hidden state.

### List unresolved reviews

List the latest unresolved (`presented` or `deferred`) review per conversation:

```bash
curl https://switchboard.example/api/assistant/v1/action-reviews/unresolved \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

Each result identifies whether a newer inbound message arrived and whether a deferral expired. This endpoint accepts an optional `limit` capped at `200`.

## Limited-user reading preferences

`GET /api/preferences` returns the signed-in limited user's `theme_family`,
`theme_mode`, and boolean `mark_read_on_open`. The read preference defaults to
`true` for both new and existing limited accounts, independently of the global
administrator setting. `GET /api/bootstrap` includes the effective value in
`mark_read_on_open` and in the limited user's `preferences`.

`POST /api/preferences` saves these fields for the signed-in user. Omit
`mark_read_on_open` to preserve its current value when changing appearance; when
provided, it must be a JSON boolean.

After rendering a thread, automatic read marking uses
`POST /api/conversations/{id}/dealt` with `dealt: true` and
`read_through_message_id` set to the rendered inbound message's
`read_through_message_id` with the latest `last_activity_at` (breaking ties by
that event ID). For unedited messages this is the original message ID. The
server updates only that user's read status. If a newer accessible inbound
message has arrived, it returns `read_applied: false` and leaves it unread.

## Android notifications

`GET /api/mobile/notifications` uses the signed-in Switchboard session cookie,
including limited-user access checks. Programmatic `/api/v1` Bearer tokens do not
authenticate this companion-app endpoint. Deployments with authentication disabled
retain their existing local access behavior.

New Android clients first request `?after_id=latest&limit=50` to establish a
baseline without replaying history. They then send `after_id=<latest_id>` to fetch
newly inserted, unread incoming messages. `after_id=0` includes the first message
after an empty inbox baseline. The older `since=<timestamp>|<message_id>` cursor
remains supported when `after_id` is absent. Limits are clamped to 1–50.

The response includes `enabled`, `poll_interval_minutes`, `server_time`,
`account_scope`, `latest_id`, `latest_key`, `has_more`, and `notifications`.
Each notification contains its message/conversation IDs, sender display name,
text, attachment count, and timestamp. Continue fetching with the returned cursor
while `has_more` is true; persist it after displaying the page's notifications.
Read and archived messages are excluded, and limited users only receive messages
addressed to their assigned number.

When direct delivery is configured, `direct` contains the ntfy subscription
`endpoint` (ending in `/json`) and optional `authorization` header. Otherwise it is
an empty object. The publishing token is never included. Subscription credentials
are sensitive and should not be logged. The stream carries content-free wakeup
signals; clients fetch message content from this authenticated endpoint.

See [notification delivery](notifications.md) for setup and lifecycle behavior.

## Related documentation

- [Project overview and quick start](../README.md)
- [Installation and provider configuration](../INSTALL.md)
- [Environment variable reference](../.env.example)
