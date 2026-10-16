# Switchboard — self-hosted SMS, MMS, group texting, and voicemail

Switchboard is an open-source, self-hosted SMS/MMS inbox for Telnyx and Twilio. It turns the phone numbers you control into one clean, responsive workspace for direct and group texting, scheduled messages, automatic incoming-line routing, call forwarding, and voicemail.

Conversations, contacts, schedules, sender identities, and settings live in SQLite on your server. Received media, fax documents, and voicemail recordings stay in local storage.

Bring your own Telnyx and/or Twilio numbers and credentials; Switchboard is software, not a hosted phone carrier or messaging service.

[Quick start](#quick-start) · [Feature tour](#feature-tour) · [Installation guide](INSTALL.md) · [API reference](docs/API.md) · [Android companion](#android-companion)

![Switchboard self-hosted SMS and MMS inbox with a group conversation and multiple sender numbers](docs/screenshots/switchboard-sms-inbox-desktop.png)

*One searchable inbox for conversations, sending identities, scheduled messages, media, and voicemail.*

## Why Switchboard?

Provider dashboards are built around APIs. Switchboard adds the everyday texting interface: an organized inbox, readable threads, contact names, scheduled sends, and the correct **From** number already selected when a reply arrives.

| Area | What Switchboard provides |
| --- | --- |
| Messaging | Direct and group SMS/MMS, media attachments, reactions, edit history, delivery states, provider errors, and manual retry. |
| Inbox | Search across contacts, numbers, message text, and queued sends; unread, hidden, and bulk actions. |
| Scheduling | Future SMS/MMS, inline queue state, send-now and cancel controls, failure recovery, and restart-safe workers. |
| Numbers | Multiple Telnyx or Twilio identities with labels, colors, provider routing, default sender, and per-number rules. |
| Calls | Phone or SIP forwarding, ring timeouts, voicemail fallback, custom greetings, recordings, and transcripts. |
| Contacts | Fastmail CardDAV/JMAP, Google Contacts, and local names for known or previously unknown numbers. |
| Access | Responsive PWA, optional Android companion, administrator and number-limited accounts, 2FA, and scoped APIs. |
| Data | SQLite storage, private received media, randomized provider-facing uploads, statistics, and consistent DB downloads. |

Switchboard also supports Telnyx fax, vacation auto-replies, ntfy and Android notifications, configurable sounds and hotkeys, multiple themes, and English, Spanish, or French interfaces.

## Feature tour

### Group texting without rewriting history

Create direct and group conversations from the same composer. Name a group, rename participants, and give each person a color so a busy thread stays readable.

Incoming `Edited to “…”` notices update the original message when they clearly match a message from the same sender and recipients within 15 minutes. Click **Edited** to open the edit history dialog, with timestamps and highlighted additions and removals for each revision. Existing notices are processed on startup, and ambiguous notices remain separate messages.

Open **Members** to add or remove recipients. A membership change creates a linked conversation for the new audience instead of mutating the existing thread, so the original messages remain intact.

![Switchboard group text member editor showing named and color-coded recipients, remove controls, and a new member](docs/screenshots/switchboard-group-text-members.png)

*Swap members, then start a linked group while preserving the original conversation.*

### Schedule SMS and MMS

Write a message when it is convenient and queue it for a future date and time. Scheduled sends can contain text, uploaded files, or media URLs.

Queued messages stay visible in the thread and influence inbox ordering. They can be sent immediately or canceled before the worker begins; failed sends remain visible with their provider error and a retry action. Interrupted work is safely returned to the queue after a server restart.

![Switchboard scheduled SMS displayed inline with its send time, Send Now button, and Cancel button](docs/screenshots/switchboard-scheduled-sms.png)

*A future message remains visible and actionable until it is sent.*

### Manage multiple sending numbers

Use personal, work, regional, or purpose-specific phone numbers from one sidebar. Each identity has its own label, color, active state, Telnyx or Twilio route, vacation reply, forwarding destination, and voicemail behavior.

Numbers added in the interface coexist with numbers seeded from environment configuration. That keeps deployment defaults in `.env` while making routine number management available inside Switchboard.

![Switchboard adding a Twilio sender identity alongside existing Studio and Support phone numbers](docs/screenshots/switchboard-multiple-sending-numbers.png)

*Add and organize Telnyx and Twilio sending identities without rebuilding the app.*

### Recognize the incoming line automatically

Switchboard normalizes the participants on an inbound webhook, separates your configured identities from remote numbers, and files the message into the matching direct or group thread. It then preselects the receiving identity as the **From** number for the reply.

In the example below, Jordan's message arrived on the **Events** line, so Events is selected automatically even though Studio is the default identity. Synced or locally saved contacts supply names; an unknown sender remains visible by normalized phone number until you name it.

![Incoming SMS from Jordan Lee with the matching Events sender identity automatically selected](docs/screenshots/switchboard-incoming-number-routing.png)

*Reply from the number that received the message, without manually sorting lines.*

### Keep voicemail with the conversation

Each sender number can forward calls to another phone number or SIP address. If forwarding is disabled or the call is not answered, Switchboard can play a text or uploaded audio greeting and record voicemail.

The recording and transcript appear as an inbound message in the caller's existing conversation, beside their texts and media. Transcripts can come from the phone provider or optional Rev.ai integration; the audio remains available when transcription is unavailable.

![Switchboard voicemail message with audio playback and transcript beside per-number call forwarding and voicemail settings](docs/screenshots/switchboard-voicemail-call-forwarding.png)

*Playback, transcript, forwarding, and voicemail rules stay connected to the same phone line.*

## Quick start

The fastest way to try Switchboard is Docker Compose:

```bash
cp .env.example .env
docker compose up -d --build
```

Open `http://127.0.0.1:8766`. On a new installation, leave the authentication username and password hash blank; the first browser visit opens the account and provider setup flow.

Docker stores SQLite, received media, voicemail recordings, and outbound upload staging in the `switchboard-data` volume. Set a different host port when needed:

```bash
SWITCHBOARD_PORT=8080 docker compose up -d --build
```

To run directly from source:

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
cp .env.example .env
python3 server.py --host 127.0.0.1 --port 8766
```

A production deployment needs HTTPS plus provider-reachable callback and upload routes. Follow [INSTALL.md](INSTALL.md) for reverse-proxy examples, Telnyx and Twilio configuration, media handling, backup guidance, and smoke tests.

## Configuration

Configure Switchboard through the first-run guide, the in-app Settings interface, environment variables, or a mixture of all three.

Values saved in Settings live in SQLite and override matching environment defaults. Switchboard never rewrites `.env`, so deployment credentials can remain externally managed. Secret values are not returned to the browser after they are saved.

A minimal environment-managed number setup looks like this:

```env
TEXTING_PERSONAL_NUMBERS=+15551230001,+15551230002
TEXTING_IDENTITY_LABELS={"+15551230001":"Personal","+15551230002":"Work"}
TEXTING_MESSAGING_PROVIDER=telnyx
TEXTING_PROVIDER_BY_NUMBER={"+15551230001":"telnyx","+15551230002":"twilio"}
```

Add credentials only for the providers you use. You can also add a number from **Numbers → Add number** without editing `.env` or restarting the server.

Copyable references are available for:

- [Core server and authentication](docs/env/core.env.example)
- [Telnyx](docs/env/telnyx.env.example)
- [Twilio](docs/env/twilio.env.example)
- [Fastmail and Google contact sync](docs/env/contacts.env.example)
- [Rev.ai voicemail transcription](docs/env/revai.env.example)
- [All environment variables](.env.example)

Provider-specific Group MMS behavior and callback setup are covered in the [installation guide](INSTALL.md).

## Providers and integrations

Switchboard can use Telnyx, Twilio, or both. Provider selection is resolved from the sending number, so one identity can use Telnyx while another uses Twilio.

The main messaging and voice routes are:

```text
/api/telnyx/webhook
/api/twilio/webhook
/api/telnyx/voice
/api/twilio/voice
```

Production callbacks require the provider's signing credential unless the explicit local-testing compatibility option is enabled. Delivery status, recording, transcription, fax, and Rev.ai routes are documented in [INSTALL.md](INSTALL.md).

Optional integrations include:

- **Fastmail CardDAV or JMAP** for contact import and supported CardDAV name writeback.
- **Google People API** for Google Contacts synchronization.
- **Rev.ai** for asynchronous voicemail transcription.
- **ntfy** for incoming-message notifications.
- **Android companion** for a dedicated launcher, native file selection, and direct push through your own ntfy server or periodic notification checks.
- **Tailscale** for private operator access and an optional provider-reachable path.

## Data, access, and security

Switchboard stores conversations, messages, contacts, identities, schedules, settings, and media metadata in SQLite. Received MMS files, faxes, and voicemail recordings are downloaded to the configured private media directory.

Outbound MMS files and uploaded voicemail greetings must be reachable by Telnyx or Twilio. Switchboard stages them under randomized `/uploads/` URLs without browser authentication so the provider can fetch them; received media stays behind Switchboard authentication.

The application includes built-in sign-in, PBKDF2-SHA256 password hashing, signed sessions, optional authenticator-app 2FA and backup codes, provider webhook-signature validation, limited users restricted to one sender number, and separate bearer tokens for the messaging and assistant APIs.

Limited users automatically mark conversations read when opened by default, independently of the administrator's setting. Each user can change this under **Preferences → Reading**. Read status belongs to that user and only covers their assigned number; messages arriving after the displayed thread was fetched remain unread.

Keep TLS in front of a public deployment, protect `.env` and the data directory, and back up attachments alongside SQLite. Switchboard relies on Telnyx or Twilio to transport calls and messages; it does not add end-to-end encryption to carrier SMS or MMS.

## APIs

The versioned messaging API can send SMS/MMS through a configured identity and poll provider delivery state. A separate read-mostly assistant API can review unread threads or page through full message history on request, maintain isolated triage state, and prepare shared text drafts without sending authority.

Both APIs can save a persistent draft for an existing conversation. Every account that can view that thread sees the draft above the composer and can copy it into an empty composer or discard it for everyone. Drafting never sends or schedules a message. See [shared text drafts](docs/API.md#shared-text-drafts) for requests and revision checks.

The two APIs use different bearer tokens and deliberately separate their scopes from browser sign-in. See the [complete API reference](docs/API.md) for configuration, request examples, response behavior, and endpoint limits.

## Import historical texts

Switchboard can import a historical text-message HTML archive into the same normalized conversation database:

```bash
python3 -m texting_app.import_texts /path/to/texts.tar.gz
```

Set `TEXTING_PERSONAL_NUMBERS` first so the importer can distinguish incoming from outgoing messages. The importer extracts supported text and media metadata without keeping the source HTML pages in the database.

## Android companion

The project in [`mobile/android`](mobile/android) is a small WebView companion for a Switchboard server. Generic builds ask for the server URL on first launch and add native file picking, theme-aware system bars, server switching, and optional direct push or periodic notifications. Direct push connects to your ntfy server and displays alerts in Switchboard without the ntfy Android app; the existing ntfy-app notification option remains available. See [notification setup](INSTALL.md#11-configure-notifications).

The Android app does not include a hosted Switchboard service; it connects to a deployment you operate or trust. Build instructions are in [INSTALL.md](INSTALL.md), with release-preparation notes in [docs/fdroid.md](docs/fdroid.md).

## Documentation

- [Complete installation and deployment guide](INSTALL.md)
- [API reference](docs/API.md)
- [Environment configuration examples](docs/env/README.md)
- [Android and F-Droid preparation](docs/fdroid.md)
- [Tailscale example](tailscale/README.md)
- [Apache License 2.0](LICENSE)

## License and author

Switchboard is authored by [Alexander Peppe](https://www.alexanderpeppe.com/) and released under the [Apache License 2.0](LICENSE).
