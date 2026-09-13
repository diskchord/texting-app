package com.example.texting;

import org.junit.Test;
import java.io.IOException;
import java.io.StringReader;
import static org.junit.Assert.*;

public class NtfyStreamTest {
    @Test public void framesEventsAndKeepalivesWithoutLosingUnicode() throws Exception {
        StringReader reader = new StringReader("{\"event\":\"open\"}\r\n\n{\"message\":\"👋\"}\n{\"event\":\"keepalive\"}\n");
        assertEquals("{\"event\":\"open\"}", NtfyStream.readLine(reader));
        assertEquals("", NtfyStream.readLine(reader));
        assertEquals("{\"message\":\"👋\"}", NtfyStream.readLine(reader));
        assertEquals("{\"event\":\"keepalive\"}", NtfyStream.readLine(reader));
        assertNull(NtfyStream.readLine(reader));
    }

    @Test public void interruptedFrameIsDiscarded() throws Exception {
        assertNull(NtfyStream.readLine(new StringReader("{\"event\":\"message\"")));
    }

    @Test(expected = IOException.class) public void boundsMemoryWhenServerNeverTerminatesLine() throws Exception {
        NtfyStream.readLine(new StringReader(new String(new char[16385]).replace('\0', 'x')));
    }

    @Test public void reconnectDelayGrowsAndRemainsBounded() {
        assertEquals(1000, NtfyStream.retryDelayMillis(0));
        assertEquals(2000, NtfyStream.retryDelayMillis(1));
        assertEquals(32000, NtfyStream.retryDelayMillis(5));
        assertEquals(60000, NtfyStream.retryDelayMillis(6));
        assertEquals(60000, NtfyStream.retryDelayMillis(Integer.MAX_VALUE));
    }
}
