package com.omnipay.transaction;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;

class NotificationClientTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void doesNothingWhenUrlIsBlank() {
        NotificationClient client = new NotificationClient(mapper, "");
        assertFalse(client.isEnabled());
        assertDoesNotThrow(() -> client.notifyTransferAsync("alice", "ACC-BOB-002", new BigDecimal("25.00"), "tx-1", "Test")
                .get(2, TimeUnit.SECONDS));
    }

    @Test
    void sendsTransferNotificationAsynchronously() throws Exception {
        AtomicReference<String> path = new AtomicReference<>();
        AtomicReference<String> body = new AtomicReference<>();

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/", exchange -> {
            path.set(exchange.getRequestURI().getPath());
            body.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] resp = "{\"notificationId\":\"NT-1\",\"status\":\"SENT\"}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, resp.length);
            exchange.getResponseBody().write(resp);
            exchange.close();
        });
        server.start();

        try {
            String baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
            NotificationClient client = new NotificationClient(mapper, baseUrl);
            assertTrue(client.isEnabled());

            client.notifyTransferAsync("alice", "ACC-BOB-002", new BigDecimal("150.50"), "tx-42", "Loyer")
                    .get(5, TimeUnit.SECONDS);

            assertEquals("/api/notifications/send", path.get());
            JsonNode json = mapper.readTree(body.get());
            assertEquals("ACC-BOB-002", json.get("recipient").asText());
            String message = json.get("message").asText();
            assertTrue(message.contains("150.50 $"));
            assertTrue(message.contains("alice"));
            assertTrue(message.contains("tx-42"));
            assertTrue(message.contains("Loyer"));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void neverThrowsWhenNotificationServiceIsDown() {
        NotificationClient client = new NotificationClient(mapper, "http://127.0.0.1:1");
        assertDoesNotThrow(() -> client.notifyTransferAsync("alice", "ACC-BOB-002", new BigDecimal("10.00"), "tx-9", null)
                .get(5, TimeUnit.SECONDS));
        assertDoesNotThrow(() -> client.notifyAlertAsync("alice", "VIREMENT REJETÉ", "Fonds insuffisants")
                .get(5, TimeUnit.SECONDS));
    }
}
