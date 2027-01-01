package com.famousmobiles.service;

import com.famousmobiles.entity.Booking;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Dispatches async, non-blocking webhook notifications to the Famous Mobiles
 * owner/POS app whenever a new doorstep booking is created.
 * Safe no-op when famousmobiles.webhook.url is blank.
 */
@Service
public class FamousAppWebhookService {

    private static final Logger log = LoggerFactory.getLogger(FamousAppWebhookService.class);

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${famousmobiles.webhook.url:}")
    private String webhookUrl;

    @Value("${famousmobiles.webhook.secret:}")
    private String webhookSecret;

    public FamousAppWebhookService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public void notifyBookingCreated(Booking booking) {
        if (webhookUrl == null || webhookUrl.isBlank()) {
            return;
        }
        String targetUrl = webhookUrl.trim();
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("event", "BOOKING_CREATED");
        payload.put("bookingId", booking.getBookingId());
        payload.put("customerName", booking.getCustomerName());
        payload.put("mobileNumber", booking.getMobileNumber());
        payload.put("brandModel", booking.getBrandModel());
        payload.put("repairCategory", booking.getRepairCategory());
        payload.put("issueDescription", booking.getIssueDescription());
        payload.put("address", booking.getAddress());
        payload.put("landmark", booking.getLandmark());
        payload.put("preferredTime", booking.getPreferredTime());
        payload.put("status", booking.getStatus() != null ? booking.getStatus().name() : "NEW_ENQUIRY");
        payload.put("firstVisitFree", booking.isFirstVisitFree());
        payload.put("visitCharge", booking.getVisitCharge());
        payload.put("handshakeOtp", booking.getHandshakeOtp());
        payload.put("createdAt", booking.getCreatedAt() != null ? booking.getCreatedAt().toString() : null);

        CompletableFuture.runAsync(() -> sendPost(targetUrl, booking.getBookingId(), payload));
    }

    private void sendPost(String targetUrl, String bookingId, Map<String, Object> payload) {
        try {
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json));

            if (webhookSecret != null && !webhookSecret.isBlank()) {
                builder.header("X-Webhook-Secret", webhookSecret.trim());
            }

            HttpResponse<String> response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            log.info("Webhook notification for booking #{} dispatched -> HTTP {}", bookingId, response.statusCode());
        } catch (Exception ex) {
            log.warn("Webhook notification for booking #{} failed (non-blocking): {}", bookingId, ex.getMessage());
        }
    }
}
