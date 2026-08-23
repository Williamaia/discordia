package com.minivoice.controller;

import com.minivoice.config.MiniVoiceProperties;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Exposes ICE server configuration to clients. TURN credentials come from env —
 * never expose room tokens here.
 */
@RestController
@RequestMapping("/api")
public class IceConfigController {

    private final MiniVoiceProperties properties;

    public IceConfigController(MiniVoiceProperties properties) {
        this.properties = properties;
    }

    @GetMapping("/ice-config")
    public Map<String, Object> iceConfig() {
        List<Map<String, Object>> iceServers = new ArrayList<>();

        List<String> stunUrls = splitUrls(properties.getIce().getStunUrls());
        if (!stunUrls.isEmpty()) {
            iceServers.add(Map.of("urls", stunUrls));
        }

        List<String> turnUrls = splitUrls(properties.getIce().getTurnUrls());
        if (!turnUrls.isEmpty()) {
            Map<String, Object> turn = new LinkedHashMap<>();
            turn.put("urls", turnUrls);
            String username = properties.getIce().getTurnUsername();
            String credential = properties.getIce().getTurnCredential();
            if (username != null && !username.isBlank()) {
                turn.put("username", username);
            }
            if (credential != null && !credential.isBlank()) {
                turn.put("credential", credential);
            }
            iceServers.add(turn);
        }

        return Map.of("iceServers", iceServers);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    private static List<String> splitUrls(String csv) {
        if (csv == null || csv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
