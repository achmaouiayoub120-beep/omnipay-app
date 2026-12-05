package com.omnipay.notification;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.omnipay.notification.ScaChallengeService.ScaChallengeResponse;
import com.omnipay.notification.ScaChallengeService.ScaVerifyResult;

/** Service de notification : expedie vers Telegram Bot API si configure, sinon journalise en mode simule. */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    public record SendRequest(String recipient, String message, String category) { }

    public record SendResponse(String notificationId, String status, String channel) { }

    public record ScaRequest(String purpose, String recipient, String amount, String beneficiary, String reason) { }

    public record ScaVerifyRequest(String challengeId, String code) { }

    private final TelegramNotificationService telegram;
    private final ScaChallengeService scaChallenges;

    public NotificationController(TelegramNotificationService telegram, ScaChallengeService scaChallenges) {
        this.telegram = telegram;
        this.scaChallenges = scaChallenges;
    }

    @PostMapping("/send")
    public SendResponse send(@RequestBody SendRequest request) {
        if (request == null || isBlank(request.recipient()) || isBlank(request.message())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "recipient and message are required");
        }
        String id = "NT-" + UUID.randomUUID();
        String channel = telegram.dispatch(id, request.recipient().trim(), request.category(), request.message().trim());
        return new SendResponse(id, "SENT", channel);
    }

    @PostMapping("/sca/request")
    public ScaChallengeResponse requestSca(@RequestBody(required = false) ScaRequest request) {
        ScaRequest req = request == null ? new ScaRequest("TRANSFER", "client-omnipay", null, null, null) : request;
        return scaChallenges.requestChallenge(req.purpose(), req.recipient(), req.amount(), req.beneficiary(), req.reason());
    }

    @PostMapping("/sca/verify")
    public ResponseEntity<ScaVerifyResult> verifySca(@RequestBody ScaVerifyRequest request) {
        if (request == null || isBlank(request.challengeId()) || isBlank(request.code())) {
            return ResponseEntity.badRequest()
                    .body(new ScaVerifyResult(false, "challengeId et code à 6 chiffres requis.", 0));
        }
        ScaVerifyResult result = scaChallenges.verifyChallenge(request.challengeId(), request.code());
        return result.verified() ? ResponseEntity.ok(result) : ResponseEntity.badRequest().body(result);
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
