package com.omnipay.transaction;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Client asynchrone non-bloquant vers notification-service.
 * Un echec ou une panne du service de notification n'affecte jamais la validation du virement.
 */
@Service
public class NotificationClient {

    private static final Logger LOG = LoggerFactory.getLogger(NotificationClient.class);

    private final ObjectMapper mapper;
    private final HttpClient httpClient;
    private final String notificationBaseUrl;

    public NotificationClient(
            ObjectMapper mapper,
            @Value("${omnipay.notification.url:}") String notificationBaseUrl) {
        this.mapper = mapper;
        this.notificationBaseUrl = trimTrailingSlash(notificationBaseUrl == null ? "" : notificationBaseUrl.trim());
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3))
                .build();
    }

    public boolean isEnabled() {
        return !notificationBaseUrl.isEmpty();
    }

    public CompletableFuture<Void> notifyTransferAsync(
            String sender, String targetAccount, BigDecimal amount, String transactionId, String reason) {
        if (!isEnabled()) {
            return CompletableFuture.completedFuture(null);
        }
        String message = buildTransferMessage(sender, targetAccount, amount, transactionId, reason);
        return CompletableFuture.runAsync(() -> sendSync(targetAccount, "VIREMENT CONFIRMÉ", message));
    }

    public CompletableFuture<Void> notifyAlertAsync(String recipient, String category, String message) {
        if (!isEnabled()) {
            return CompletableFuture.completedFuture(null);
        }
        String target = (recipient == null || recipient.isBlank()) ? "omnipay-system" : recipient.trim();
        return CompletableFuture.runAsync(() -> sendSync(target, category, message));
    }

    void sendSync(String recipient, String message) {
        sendSync(recipient, "NOTIFICATION", message);
    }

    void sendSync(String recipient, String category, String message) {
        try {
            String body = mapper.writeValueAsString(Map.of(
                    "recipient", recipient,
                    "category", category == null ? "NOTIFICATION" : category,
                    "message", message));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(notificationBaseUrl + "/api/notifications/send"))
                    .timeout(Duration.ofSeconds(5))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                LOG.warn("[NOTIFICATION] notification-service a repondu HTTP {} (virement non affecte)",
                        resp.statusCode());
            }
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            LOG.warn("[NOTIFICATION] Envoi interrompu (virement non affecte).");
        } catch (Exception ex) {
            LOG.warn("[NOTIFICATION] notification-service indisponible ({}) — virement reste valide.",
                    ex.getClass().getSimpleName());
        }
    }

    static String buildTransferMessage(
            String sender, String targetAccount, BigDecimal amount, String transactionId, String reason) {
        StringBuilder sb = new StringBuilder()
                .append("Virement confirmé : ")
                .append(amount).append(" $\n")
                .append("Émetteur : ").append(sender).append("\n")
                .append("Bénéficiaire : ").append(targetAccount).append("\n")
                .append("Transaction ID : ").append(transactionId);
        if (reason != null && !reason.isBlank()) {
            sb.append("\nMotif : ").append(reason.trim());
        }
        return sb.toString();
    }

    private static String trimTrailingSlash(String url) {
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
