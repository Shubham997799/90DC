package com.ninetydays.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.EmailDeliveryLog;
import com.ninetydays.entity.EmailWebhookEvent;
import com.ninetydays.repository.EmailDeliveryLogRepository;
import com.ninetydays.repository.EmailWebhookEventRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/webhooks")
public class ResendWebhookController {

    private final EmailWebhookEventRepository webhookEventRepository;
    private final EmailDeliveryLogRepository deliveryLogRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.mail.resend-webhook-secret:}")
    private String webhookSecret;

    public ResendWebhookController(EmailWebhookEventRepository webhookEventRepository,
                                 EmailDeliveryLogRepository deliveryLogRepository) {
        this.webhookEventRepository = webhookEventRepository;
        this.deliveryLogRepository = deliveryLogRepository;
    }

    @PostMapping("/resend")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleResendWebhook(
            @RequestHeader(value = "svix-id", required = false) String svixId,
            @RequestHeader(value = "svix-timestamp", required = false) String svixTimestamp,
            @RequestHeader(value = "svix-signature", required = false) String svixSignature,
            @RequestBody String rawBody) {

        if (webhookSecret != null && !webhookSecret.trim().isEmpty()) {
            if (!verifySvixSignature(svixId, svixTimestamp, svixSignature, rawBody, webhookSecret.trim())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Invalid webhook signature"));
            }
        }

        if (svixId != null && !svixId.isEmpty() && webhookEventRepository.existsBySvixId(svixId)) {
            return ResponseEntity.ok(ApiResponse.ok("Duplicate webhook event ignored",
                    Collections.singletonMap("duplicate", true)));
        }

        try {
            JsonNode root = objectMapper.readTree(rawBody);
            String eventType = root.path("type").asText("");
            String msgId = root.path("data").path("email_id").asText("");
            String mappedStatus = mapEventToStatus(eventType);

            if (!msgId.isEmpty() && mappedStatus != null) {
                deliveryLogRepository.findByProviderMessageId(msgId).ifPresent(log -> {
                    log.setStatus(mappedStatus);
                    if ("BOUNCED".equals(mappedStatus) || "SUPPRESSED".equals(mappedStatus)) {
                        String reason = root.path("data").path("bounce").path("message").asText(eventType);
                        log.setErrorMessage(reason.length() > 380 ? reason.substring(0, 380) : reason);
                    }
                    deliveryLogRepository.save(log);
                });
            }

            if (svixId != null && !svixId.isEmpty()) {
                EmailWebhookEvent ev = new EmailWebhookEvent();
                ev.setSvixId(svixId);
                ev.setEventType(eventType);
                ev.setProviderMessageId(msgId);
                ev.setPayloadSummary("status=" + mappedStatus);
                webhookEventRepository.save(ev);
            }

            return ResponseEntity.ok(ApiResponse.ok("Webhook processed",
                    Collections.singletonMap("status", mappedStatus != null ? mappedStatus : "IGNORED")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid webhook payload"));
        }
    }

    private String mapEventToStatus(String eventType) {
        switch (eventType) {
            case "email.sent": return "SENT";
            case "email.delivered": return "DELIVERED";
            case "email.delivery_delayed": return "DELAYED";
            case "email.bounced": return "BOUNCED";
            case "email.complained": return "SUPPRESSED";
            default: return null;
        }
    }

    private boolean verifySvixSignature(String svixId, String timestamp, String signatureHeader, String body, String secret) {
        if (svixId == null || timestamp == null || signatureHeader == null) return false;
        try {
            String rawKey = secret.startsWith("whsec_") ? secret.substring(6) : secret;
            byte[] keyBytes = Base64.getDecoder().decode(rawKey);
            String signedContent = svixId + "." + timestamp + "." + body;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keyBytes, "HmacSHA256"));
            String expected = Base64.getEncoder().encodeToString(mac.doFinal(signedContent.getBytes(StandardCharsets.UTF_8)));

            for (String part : signatureHeader.split(" ")) {
                String[] kv = part.split(",", 2);
                if (kv.length == 2 && "v1".equals(kv[0])) {
                    if (MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), kv[1].getBytes(StandardCharsets.UTF_8))) {
                        return true;
                    }
                }
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}
