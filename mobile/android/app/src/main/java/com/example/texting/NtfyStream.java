package com.example.texting;

import java.io.IOException;
import java.io.Reader;

/** Bounded JSON-line framing, independent of Android for transport tests. */
final class NtfyStream {
    private NtfyStream() {}

    static String readLine(Reader reader) throws IOException {
        StringBuilder line = new StringBuilder();
        int next;
        while ((next = reader.read()) != -1) {
            if (next == '\n') return line.toString();
            if (next != '\r') line.append((char) next);
            if (line.length() > 16384) throw new IOException("Oversized ntfy event");
        }
        // A truncated event is retried after reconnect; it must never advance a cursor.
        return null;
    }

    static long retryDelayMillis(int failures) {
        return Math.min(60000L, 1000L << Math.min(Math.max(failures, 0), 6));
    }
}
