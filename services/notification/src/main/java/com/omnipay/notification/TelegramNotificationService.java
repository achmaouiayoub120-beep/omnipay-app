package com.omnipay.notification;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Expedition des notifications vers l'API Telegram Bot (https://api.telegram.org).
 * Mode Zero-Trust : sans TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, bascule proprement en simulation loguee.
 * Le jeton du bot n'est jamais journalise.
 */
@Service
public class TelegramNotificationService {

    private static final Logger LOG = LoggerFactory.getLogger(TelegramNotificationService.class);

    private final ObjectMapper mapper;
    private final HttpClient httpClient;
    private final String botToken;
    private final String chatId;
    private final String apiBaseUrl;
    private final boolean enabled;

    public TelegramNotificationService(
            ObjectMapper mapper,
            @Value("${omnipay.telegram.bot-token:}") String botToken,
            @Value("${omnipay.telegram.chat-id:}") String chatId,
            @Value("${omnipay.telegram.api-url:https://api.telegram.org}") String apiBaseUrl,
            @Value("${omnipay.telegram.enabled:true}") boolean enabled) {
        this.mapper = mapper;
        this.botToken = trimToEmpty(botToken);
        this.chatId = trimToEmpty(chatId);
        this.apiBaseUrl = trimTrailingSlash(trimToEmpty(apiBaseUrl).isEmpty() ? "https://api.telegram.org" : apiBaseUrl);
        this.enabled = enabled;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public boolean isConfigured() {
        return enabled && !botToken.isEmpty() && !chatId.isEmpty();
    }

    /**
     * Envoie une notification formatee vers Telegram si configure.
     *
     * @return canal reellement utilise ("TELEGRAM", "SIMULATED", ou "SIMULATED_FALLBACK").
     */
    public String dispatch(String notificationId, String recipient, String message) {
        if (!isConfigured()) {
            LOG.info("Notification {} simulee envoyee vers '{}' ({} caracteres) [Telegram non configure]",
                    notificationId, recipient, message.length());
            return "SIMULATED";
        }

        try {
            String formattedText = formatHtmlMessage(notificationId, recipient, message);
            String body = mapper.writeValueAsString(Map.of(
                    "chat_id", chatId,
                    "text", formattedText,
                    "parse_mode", "HTML",
                    "disable_web_page_preview", true));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiBaseUrl + "/bot" + botToken + "/sendMessage"))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                LOG.info("Notification {} expediee sur Telegram (chat_id={}, status={})",
                        notificationId, maskChatId(chatId), response.statusCode());
                return "TELEGRAM";
            }

            LOG.warn("Echec envoi Telegram pour {} (HTTP {}) ; bascule en mode journalise.",
                    notificationId, response.statusCode());
            return "SIMULATED_FALLBACK";
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            LOG.warn("Envoi Telegram interrompu pour {} ; bascule en mode journalise.", notificationId);
            return "SIMULATED_FALLBACK";
        } catch (Exception ex) {
            LOG.warn("Erreur reseau Telegram pour {} ({}) ; bascule en mode journalise.",
                    notificationId, ex.getClass().getSimpleName());
            return "SIMULATED_FALLBACK";
        }
    }

    static String formatHtmlMessage(String notificationId, String recipient, String message) {
        return "🏦 <b>OmniPay Zero-Trust — Notification</b>\n"
                + "👤 <b>Destinataire :</b> <code>" + escapeHtml(recipient) + "</code>\n"
                + "🆔 <b>Référence :</b> <code>" + escapeHtml(notificationId) + "</code>\n\n"
                + escapeHtml(message);
    }

    static String escapeHtml(String input) {
        if (input == null) {
            return "";
        }
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;");
    }

    private static String maskChatId(String id) {
        if (id.length() <= 4) {
            return "****";
        }
        return "***" + id.substring(id.length() - 4);
    }

    private static String trimToEmpty(String s) {
        return s == null ? "" : s.trim();
    }

    private static String trimTrailingSlash(String url) {
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
