# Notification delivery

Switchboard publishes incoming SMS/MMS, fax, and voicemail notifications through
the shared `_notify_incoming_message` function in `texting_app/telnyx.py`. Twilio
and voice handling also use this publisher. Android offers periodic checks and
direct push through ntfy. The web app does not register a Web Push subscription
or service worker.

## Diagnose missing ntfy notifications

1. Confirm that a **new incoming message appears in Switchboard**. If it does not,
   investigate the SMS provider's webhook delivery and signature verification first.
2. On the running instance, check **Settings → Notifications**. Both “Send notifications
   to the ntfy app” and a nonempty topic endpoint are required. Saved database settings
   override environment defaults, including a saved disabled flag or empty endpoint.
   Changing `.env` alone will not override those saved values.
3. Confirm the phone subscribes to the same server and topic. An enabled setting
   only means publishing is configured; it does not establish that delivery works.
4. Inspect the running service's logs. For the standard Compose deployment:

   ```bash
   docker compose logs --since 24h switchboard | rg -i 'ntfy|webhook|signature'
   ```

   Older versions print full topic URLs in failures. Treat those URLs and any
   authentication query parameters as secrets when sharing logs.
5. Interpret publisher failures:

   | Failure | Check |
   | --- | --- |
   | HTTP 401 or 403 | Topic publishing permissions and authentication |
   | HTTP 404 | Server URL, topic path, and reverse proxy routing |
   | HTTP 429 | ntfy publishing quota or rate limit |
   | HTTP 5xx | ntfy server and reverse proxy health |
   | `URLError (gaierror)` | DNS resolution from the Switchboard process/container |
   | `URLError (SSLCertVerificationError)` | TLS certificate and trust chain |
   | `TimeoutError` or connection errors | Network reachability and server response time |
   | `ValueError` or `InvalidURL` | Malformed endpoint |
   | `UnicodeEncodeError` on older versions | Unicode sender name in the HTTP title header |

