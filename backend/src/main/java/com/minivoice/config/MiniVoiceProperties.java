package com.minivoice.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Arrays;
import java.util.List;

@ConfigurationProperties(prefix = "mini-voice")
public class MiniVoiceProperties {

    private final Room room = new Room();
    private String tokens = "";
    private String uploadsDir = "uploads";
    private String channelName = "sala-geral";
    private final Cors cors = new Cors();
    private final Ice ice = new Ice();
    private final Websocket websocket = new Websocket();
    private final Livekit livekit = new Livekit();

    public Room getRoom() {
        return room;
    }

    public String getTokens() {
        return tokens;
    }

    public void setTokens(String tokens) {
        this.tokens = tokens;
    }

    public String getUploadsDir() {
        return uploadsDir;
    }

    public void setUploadsDir(String uploadsDir) {
        this.uploadsDir = uploadsDir;
    }

    public String getChannelName() {
        return channelName;
    }

    public void setChannelName(String channelName) {
        this.channelName = channelName;
    }

    public Cors getCors() {
        return cors;
    }

    public Ice getIce() {
        return ice;
    }

    public Websocket getWebsocket() {
        return websocket;
    }

    public Livekit getLivekit() {
        return livekit;
    }

    public List<String> tokenList() {
        if (tokens == null || tokens.isBlank()) {
            return List.of();
        }
        return Arrays.stream(tokens.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    public static class Room {
        private int maxUsers = 15;

        public int getMaxUsers() {
            return maxUsers;
        }

        public void setMaxUsers(int maxUsers) {
            this.maxUsers = maxUsers;
        }
    }

    public static class Cors {
        private String allowedOrigins = "http://localhost:5173";

        public String getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(String allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }

        public List<String> originList() {
            return Arrays.stream(allowedOrigins.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList();
        }
    }

    public static class Ice {
        private String stunUrls = "stun:stun.l.google.com:19302";
        private String turnUrls = "";
        private String turnUsername = "";
        private String turnCredential = "";

        public String getStunUrls() {
            return stunUrls;
        }

        public void setStunUrls(String stunUrls) {
            this.stunUrls = stunUrls;
        }

        public String getTurnUrls() {
            return turnUrls;
        }

        public void setTurnUrls(String turnUrls) {
            this.turnUrls = turnUrls;
        }

        public String getTurnUsername() {
            return turnUsername;
        }

        public void setTurnUsername(String turnUsername) {
            this.turnUsername = turnUsername;
        }

        public String getTurnCredential() {
            return turnCredential;
        }

        public void setTurnCredential(String turnCredential) {
            this.turnCredential = turnCredential;
        }
    }

    public static class Websocket {
        private long heartbeatIntervalMs = 15_000;
        private long heartbeatTimeoutMs = 45_000;

        public long getHeartbeatIntervalMs() {
            return heartbeatIntervalMs;
        }

        public void setHeartbeatIntervalMs(long heartbeatIntervalMs) {
            this.heartbeatIntervalMs = heartbeatIntervalMs;
        }

        public long getHeartbeatTimeoutMs() {
            return heartbeatTimeoutMs;
        }

        public void setHeartbeatTimeoutMs(long heartbeatTimeoutMs) {
            this.heartbeatTimeoutMs = heartbeatTimeoutMs;
        }
    }

    public static class Livekit {
        private String url = "";
        private String apiKey = "";
        private String apiSecret = "";
        private String room = "discordia";
        private long tokenTtlSeconds = 21_600;

        public String getUrl() {
            return url;
        }

        public void setUrl(String url) {
            this.url = url;
        }

        public String getApiKey() {
            return apiKey;
        }

        public void setApiKey(String apiKey) {
            this.apiKey = apiKey;
        }

        public String getApiSecret() {
            return apiSecret;
        }

        public void setApiSecret(String apiSecret) {
            this.apiSecret = apiSecret;
        }

        public String getRoom() {
            return room;
        }

        public void setRoom(String room) {
            this.room = room;
        }

        public long getTokenTtlSeconds() {
            return tokenTtlSeconds;
        }

        public void setTokenTtlSeconds(long tokenTtlSeconds) {
            this.tokenTtlSeconds = tokenTtlSeconds;
        }
    }
}
