package com.omnipay.notification;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Service de notification : expedie vers Telegram Bot API si configure, sinon journalise en mode simule. */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    public record SendRequest(String recipient, String message) { }

    public record SendResponse(String notificationId, String status, String channel) { }

    private final TelegramNotificationService telegram;

    public NotificationController(TelegramNotificationService telegram) {
        this.telegram = telegram;
    }

    @PostMapping("/send")
    public SendResponse send(@RequestBody SendRequest request) {
        if (request == null || isBlank(request.recipient()) || isBlank(request.message())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "recipient and message are required");
        }
        String id = "NT-" + UUID.randomUUID();
        String channel = telegram.dispatch(id, request.recipient().trim(), request.message().trim());
        return new SendResponse(id, "SENT", channel);
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "notification-service",
                "telegramConfigured", telegram.isConfigured());
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
