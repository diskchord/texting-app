package com.example.texting;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;

final class MobileNotificationClient {
    private static final String CHANNEL_ID = "incoming_texts";
    private static final String PREFS = "texting_notifications";
    private static final String KEY_POLL_INTERVAL_MILLIS = "poll_interval_millis";
    private static final long DEFAULT_POLL_INTERVAL_MILLIS = 15 * 60 * 1000L;
    private static final long MIN_POLL_INTERVAL_MILLIS = 15 * 60 * 1000L;

    private MobileNotificationClient() {
    }

    static void ensureNotificationChannel(Context context) {
        if (Build.VERSION.SDK_INT < 26) {
            return;
        }
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null || manager.getNotificationChannel(CHANNEL_ID) != null) {
            return;
        }
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Incoming texts",
            NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription("Notifications for incoming text messages");
        manager.createNotificationChannel(channel);
    }

    static synchronized void poll(Context context) {
        Context appContext = context.getApplicationContext();
        if (DirectNotificationService.isPaused(appContext)) return;
        NotificationSession session = NotificationSession.capture(appContext);
        if (session.server.isEmpty()) return;
        clearStaleNotifications(appContext);
        ensureNotificationChannel(appContext);
        SharedPreferences prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String prefix = session.key + ".";
        // Drain pages, including more than 20 messages received while disconnected.
        // A bound keeps a busy server from occupying a job indefinitely.
        for (int page = 0; page < 100; page++) {
            boolean initialized = prefs.getBoolean(prefix + "initialized", false);
            String since = prefs.getString(prefix + "last_key", "");
            String afterId = prefs.getString(prefix + "after_id", "");
            JSONObject payload = fetchNotifications(appContext, session, afterId, since);
            if (payload == null || !session.isCurrent(appContext)) return;
            DirectNotificationService.saveConfiguration(appContext, session, payload);
            boolean enabled = payload.optBoolean("enabled", false);
            long previousInterval = getPollIntervalMillis(appContext);
            long nextInterval = Math.max(payload.optInt("poll_interval_minutes", 15), 15) * 60L * 1000L;
            if (nextInterval != previousInterval) {
                prefs.edit().putLong(KEY_POLL_INTERVAL_MILLIS, nextInterval).apply();
                NotificationPollService.schedule(appContext);
            }
            JSONArray notifications = payload.optJSONArray("notifications");
            if (initialized && enabled) {
                if (!notificationsAllowed(appContext)) return; // Do not consume undelivered alerts.
                if (notifications != null) {
                    for (int index = 0; index < notifications.length(); index++) {
                        if (!session.isCurrent(appContext) || DirectNotificationService.isPaused(appContext)) return;
                        JSONObject item = notifications.optJSONObject(index);
                        if (item != null && !showNotification(appContext, session, item)) return;
                    }
                }
            }
            if (!session.isCurrent(appContext)) return;
            SharedPreferences.Editor editor = prefs.edit()
                .putBoolean(prefix + "initialized", true)
                .putString(prefix + "last_key", payload.optString("latest_key", ""));
            if (payload.has("latest_id")) {
                editor.putString(prefix + "after_id", String.valueOf(payload.optLong("latest_id", 0)));
            }
            // Commit after notifications are posted; stable notification IDs dedupe a crash/replay.
            if (!editor.commit()) return;
            if (!initialized || !enabled || !payload.optBoolean("has_more", false)) return;
        }
    }

    static long getPollIntervalMillis(Context context) {
        SharedPreferences prefs = context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return Math.max(
            prefs.getLong(KEY_POLL_INTERVAL_MILLIS, DEFAULT_POLL_INTERVAL_MILLIS),
            MIN_POLL_INTERVAL_MILLIS
        );
    }

    private static JSONObject fetchNotifications(Context context, NotificationSession session, String afterId, String since) {
        HttpURLConnection connection = null;
        try {
            connection = session.open(notificationsUrl(session, afterId, since));
            connection.setRequestProperty("User-Agent", "SwitchboardAndroid/0.1");
            int status = connection.getResponseCode();
            if ((status == 401 || status == 403) && session.isCurrent(context)) {
                DirectNotificationService.clearConfiguration(context);
            }
            if (status < 200 || status >= 300) {
                return null;
            }
            return new JSONObject(readAll(connection.getInputStream()));
        } catch (Exception ignored) {
            return null;
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    private static String notificationsUrl(NotificationSession session, String afterId, String since) {
        Uri base = Uri.parse(session.server);
        Uri.Builder builder = base.buildUpon()
            .encodedPath("/api/mobile/notifications")
            .clearQuery()
            .fragment(null)
            .appendQueryParameter("limit", "50")
            .appendQueryParameter("after_id", afterId.isEmpty() ? "latest" : afterId);
        if (since != null && !since.isEmpty()) {
            builder.appendQueryParameter("since", since);
        }
        return builder.build().toString();
    }

    private static String readAll(InputStream stream) throws Exception {
        StringBuilder builder = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                builder.append(line);
            }
        }
        return builder.toString();
    }

    static boolean notificationsAllowed(Context context) {
        if (Build.VERSION.SDK_INT >= 33
            && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null || !manager.areNotificationsEnabled()) return false;
        NotificationChannel channel = manager.getNotificationChannel(CHANNEL_ID);
        return channel == null || channel.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    static void clearStaleNotifications(Context context) {
        String current = NotificationSession.capture(context).key;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        for (StatusBarNotification notification : manager.getActiveNotifications()) {
            if (notification.getTag() != null && !current.equals(notification.getTag())) {
                manager.cancel(notification.getTag(), notification.getId());
            }
        }
    }

    private static boolean showNotification(Context context, NotificationSession session, JSONObject item) {
        if (!notificationsAllowed(context)) return false;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        int conversationId = item.optInt("conversation_id", 0);
        int messageId = item.optInt("message_id", conversationId);
        String sender = item.optString("from_display", "");
        if (sender.isEmpty()) {
            sender = item.optString("title", context.getString(R.string.app_name));
        }
        String body = item.optString("text", "New text message");

        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(NotificationPollService.ACTION_OPEN_CONVERSATION);
        intent.putExtra(NotificationPollService.EXTRA_CONVERSATION_ID, conversationId);
        intent.putExtra("notification_session", session.key);
        intent.setData(Uri.parse("switchboard://notification/" + session.key + "/" + messageId));
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            messageId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(context, CHANNEL_ID)
            : new Notification.Builder(context);
        builder
            .setSmallIcon(R.drawable.ic_launcher_monochrome)
            .setContentTitle(sender)
            .setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setOnlyAlertOnce(true)
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .setShowWhen(true)
            .setGroup("texts");
        if (Build.VERSION.SDK_INT < 26) {
            builder.setPriority(Notification.PRIORITY_HIGH);
        }
        manager.notify(session.key, messageId, builder.build());
        return true;
    }
}
