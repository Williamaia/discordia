package com.minivoice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.minivoice.config.MiniVoiceProperties;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

/**
 * Mints LiveKit JWTs so the browser can join the SFU. The room itself still
 * authenticates via the existing access tokens; this JWT is only for media.
 */
@Service
public class LiveKitTokenService {

    private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    private static final String HEADER = B64.encodeToString(
            "{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8)
    );

    private final MiniVoiceProperties properties;
    private final ObjectMapper objectMapper;

    public LiveKitTokenService(MiniVoiceProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    public boolean isEnabled() {
        MiniVoiceProperties.Livekit lk = properties.getLivekit();
        return notBlank(lk.getUrl()) && notBlank(lk.getApiKey()) && notBlank(lk.getApiSecret());
    }

    public String getUrl() {
        return properties.getLivekit().getUrl();
    }

    public String createAccessToken(String identity, String name) {
        if (!isEnabled()) {
            throw new IllegalStateException("LiveKit is not configured");
        }
        MiniVoiceProperties.Livekit lk = properties.getLivekit();
        long now = Instant.now().getEpochSecond();

        ObjectNode video = objectMapper.createObjectNode();
        video.put("roomJoin", true);
        video.put("room", lk.getRoom());
        video.put("canPublish", true);
        video.put("canSubscribe", true);
        video.put("canPublishData", true);

        ObjectNode payload = objectMapper.createObjectNode();
        payload.put("iss", lk.getApiKey());
        payload.put("sub", identity);
        payload.put("name", name == null ? identity : name);
        payload.put("nbf", now - 10);
        payload.put("exp", now + lk.getTokenTtlSeconds());
        payload.set("video", video);

        try {
            String body = B64.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = HEADER + "." + body;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(lk.getApiSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String signature = B64.encodeToString(mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8)));
            return signingInput + "." + signature;
        } catch (Exception e) {
            throw new IllegalStateException("Failed to mint LiveKit token", e);
        }
    }

    private static boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }
}
