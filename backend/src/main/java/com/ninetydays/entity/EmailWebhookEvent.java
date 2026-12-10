package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "email_webhook_events")
public class EmailWebhookEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "svix_id", nullable = false, unique = true, length = 120)
    private String svixId;

    @Column(name = "event_type", nullable = false, length = 60)
    private String eventType;

    @Column(name = "provider_message_id", length = 120)
    private String providerMessageId;

    @Column(name = "payload_summary", length = 400)
    private String payloadSummary;

    @Column(name = "processed_at", nullable = false, updatable = false)
    private LocalDateTime processedAt;

    @PrePersist
    protected void onCreate() {
        this.processedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getSvixId() { return svixId; }
    public void setSvixId(String svixId) { this.svixId = svixId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getProviderMessageId() { return providerMessageId; }
    public void setProviderMessageId(String providerMessageId) { this.providerMessageId = providerMessageId; }
    public String getPayloadSummary() { return payloadSummary; }
    public void setPayloadSummary(String payloadSummary) { this.payloadSummary = payloadSummary; }
    public LocalDateTime getProcessedAt() { return processedAt; }
}
