package com.omnipay.notification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.omnipay.notification.ScaChallengeService.ScaChallengeResponse;
import com.omnipay.notification.ScaChallengeService.ScaVerifyResult;
import com.sun.net.httpserver.HttpServer;

class ScaChallengeServiceTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void sendsRealOtpToTelegramHidesCodeFromHttpAndVerifiesSingleUse() throws IOException {
        AtomicReference<String> telegramText = new AtomicReference<>();

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/", exchange -> {
            String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            JsonNode json = mapper.readTree(body);
            telegramText.set(json.get("text").asText());
            byte[] resp = "{\"ok\":true}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, resp.length);
            exchange.getResponseBody().write(resp);
            exchange.close();
        });
        server.start();

        try {
            String baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
            TelegramNotificationService tg = new TelegramNotificationService(
                    mapper, "12345:bot-token", "99887766", baseUrl, true);
            ScaChallengeService sca = new ScaChallengeService(tg);

            ScaChallengeResponse resp = sca.requestChallenge("TRANSFER", "alice", "250.00 $", "Bob Martin", "Loyer");
            assertEquals("TELEGRAM", resp.channel());
            assertTrue(resp.telegramConfigured());
            assertNull(resp.simulatedCode());

            String msg = telegramText.get();
            assertNotNull(msg);
            assertTrue(msg.contains("250.00 $"));
            assertTrue(msg.contains("Bob Martin"));

            Matcher m = Pattern.compile("<code>([0-9]{6})</code>").matcher(msg);
            String otp = null;
            while (m.find()) {
                otp = m.group(1);
            }
            assertNotNull(otp);

            // Wrong code rejected with remaining attempts
            ScaVerifyResult bad = sca.verifyChallenge(resp.challengeId(), "000000".equals(otp) ? "111111" : "000000");
            assertFalse(bad.verified());
            assertEquals(4, bad.remainingAttempts());

            // Real code accepted once
            ScaVerifyResult ok = sca.verifyChallenge(resp.challengeId(), otp);
            assertTrue(ok.verified());

            // Single-use: replay fails
            ScaVerifyResult replay = sca.verifyChallenge(resp.challengeId(), otp);
            assertFalse(replay.verified());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void returnsSimulatedCodeWhenTelegramNotConfigured() {
        TelegramNotificationService tg = new TelegramNotificationService(mapper, "", "", "http://localhost", true);
        ScaChallengeService sca = new ScaChallengeService(tg);

        ScaChallengeResponse resp = sca.requestChallenge("LOGIN_MFA", "alice", null, null, null);
        assertEquals("SIMULATED", resp.channel());
        assertFalse(resp.telegramConfigured());
        assertNotNull(resp.simulatedCode());
        assertTrue(resp.simulatedCode().matches("^[0-9]{6}$"));
        assertTrue(sca.verifyChallenge(resp.challengeId(), resp.simulatedCode()).verified());
    }
}