The legacy ntfy-app publisher has no dedicated access-token setting or
Authorization header. Direct push has separate publish and subscribe tokens.
An endpoint query can carry ntfy's documented `auth` parameter, but a newly
protected topic needs valid publishing credentials. See the
[ntfy authentication documentation](https://docs.ntfy.sh/publish/#authentication).

An explicitly authorized synthetic publish from the running Switchboard instance,
followed by checking both ntfy's topic history and the receiving phone, is needed
to verify live delivery. A local test receiver verifies request construction and
application routing; it cannot prove that the deployed server or phone works.

## Legacy ntfy-app delivery limits

- Publishing makes one synchronous request with a five-second timeout. There is no
  persistent notification queue, retry schedule, delivery history, or health UI.
- Incoming messages are committed before publishing. A publish failure does not
  discard the SMS, but duplicate SMS webhooks skip publishing, so provider retries
  do not recover a lost notification. A process exit between commit and publish
  also loses the notification.
- An HTTP response is not a phone delivery receipt. The publisher currently does
  not record an ntfy message ID or validate the response body.
- Browser receive sounds in “Auto” mode are disabled when ntfy is configured,
  even if publishing is failing.
- Android periodic checks use a minimum interval of 15 minutes. Direct push uses
  the separate foreground connection described below.

Unicode sender names are encoded as ASCII RFC 2047 title headers, as supported by
[ntfy](https://docs.ntfy.sh/publish/#message-title). This avoids Python's Latin-1
HTTP header limitation. Request construction errors are caught, and failure logs
omit topic URLs and exception text that might contain credentials.

The regression suite in `tests/test_ntfy_notifications.py` exercises a loopback
HTTP receiver with a temporary database: Unicode titles, SMS and attachment bodies,
settings gates, inbound Telnyx/Twilio/fax publishing, commit order, duplicates,
outbound suppression, HTTP errors, timeouts, and malformed endpoints.

```bash
python3 -m unittest discover -s tests -p 'test_ntfy_notifications.py'
```

## Direct push in the Android app

Direct push is available in Android 0.9.0 and newer. It uses a dedicated topic on
an existing ntfy server, with no ntfy Android app, UnifiedPush distributor, or
Firebase dependency. The ntfy-app publishing option remains independent.

```text
Incoming message → committed Switchboard database
                 → ntfy wakeup topic → Android foreground connection
                                      → authenticated Switchboard API
                                      → native notification opening the conversation
```

The topic carries only `{"type":"switchboard.sync"}`. Message text, sender names,
phone numbers, and conversation IDs come from the authenticated Switchboard API,
which applies the current user's access and unread filters. All phones may listen
to the same wakeup topic. Use a different topic from legacy ntfy-app previews;
the settings validator rejects sharing the same topic URL.

### Setup

In **Settings → Notifications**, enable **Phone app native notifications**, choose
**Direct push through ntfy** under **Phone app delivery**, and set **Direct push
topic URL** to an HTTP(S) topic URL such as
`https://ntfy.example.com/switchboard-wakeup`. Prefer HTTPS; cleartext requires an
Android build that permits it. Do not include `/json`, credentials, query
parameters, or fragments in this setting.

For protected ntfy topics, set a **Direct push publish token** with write access
and a separate **Direct push subscribe token** with read-only access to this topic.
The publish token stays on the server. Signed-in Android clients receive the
subscribe token; do not use an ntfy administrator token for it. Leave both blank
if ntfy allows the required access without tokens. Publishing and subscription
requests do not follow redirects, so configure the final topic URL.

Disable **Send notifications to the ntfy app** to replace those notifications,
or leave it enabled to receive both. These options do not change the server's
ntfy installation. Environment equivalents are in
[INSTALL.md](../INSTALL.md#11-configure-notifications). Saved settings override
environment values, so check the running instance's Settings screen.

After installing the updated APK, open Switchboard and sign in. Cookie-based
login, including 2FA, is supported; saved HTTP Basic credentials can also satisfy
a reverse proxy. The app starts the connection while visible after retrieving
the server configuration and obtaining notification permission. An ongoing
**Switchboard direct push** notification shows connection status and offers
**Pause**. Tapping it, or using **Settings → Phone notification controls**, opens
resume and Android battery/notification controls. Pause applies to this phone's
native alerts; it does not change the server or the separate ntfy app.

Allow Switchboard unrestricted battery use for prompt delivery while idle. If
ntfy is reachable only through Tailscale, both the phone and Switchboard server
must retain that network access. Android force-stop prevents background work
until the app is opened again. A killed service requests an Android restart;
boot and app-update receivers also restart a previously configured connection.
Actual restart/delivery timing remains subject to Android and vendor policies.

### Reconnect and missed-message behavior

The app consumes ntfy's newline-delimited JSON stream. An `open` event triggers
catch-up **after** subscribing, closing the connection/catch-up race. Message
events trigger another authenticated fetch; their message content is ignored.
Reconnects use exponential backoff capped at 60 seconds, with jitter.

A separate task checks Switchboard every 60 seconds while the foreground service
is running. This recovers unread messages even when publishing failed or ntfy's
cache expired, provided the phone can reach Switchboard. The existing periodic
Android job remains a fallback if the foreground service is absent.

New clients use an insertion-ID cursor and drain result pages, avoiding skips
caused by out-of-order provider timestamps or more than one page of messages.
The API's existing unread and access rules still apply. Notification cursors are
scoped to the server and login session. First use of a session establishes a
baseline without replaying old history. Switching accounts or servers discards
stale responses and removes notifications from the previous session. Notification
intents also reject a mismatched session.

The cursor advances after notifications are posted. Denied notification
permission does not consume new alerts. Stable notification IDs prevent duplicate
visible entries on retries. Already-read or archived messages are filtered out.
A voicemail transcript update to an existing message does not create a new
insertion-ID notification; opening the conversation fetches its latest content.

Disabling native notifications or selecting periodic delivery removes the direct
configuration on the next successful sync and stops the service. Authentication
failure also stops direct push until the user signs in again. Read credentials
and cursor preferences are excluded from Android backups and device transfers.

### Validation

Python tests cover actual local HTTP publishing, independent legacy/direct
switches, credential separation, redirect rejection, settings validation, API
authentication, limited-user access, and cursor pagination. Android JVM tests
cover stream framing, truncated/oversized events, and bounded reconnect delays.
Build and lint the APK with:

```bash
gradle -p mobile/android :app:assembleDebug :app:testDebugUnitTest :app:lintDebug
```

Before relying on screen-off delivery, test on a phone: foreground and background
messages, network/Tailscale interruption and reconnect, battery-idle behavior,
reboot, permission denial/restoration, pause/resume, logout, and account/server
switching. Automated host tests do not establish real-device background delivery.

#### Device validation — September 12, 2026

Android 0.9.0 was installed over 0.8.0 on a Samsung Galaxy Tab A7 Lite (SM-T220),
running Android 14. The update retained the existing server, login, and notification
permission. No Switchboard crashes were recorded during testing.

A temporary instrumentation harness exercised the installed app against the updated
Python backend with an isolated database over USB HTTPS and a dedicated topic on
the user's existing ntfy instance. The backend published real wakeups, and the tablet
fetched the synthetic messages through the authenticated mobile API.

| Check | Result |
| --- | --- |
| Authenticated baseline and direct stream connection | Passed |
| Foreground notification | 259 ms |
| Background notification | 268 ms |
| Notification conversation intent | Passed |
| Pause action and resume catch-up | Passed |
| Notification sent while screen was off | 464 ms |
| Recovery with ntfy wakeup deliberately omitted | 55 seconds |
| Foreground service after background delivery | Active |

The tablet was connected to USB power; this does not verify extended Doze,
unplugged battery behavior, network loss, or reboot recovery. Samsung may wake the
display when an alert arrives. The harness and test notifications were removed,
and original app preferences and display timeout were restored. Direct push remained
inactive for the tablet's normal server; these checks did not deploy or enable
direct push on that server.

#### Subsequent live-server check — September 12, 2026

The live server's public JavaScript exactly matched the updated workspace, and its
mobile API supplied the new insertion-ID cursor. On a Pixel 6 Pro running 0.9.0,
the server settings showed native alerts enabled, a saved dedicated wakeup topic,
and **Periodic checks** selected. Selecting **Direct push through ntfy** started
the foreground service and established the live ntfy connection. Existing ntfy-app
publishing remained enabled.

A user-sent SMS produced a native notification while Switchboard was in the
background, about 28 seconds after the message timestamp. Neither configured ntfy
topic had a cached publication for that test. An isolated generic publish to the
same ntfy server returned HTTP 200 and appeared in its topic history, confirming
that publishing and caching worked from the development machine. The observed
phone delivery is consistent with the 60-second recovery check; it does not verify
publishing from the deployed Switchboard process.

The subsequent `texting-app.service` journal identified
`ntfy notification failed: URLError (gaierror)` at the test webhook, followed by
successful mobile API requests approximately 25 seconds later. This confirms a
name-resolution failure in the legacy publisher's network path. Both configured
topics use the same ntfy hostname, making server-side Tailscale DNS the next check;
the excerpt did not include a separate direct-publisher error. Check resolution
and the ntfy health endpoint on the deployment host, then the service's network
environment if the host checks succeed. The 30-second `Request timed out` entries
come from the HTTP request handler and are separate from the publisher error.

#### Limited-user tablet check — September 12, 2026

After the server connectivity issue was resolved, the Galaxy Tab A7 Lite received
fresh Switchboard alerts with matching live ntfy wakeups. A measured native alert
was posted 1.528 seconds after its message timestamp, and alerts were visible in
the notification shade. Direct push was connected, notification permission was
granted, channel importance was High, and Do Not Disturb was off. The tablet was
initially muted; a later check showed notification audio unmuted at volume 10/15.

The authenticated limited-user API regression now explicitly verifies delivery
for the user's assigned number, exclusion of another number's messages, and
independence from the administrator's read state. It also verifies access to the
direct subscription configuration without exposing the publish token. All 12
limited-user tests passed. No additional runtime permission for limited accounts
was needed.

References: [ntfy subscription API](https://docs.ntfy.sh/subscribe/api/),
[Android remote messaging foreground services](https://developer.android.com/develop/background-work/services/fgs/service-types#remote-messaging),
and [Android Doze and App Standby](https://developer.android.com/training/monitoring-device-state/doze-standby).
