package com.example.texting;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/** Holds an ntfy connection; payloads are hints to fetch authorized messages. */
public class DirectNotificationService extends Service {
    private static final String PREFS = "switchboard_direct";
    private static final String CHANNEL = "direct_connection";
    private static final int NOTIFICATION_ID = -2047;
    private static final String ACTION_PAUSE = "com.alexanderpeppe.switchboard.PAUSE_NOTIFICATIONS";
    private static volatile boolean running;
    private volatile boolean stopping;
    private volatile HttpURLConnection connection;
    private Thread readerThread;
    private ScheduledExecutorService reconciliation;

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    static boolean isPaused(Context context) {
        return prefs(context).getBoolean("paused." + NotificationSession.digest(ServerUrlStore.get(context)), false);
    }

    static void setPaused(Context context, boolean paused) {
        prefs(context).edit().putBoolean("paused." + NotificationSession.digest(ServerUrlStore.get(context)), paused).apply();
        if (paused) context.stopService(new Intent(context, DirectNotificationService.class));
    }

    static void saveConfiguration(Context context, NotificationSession session, JSONObject payload) {
        if (!session.isCurrent(context)) return;
        JSONObject direct = payload.optJSONObject("direct");
        String endpoint = direct == null ? "" : direct.optString("endpoint", "");
        if (!payload.optBoolean("enabled", false) || !validEndpoint(endpoint)) {
            clearConfiguration(context);
            return;
        }
        prefs(context).edit()
            .putString("session", session.key)
            .putString("endpoint", endpoint)
            .putString("authorization", direct.optString("authorization", ""))
            .apply();
    }

