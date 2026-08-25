package com.minivoice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.minivoice.config.MiniVoiceProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LiveKitTokenServiceTest {

    private LiveKitTokenService service;

    @BeforeEach
    void setUp() {
        MiniVoiceProperties props = new MiniVoiceProperties();
        props.getLivekit().setUrl("ws://localhost:7880");
        props.getLivekit().setApiKey("devkey");
        props.getLivekit().setApiSecret("super-secret");
        props.getLivekit().setRoom("discordia");
        service = new LiveKitTokenService(props, new ObjectMapper());
    }

    @Test
    void disabledWhenUrlMissing() {
        MiniVoiceProperties props = new MiniVoiceProperties();
        props.getLivekit().setApiKey("devkey");
        props.getLivekit().setApiSecret("secret");
        LiveKitTokenService disabled = new LiveKitTokenService(props, new ObjectMapper());
        assertFalse(disabled.isEnabled());
    }

    @Test
    void mintsHs256JwtWithRoomGrant() {
        String token = service.createAccessToken("user-1", "William");
        String[] parts = token.split("\\.");
        assertTrue(parts.length == 3);

        String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        assertTrue(payload.contains("\"sub\":\"user-1\""));
        assertTrue(payload.contains("\"iss\":\"devkey\""));
        assertTrue(payload.contains("\"room\":\"discordia\""));
        assertTrue(payload.contains("\"roomJoin\":true"));
        assertTrue(payload.contains("William"));
    }
}
