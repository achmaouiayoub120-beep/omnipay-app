package com.omnipay.notification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;

class TelegramNotificationServiceTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void returnsSimulatedWhenNotConfigured() {
        TelegramNotificationService service = new TelegramNotificationService(mapper, "", "", "http://localhost", true);
        assertFalse(service.isConfigured());
        assertEquals("SIMULATED", service.dispatch("NT-1", "alice", "Virement 100 EUR"));
    }

    @Test
    void dispatchesFormattedHtmlMessageWhenConfigured() throws IOException {
        AtomicReference<String> capturedPath = new AtomicReference<>();
        AtomicReference<String> capturedBody = new AtomicReference<>();

        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/", exchange -> {
            capturedPath.set(exchange.getRequestURI().getPath());
            capturedBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] resp = "{\"ok\":true}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, resp.length);
            exchange.getResponseBody().write(resp);
            exchange.close();
        });
        server.start();

        try {
            String baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
            TelegramNotificationService service = new TelegramNotificationService(
                    mapper, "12345:dummy-test", "99887766", baseUrl, true);
            assertTrue(service.isConfigured());

            String channel = service.dispatch("NT-42", "bob", "Virement <100> & confirmé");
            assertEquals("TELEGRAM", channel);
            assertEquals("/bot12345:dummy-test/sendMessage", capturedPath.get());

            JsonNode json = mapper.readTree(capturedBody.get());
            assertEquals("99887766", json.get("chat_id").asText());
            assertEquals("HTML", json.get("parse_mode").asText());
            String text = json.get("text").asText();
            assertTrue(text.contains("NT-42"));
            assertTrue(text.contains("bob"));
            assertTrue(text.contains("&lt;100&gt; &amp; confirmé"));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void fallsBackGracefullyWhenTelegramReturnsError() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/", exchange -> {
            exchange.sendResponseHeaders(502, -1);
            exchange.close();
        });
        server.start();

        try {
            String baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
            TelegramNotificationService service = new TelegramNotificationService(
                    mapper, "12345:dummy-test", "99887766", baseUrl, true);
            assertEquals("SIMULATED_FALLBACK", service.dispatch("NT-99", "alice", "Test panne"));
        } finally {
            server.stop(0);
        }
    }
}
