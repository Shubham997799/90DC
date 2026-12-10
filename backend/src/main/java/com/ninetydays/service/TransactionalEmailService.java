package com.ninetydays.service;

import com.ninetydays.entity.EmailDeliveryLog;
import com.ninetydays.repository.EmailDeliveryLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import javax.mail.internet.MimeMessage;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TransactionalEmailService {

    private static final Logger log = LoggerFactory.getLogger(TransactionalEmailService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final EmailDeliveryLogRepository deliveryLogRepository;
    private final JavaMailSender javaMailSender;
    private final RestTemplate restTemplate = new RestTemplate();

    // Used only in dev/test mode when MAIL_PROVIDER=dev
    private final Map<String, String> devCapturedLinks = new ConcurrentHashMap<>();

    @Value("${app.mail.provider:dev}")
    private String mailProvider;

    @Value("${app.mail.api-key:}")
    private String mailApiKey;

    @Value("${app.mail.from:90DC <no-reply@90dc.app>}")
    private String mailFrom;

    @Value("${app.public-url:http://localhost:5173}")
    private String publicAppUrl;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    public static class EmailDispatchResult {
        public final String eventId;
        public final String provider;
        public final String status;
        public final String providerMessageId;
        public final String recipientMasked;
        public final String errorMessage;

        public EmailDispatchResult(String eventId, String provider, String status,
                                   String providerMessageId, String recipientMasked, String errorMessage) {
            this.eventId = eventId;
            this.provider = provider;
            this.status = status;
            this.providerMessageId = providerMessageId;
            this.recipientMasked = recipientMasked;
            this.errorMessage = errorMessage;
        }
    }

    public TransactionalEmailService(EmailDeliveryLogRepository deliveryLogRepository,
                                     @Autowired(required = false) JavaMailSender javaMailSender) {
        this.deliveryLogRepository = deliveryLogRepository;
        this.javaMailSender = javaMailSender;
    }

    public String generateRawToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    public String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "***";
        String[] parts = email.trim().toLowerCase().split("@", 2);
        String local = parts[0];
        String domain = parts[1];
        if (local.length() <= 2) {
            return local.charAt(0) + "***@" + domain;
        }
        return local.charAt(0) + "***" + local.charAt(local.length() - 1) + "@" + domain;
    }

    public String getPublicAppUrl() {
        return publicAppUrl.endsWith("/") ? publicAppUrl.substring(0, publicAppUrl.length() - 1) : publicAppUrl;
    }

    public String getDevCapturedLink(String email) {
        return devCapturedLinks.get(email.toLowerCase());
    }

    public EmailDispatchResult sendVerificationEmail(String recipientEmail, String fullName, String rawToken, int ttlMinutes) {
        String link = getPublicAppUrl() + "/verify-email?token=" + rawToken;
        String subject = "Verify your 90DC email address";
        String bodyHtml = "<p style='margin:0 0 14px;color:#334155;font-size:15px;line-height:1.6'>Hi <strong>" + escapeHtml(fullName) + "</strong>,</p>"
                + "<p style='margin:0 0 18px;color:#334155;font-size:15px;line-height:1.6'>Welcome to <strong>90DC — Challenge Your Limits</strong>. Confirm your email address to activate your account and begin your 90-day journey.</p>"
                + "<p style='margin:0 0 22px'><a href='" + link + "' style='display:inline-block;padding:13px 26px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;font-size:15px'>Verify Email Address</a></p>"
                + "<p style='margin:0 0 12px;color:#475569;font-size:13px'>This single-use link expires in <strong>" + ttlMinutes + " minutes</strong>.</p>"
                + "<p style='margin:0;color:#64748b;font-size:12px;word-break:break-all'>If the button does not open, copy and paste this link into your browser:<br>" + link + "</p>";
        return dispatch(recipientEmail, "EMAIL_VERIFICATION", subject, wrapBrandedLayout("Verify Your Email", bodyHtml), link);
    }

    public EmailDispatchResult sendGroupInvitationEmail(String recipientEmail, String inviterName, String groupName, String rawToken, int ttlHours) {
        String link = getPublicAppUrl() + "/invite?token=" + rawToken;
        String subject = inviterName + " invited you to join a 90DC challenge group";
        String bodyHtml = "<p style='margin:0 0 14px;color:#334155;font-size:15px;line-height:1.6'><strong>" + escapeHtml(inviterName) + "</strong> invited you to join the 90DC challenge group <strong>" + escapeHtml(groupName) + "</strong>.</p>"
                + "<p style='margin:0 0 22px'><a href='" + link + "' style='display:inline-block;padding:13px 26px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;font-size:15px'>View Group Invitation</a></p>"
                + "<p style='margin:0 0 12px;color:#475569;font-size:13px'>This single-use invitation expires in <strong>" + ttlHours + " hours</strong>.</p>"
                + "<p style='margin:0;color:#64748b;font-size:12px;word-break:break-all'>Fallback link: " + link + "</p>";
        return dispatch(recipientEmail, "GROUP_INVITATION", subject, wrapBrandedLayout("Group Challenge Invitation", bodyHtml), link);
    }

    public EmailDispatchResult sendPasswordResetEmail(String recipientEmail, String resetToken) {
        String link = getPublicAppUrl() + "/reset-password?token=" + resetToken;
        String subject = "Reset your 90DC password";
        String bodyHtml = "<p style='margin:0 0 14px;color:#334155;font-size:15px;line-height:1.6'>We received a request to reset your 90DC password.</p>"
                + "<p style='margin:0 0 22px'><a href='" + link + "' style='display:inline-block;padding:13px 26px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;font-size:15px'>Reset Password</a></p>"
                + "<p style='margin:0;color:#64748b;font-size:12px'>This link expires in 60 minutes. If you did not request this, you can safely ignore this email.</p>";
        return dispatch(recipientEmail, "PASSWORD_RESET", subject, wrapBrandedLayout("Password Reset", bodyHtml), link);
    }

    private String wrapBrandedLayout(String title, String innerHtml) {
        return "<!doctype html><html><body style='margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif'>"
                + "<table role='presentation' width='100%' cellpadding='0' cellspacing='0'><tr><td align='center'>"
                + "<table role='presentation' width='100%' style='max-width:560px;background:#ffffff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden'>"
                + "<tr><td style='padding:24px 28px;background:linear-gradient(135deg,#1e3a8a,#5b21b6);color:#ffffff'>"
                + "<div style='font-size:20px;font-weight:800;letter-spacing:-0.02em'>90DC</div>"
                + "<div style='font-size:12px;opacity:0.85;margin-top:2px'>90 DAYS — Challenge Your Limits</div>"
                + "</td></tr>"
                + "<tr><td style='padding:28px'>"
                + "<h2 style='margin:0 0 16px;color:#0f172a;font-size:20px'>" + escapeHtml(title) + "</h2>"
                + innerHtml
                + "</td></tr>"
                + "<tr><td style='padding:16px 28px;background:#f1f5f9;color:#64748b;font-size:12px'>"
                + "Need help? Contact support via your 90DC account portal. Please do not share single-use security links."
                + "</td></tr></table></td></tr></table></body></html>";
    }

    private EmailDispatchResult dispatch(String recipientEmail, String emailType, String subject, String html, String devLink) {
        String normalized = recipientEmail.trim().toLowerCase();
        String masked = maskEmail(normalized);
        String eventId = UUID.randomUUID().toString();
        String provider = resolveEffectiveProvider();

        EmailDeliveryLog entry = new EmailDeliveryLog();
        entry.setEventId(eventId);
        entry.setRecipientEmail(normalized);
        entry.setRecipientMasked(masked);
        entry.setEmailType(emailType);
        entry.setProvider(provider);

        if ("dev".equals(provider)) {
            devCapturedLinks.put(normalized, devLink);
            log.info("[90DC DEV EMAIL] eventId={} type={} to={} status=DEV_CAPTURED", eventId, emailType, masked);
            entry.setStatus("DEV_CAPTURED");
            entry.setProviderMessageId("dev-" + eventId.substring(0, 8));
            deliveryLogRepository.save(entry);
            return new EmailDispatchResult(eventId, provider, "DEV_CAPTURED", entry.getProviderMessageId(), masked, null);
        }

        if ("smtp".equals(provider)) {
            try {
                if (javaMailSender == null || smtpUsername == null || smtpUsername.trim().isEmpty()) {
                    String err = "SMTP_USERNAME / SMTP_PASSWORD not configured";
                    entry.setStatus("FAILED");
                    entry.setErrorMessage(err);
                    deliveryLogRepository.save(entry);
                    return new EmailDispatchResult(eventId, provider, "FAILED", null, masked, err);
                }
                MimeMessage mime = javaMailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mime, "UTF-8");
                helper.setFrom(mailFrom != null && !mailFrom.trim().isEmpty() ? mailFrom : smtpUsername);
                helper.setTo(normalized);
                helper.setSubject(subject);
                helper.setText(html, true);
                javaMailSender.send(mime);
                entry.setStatus("SENT");
                entry.setProviderMessageId("smtp-" + eventId.substring(0, 8));
                log.info("[90DC SMTP SENT] eventId={} type={} to={}", eventId, emailType, masked);
                deliveryLogRepository.save(entry);
                return new EmailDispatchResult(eventId, provider, "SENT", entry.getProviderMessageId(), masked, null);
            } catch (Exception ex) {
                String err = ex.getMessage() != null && ex.getMessage().length() > 380 ? ex.getMessage().substring(0, 380) : String.valueOf(ex.getMessage());
                log.error("[90DC SMTP FAILED] eventId={} type={} to={} err={}", eventId, emailType, masked, err);
                entry.setStatus("FAILED");
                entry.setErrorMessage(err);
                deliveryLogRepository.save(entry);
                return new EmailDispatchResult(eventId, provider, "FAILED", null, masked, err);
            }
        }

        if (mailApiKey == null || mailApiKey.trim().isEmpty()) {
            String err = "MAIL_API_KEY is not configured for provider '" + provider + "'";
            log.error("[90DC EMAIL FAILED] eventId={} type={} to={} reason={}", eventId, emailType, masked, err);
            entry.setStatus("FAILED");
            entry.setErrorMessage(err);
            deliveryLogRepository.save(entry);
            return new EmailDispatchResult(eventId, provider, "FAILED", null, masked, err);
        }

        try {
            if ("resend".equals(provider)) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.setBearerAuth(mailApiKey.trim());
                Map<String, Object> body = new HashMap<>();
                body.put("from", mailFrom);
                body.put("to", Collections.singletonList(normalized));
                body.put("subject", subject);
                body.put("html", html);
                ResponseEntity<Map> resp = restTemplate.postForEntity("https://api.resend.com/emails", new HttpEntity<>(body, headers), Map.class);
                Object id = resp.getBody() != null ? resp.getBody().get("id") : null;
                entry.setStatus("ACCEPTED");
                entry.setProviderMessageId(id != null ? String.valueOf(id) : null);
                log.info("[90DC EMAIL ACCEPTED] eventId={} type={} provider=resend to={} msgId={}", eventId, emailType, masked, entry.getProviderMessageId());
            } else if ("brevo".equals(provider)) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.set("api-key", mailApiKey.trim());
                Map<String, Object> body = new HashMap<>();
                body.put("sender", Collections.singletonMap("email", extractEmailAddress(mailFrom)));
                body.put("to", Collections.singletonList(Collections.singletonMap("email", normalized)));
                body.put("subject", subject);
                body.put("htmlContent", html);
                ResponseEntity<Map> resp = restTemplate.postForEntity("https://api.brevo.com/v3/smtp/email", new HttpEntity<>(body, headers), Map.class);
                Object id = resp.getBody() != null ? resp.getBody().get("messageId") : null;
                entry.setStatus("ACCEPTED");
                entry.setProviderMessageId(id != null ? String.valueOf(id) : null);
                log.info("[90DC EMAIL ACCEPTED] eventId={} type={} provider=brevo to={} msgId={}", eventId, emailType, masked, entry.getProviderMessageId());
            } else {
                String err = "Unsupported MAIL_PROVIDER: " + provider;
                entry.setStatus("FAILED");
                entry.setErrorMessage(err);
            }
        } catch (HttpStatusCodeException httpEx) {
            String err = "Provider HTTP " + httpEx.getRawStatusCode() + ": " + httpEx.getResponseBodyAsString();
            if (err.length() > 380) err = err.substring(0, 380);
            log.error("[90DC EMAIL FAILED] eventId={} type={} to={} err={}", eventId, emailType, masked, err);
            entry.setStatus("FAILED");
            entry.setErrorMessage(err);
        } catch (Exception ex) {
            String err = ex.getMessage() != null && ex.getMessage().length() > 380 ? ex.getMessage().substring(0, 380) : String.valueOf(ex.getMessage());
            log.error("[90DC EMAIL FAILED] eventId={} type={} to={} err={}", eventId, emailType, masked, err);
            entry.setStatus("FAILED");
            entry.setErrorMessage(err);
        }

        deliveryLogRepository.save(entry);
        return new EmailDispatchResult(eventId, provider, entry.getStatus(), entry.getProviderMessageId(), masked, entry.getErrorMessage());
    }

    private String resolveEffectiveProvider() {
        String p = (mailProvider == null || mailProvider.trim().isEmpty()) ? "dev" : mailProvider.trim().toLowerCase();
        if (!"dev".equals(p)) {
            return p;
        }
        String key = mailApiKey != null ? mailApiKey.trim() : "";
        if (!key.isEmpty()) {
            if (key.startsWith("re_")) return "resend";
            if (key.startsWith("xkeysib-")) return "brevo";
            return "resend";
        }
        if (smtpUsername != null && !smtpUsername.trim().isEmpty()
                && smtpPassword != null && !smtpPassword.trim().isEmpty()) {
            return "smtp";
        }
        return "dev";
    }

    private String extractEmailAddress(String from) {
        int lt = from.indexOf('<');
        int gt = from.indexOf('>');
        if (lt >= 0 && gt > lt) return from.substring(lt + 1, gt).trim();
        return from.trim();
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
