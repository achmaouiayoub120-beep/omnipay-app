package com.omnipay.notification;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * Gestionnaire de défis OTP à 6 chiffres pour l'authentification forte (SCA virement & MFA connexion).
 * Lorsque Telegram est configuré, le code est uniquement transmis sur Telegram et jamais exposé dans la réponse HTTP.
 */
@Service
public class ScaChallengeService {

    private static final Logger LOG = LoggerFactory.getLogger(ScaChallengeService.class);
    private static final int TTL_SECONDS = 180;
    private static final int MAX_ATTEMPTS = 5;

    public record ScaChallengeResponse(
            String challengeId,
            String channel,
            boolean telegramConfigured,
            int expiresInSeconds,
            @JsonInclude(JsonInclude.Include.NON_NULL) String simulatedCode) { }

    public record ScaVerifyResult(boolean verified, String message, int remainingAttempts) { }

    private static final class Challenge {
        final String code;
        final Instant expiresAt;
        final AtomicInteger attemptsLeft = new AtomicInteger(MAX_ATTEMPTS);

        Challenge(String code, Instant expiresAt) {
            this.code = code;
            this.expiresAt = expiresAt;
        }
    }

    private final TelegramNotificationService telegram;
    private final SecureRandom random = new SecureRandom();
    private final Map<String, Challenge> challenges = new ConcurrentHashMap<>();

    public ScaChallengeService(TelegramNotificationService telegram) {
        this.telegram = telegram;
    }

    public ScaChallengeResponse requestChallenge(
            String purpose, String recipient, String amount, String beneficiary, String reason) {
        purgeExpired();
        String normalizedPurpose = "LOGIN_MFA".equalsIgnoreCase(purpose) ? "LOGIN_MFA" : "TRANSFER";
        String safeRecipient = (recipient == null || recipient.isBlank()) ? "client-omnipay" : recipient.trim();
        String code = String.format("%06d", random.nextInt(1_000_000));
        String challengeId = "SCA-" + UUID.randomUUID();
        Instant expiresAt = Instant.now().plusSeconds(TTL_SECONDS);
        challenges.put(challengeId, new Challenge(code, expiresAt));

        String html = buildOtpTelegramHtml(normalizedPurpose, safeRecipient, amount, beneficiary, reason, code);
        String channel = telegram.dispatchFormattedHtml(challengeId, safeRecipient, html.length(), html);
        boolean sentToTelegram = "TELEGRAM".equals(channel);
        if (!sentToTelegram) {
            LOG.info("Défi {} ({}) en mode {} [code simulé non envoyé vers Telegram réel]",
                    challengeId, normalizedPurpose, channel);
        }

        // Sécurité Zero-Trust : si envoyé sur le vrai Telegram, le code n'est JAMAIS renvoyé dans le JSON HTTP.
        return new ScaChallengeResponse(
                challengeId,
                channel,
                sentToTelegram,
                TTL_SECONDS,
                sentToTelegram ? null : code);
    }

    public ScaVerifyResult verifyChallenge(String challengeId, String code) {
        purgeExpired();
        if (challengeId == null || challengeId.isBlank() || code == null || !code.trim().matches("^[0-9]{6}$")) {
            return new ScaVerifyResult(false, "Code SCA à 6 chiffres invalide.", 0);
        }

        Challenge challenge = challenges.get(challengeId.trim());
        if (challenge == null) {
            return new ScaVerifyResult(false, "Défi SCA introuvable ou expiré. Cliquez sur Renvoyer un code.", 0);
        }
        if (Instant.now().isAfter(challenge.expiresAt)) {
            challenges.remove(challengeId.trim());
            return new ScaVerifyResult(false, "Code SCA expiré. Demandez un nouveau code sur Telegram.", 0);
        }

        boolean matches = MessageDigest.isEqual(
                challenge.code.getBytes(StandardCharsets.UTF_8),
                code.trim().getBytes(StandardCharsets.UTF_8));
        if (matches) {
            challenges.remove(challengeId.trim());
            return new ScaVerifyResult(true, "Code SCA validé avec succès.", 0);
        }

        int left = challenge.attemptsLeft.decrementAndGet();
        if (left <= 0) {
            challenges.remove(challengeId.trim());
            return new ScaVerifyResult(false, "Nombre maximal de tentatives atteint. Demandez un nouveau code.", 0);
        }
        return new ScaVerifyResult(false,
                "Code SCA incorrect (" + left + " tentative" + (left > 1 ? "s" : "") + " restante" + (left > 1 ? "s" : "") + ").",
                left);
    }

    static String buildOtpTelegramHtml(
            String purpose, String recipient, String amount, String beneficiary, String reason, String code) {
        StringBuilder sb = new StringBuilder();
        if ("LOGIN_MFA".equals(purpose)) {
            sb.append("🛡️ <b>OmniPay Zero-Trust — Code MFA Connexion</b>\n");
            sb.append("👤 <b>Compte :</b> <code>").append(TelegramNotificationService.escapeHtml(recipient)).append("</code>\n");
        } else {
            sb.append("🔐 <b>OmniPay Zero-Trust — Code SCA Virement</b>\n");
            sb.append("👤 <b>Émetteur :</b> <code>").append(TelegramNotificationService.escapeHtml(recipient)).append("</code>\n");
            if (amount != null && !amount.isBlank()) {
                sb.append("💰 <b>Montant :</b> <code>").append(TelegramNotificationService.escapeHtml(amount.trim())).append("</code>\n");
            }
            if (beneficiary != null && !beneficiary.isBlank()) {
                sb.append("🏦 <b>Bénéficiaire :</b> <code>").append(TelegramNotificationService.escapeHtml(beneficiary.trim())).append("</code>\n");
            }
            if (reason != null && !reason.isBlank()) {
                sb.append("📝 <b>Motif :</b> ").append(TelegramNotificationService.escapeHtml(reason.trim())).append("\n");
            }
        }
        sb.append("\n🔑 <b>Code de validation :</b> <code>").append(code).append("</code>\n")
                .append("⏱ <i>Valide pendant 3 minutes (usage unique). Ne partagez jamais ce code.</i>");
        return sb.toString();
    }

    private void purgeExpired() {
        Instant now = Instant.now();
        challenges.entrySet().removeIf(entry -> now.isAfter(entry.getValue().expiresAt));
    }
}
