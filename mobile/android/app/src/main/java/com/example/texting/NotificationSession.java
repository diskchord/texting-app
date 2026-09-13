package com.example.texting;

import android.content.Context;
import android.webkit.CookieManager;

import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Snapshot credentials so an in-flight request cannot cross a server/account change. */
final class NotificationSession {
    final String server;
    final String authorization;
    final String cookie;
    final String key;

    private NotificationSession(String server, String authorization, String cookie) {
        this.server = server;
        this.authorization = authorization;
        this.cookie = cookie;
        this.key = digest(server + "\n" + authorization + "\n" + cookie);
    }

    static NotificationSession capture(Context context) {
        String server = ServerUrlStore.get(context);
        String cookie = "";
        if (!server.isEmpty()) {
            String cookies = CookieManager.getInstance().getCookie(server);
            if (cookies != null) {
                for (String part : cookies.split(";")) {
                    if (part.trim().startsWith("switchboard_session=")) {
                        cookie = part.trim();
                        break;
                    }
                }
            }
        }
        // The session handles Switchboard login/2FA; Basic auth may additionally
        // be required by the deployment's reverse proxy.
        String authorization = AuthStore.authorizationForAppUrl(context);
        return new NotificationSession(server, authorization, cookie);
    }

    boolean isCurrent(Context context) {
        return key.equals(capture(context).key);
    }

    HttpURLConnection open(String url) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setConnectTimeout(12000);
        connection.setReadTimeout(20000);
        connection.setRequestProperty("Accept", "application/json");
        if (!authorization.isEmpty()) connection.setRequestProperty("Authorization", authorization);
        if (!cookie.isEmpty()) connection.setRequestProperty("Cookie", cookie);
        return connection;
    }

    static String digest(String value) {
        try {
            byte[] bytes = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder();
            for (byte b : bytes) result.append(String.format("%02x", b & 0xff));
            return result.toString();
        } catch (Exception error) {
            throw new IllegalStateException(error);
        }
    }
}