    static boolean validEndpoint(String endpoint) {
        try {
            URI uri = new URI(endpoint);
            return ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme()))
                && uri.getHost() != null && uri.getUserInfo() == null
                && uri.getQuery() == null && uri.getFragment() == null
                && uri.getPath().endsWith("/json");
        } catch (Exception error) {
            return false;
        }
    }

    static void clearConfiguration(Context context) {
        prefs(context).edit().remove("session").remove("endpoint").remove("authorization").remove("status").apply();
        context.stopService(new Intent(context, DirectNotificationService.class));
    }

    static boolean isConfigured(Context context) {
        SharedPreferences stored = prefs(context);
        return !isPaused(context)
            && stored.getString("session", "").equals(NotificationSession.capture(context).key)
            && validEndpoint(stored.getString("endpoint", ""));
    }

    static String status(Context context) {
        if (isPaused(context)) return "Notifications are paused on this phone.";
        if (!isConfigured(context)) return "Direct push is not active. Choose Direct push in the server's Notifications settings, then reopen the app.";
        return prefs(context).getString("status", "Direct push is ready.");
    }

    // Call from a visible Activity or BOOT_COMPLETED, never from a background poll job.
    static void startIfConfigured(Context context) {
        Intent intent = new Intent(context, DirectNotificationService.class);
        if (!isConfigured(context) || !MobileNotificationClient.notificationsAllowed(context)) {
            context.stopService(intent);
            return;
        }
        if (running) return;
        try {
            context.startForegroundService(intent);
        } catch (IllegalStateException | SecurityException error) {
            prefs(context).edit().putString("status", "Open Switchboard to start direct push. Check notification and battery permissions.").apply();
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_PAUSE.equals(intent.getAction())) {
            setPaused(this, true);
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification notification = connectionNotification("Connecting to notification server…");
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
        if (!isConfigured(this) || !MobileNotificationClient.notificationsAllowed(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        running = true;
        if (readerThread == null) {
            stopping = false;
            reconciliation = Executors.newSingleThreadScheduledExecutor();
            // Reconcile independently of ntfy. A lost publish or expired ntfy cache
            // cannot strand an unread message while this service can reach Switchboard.
            reconciliation.scheduleWithFixedDelay(this::reconcile, 0, 60, TimeUnit.SECONDS);
            readerThread = new Thread(this::listen, "switchboard-direct-push");
            readerThread.start();
        }
        return START_STICKY;
    }

    private void reconcile() {
        if (stopping) return;
        PowerManager.WakeLock lock = getSystemService(PowerManager.class)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Switchboard:NotificationSync");
        lock.acquire(30000);
        try {
            reconcileMessages();
        } finally {
            if (lock.isHeld()) lock.release();
        }
    }

    private void reconcileMessages() {
        String endpoint = prefs(this).getString("endpoint", "");
        String authorization = prefs(this).getString("authorization", "");
        MobileNotificationClient.poll(this);
        if (!isConfigured(this) || !MobileNotificationClient.notificationsAllowed(this)) {
            stopSelf();
        } else if (!endpoint.equals(prefs(this).getString("endpoint", ""))
            || !authorization.equals(prefs(this).getString("authorization", ""))) {
            disconnect();
        }
    }

    private void listen() {
        int failures = 0;
        while (!stopping && isConfigured(this)) {
            long started = SystemClock.elapsedRealtime();
            try {
                String endpoint = prefs(this).getString("endpoint", "");
                String authorization = prefs(this).getString("authorization", "");
                HttpURLConnection stream = (HttpURLConnection) new URL(endpoint).openConnection();
                synchronized (this) { connection = stream; }
                stream.setInstanceFollowRedirects(false);
                stream.setConnectTimeout(12000);
                stream.setReadTimeout(90000);
                stream.setRequestProperty("Accept", "application/x-ndjson");
                // Only ntfy's read token is sent here, never Switchboard credentials.
                if (!authorization.isEmpty()) stream.setRequestProperty("Authorization", authorization);
                int code = stream.getResponseCode();
                if (code != 200) {
                    updateStatus("Notification server returned HTTP " + code + ". Retrying; periodic checks continue.");
                } else {
                    try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream.getInputStream(), StandardCharsets.UTF_8))) {
                        String line;
                        long lastHint = 0;
                        while (!stopping && isConfigured(this) && (line = NtfyStream.readLine(reader)) != null) {
                            if (line.isEmpty()) continue;
                            String event = new JSONObject(line).optString("event", "");
                            if ("open".equals(event)) {
                                updateStatus("Direct push connected");
                                reconcile(); // Subscribe first, then catch up: closes the connect race.
                            } else if ("message".equals(event) && SystemClock.elapsedRealtime() - lastHint >= 1000) {
                                lastHint = SystemClock.elapsedRealtime();
                                reconcile();
                            }
                        }
                    }
                    if (!stopping) updateStatus("Reconnecting to notification server…");
                }
            } catch (Exception error) {
                if (!stopping) updateStatus("Notification connection interrupted. Retrying; periodic checks continue.");
            } finally {
                disconnect();
            }
            if (SystemClock.elapsedRealtime() - started > 30000) failures = 0;
            try {
                Thread.sleep(NtfyStream.retryDelayMillis(failures++) + (long) (Math.random() * 500));
            } catch (InterruptedException error) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        stopSelf();
    }

    private synchronized void disconnect() {
        HttpURLConnection current = connection;
        if (current != null) current.disconnect();
        connection = null;
    }

    private Notification connectionNotification(String status) {
        NotificationManager manager = getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Direct push connection", NotificationManager.IMPORTANCE_LOW));
        Intent open = new Intent(this, MainActivity.class).putExtra("show_notification_settings", true);
        PendingIntent content = PendingIntent.getActivity(this, NOTIFICATION_ID, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent pause = new Intent(this, DirectNotificationService.class).setAction(ACTION_PAUSE);
        PendingIntent pauseAction = PendingIntent.getService(this, NOTIFICATION_ID, pause, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_launcher_monochrome)
            .setContentTitle("Switchboard direct push")
            .setContentText(status)
            .setContentIntent(content)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .addAction(new Notification.Action.Builder(null, "Pause", pauseAction).build())
            .build();
    }

    private void updateStatus(String status) {
        if (stopping) return;
        prefs(this).edit().putString("status", status).apply();
        getSystemService(NotificationManager.class).notify(NOTIFICATION_ID, connectionNotification(status));
    }

    @Override
    public void onDestroy() {
        stopping = true;
        running = false;
        if (reconciliation != null) reconciliation.shutdownNow();
        if (readerThread != null) readerThread.interrupt();
        disconnect();
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
