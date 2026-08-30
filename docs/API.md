# Switchboard API reference

Switchboard exposes two token-authenticated APIs with deliberately separate scopes:

- The **messaging API** can submit SMS/MMS through configured sending identities and read delivery state.
- The **action-triage assistant API** can read bounded unread context and maintain isolated review state, but cannot message contacts or modify the normal inbox.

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

The assistant API is a separate, read-mostly surface for tools that turn unread threads into action choices. Configure a unique token and restart Switchboard:

```env
SWITCHBOARD_ASSISTANT_API_TOKEN=replace-with-a-different-long-random-token
```

Generate it with `python -m secrets token_urlsafe 32`. It must differ from `TEXTING_API_TOKEN`; Switchboard disables both programmatic scopes if the configured values match.

The assistant token is accepted only under `/api/assistant/v1/`. It cannot send or schedule messages, change contacts, mark conversations read, hide conversations, access attachment paths, or read raw provider payloads.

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

Each summary includes the latest unread message, unread count, contact and identity phone numbers, media/voicemail flags, queued-message presence, and the latest assistant review.

### Fetch bounded conversation context

Fetch recent context only when a conversation needs deeper analysis:

```bash
curl 'https://switchboard.example/api/assistant/v1/conversations/142/context?message_limit=20' \
  -H "Authorization: Bearer $SWITCHBOARD_ASSISTANT_API_TOKEN"
```

Context includes bounded message and attachment metadata, participant contact details, and queued outgoing messages. It does not expose attachment paths, provider payloads, or contact-provider raw data.

`message_limit` defaults to `20` and is capped at `100`.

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

## Related documentation

- [Project overview and quick start](../README.md)
- [Installation and provider configuration](../INSTALL.md)
- [Environment variable reference](../.env.example)
