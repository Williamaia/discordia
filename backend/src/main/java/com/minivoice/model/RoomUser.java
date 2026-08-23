package com.minivoice.model;

import org.springframework.web.socket.WebSocketSession;

import java.time.Instant;

public class RoomUser {

    private final String userId;
    private final String displayName;
    private final String tokenId;
    private final WebSocketSession session;
    private boolean micEnabled = true;
    private boolean sharingScreen = false;
    private String avatarUrl;
    private Instant lastHeartbeat;

    public RoomUser(String userId, String displayName, String tokenId, WebSocketSession session) {
        this.userId = userId;
        this.displayName = displayName;
        this.tokenId = tokenId;
        this.session = session;
        this.lastHeartbeat = Instant.now();
    }

    public String getUserId() {
        return userId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getTokenId() {
        return tokenId;
    }

    public WebSocketSession getSession() {
        return session;
    }

    public boolean isMicEnabled() {
        return micEnabled;
    }

    public void setMicEnabled(boolean micEnabled) {
        this.micEnabled = micEnabled;
    }

    public boolean isSharingScreen() {
        return sharingScreen;
    }

    public void setSharingScreen(boolean sharingScreen) {
        this.sharingScreen = sharingScreen;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public Instant getLastHeartbeat() {
        return lastHeartbeat;
    }

    public void touchHeartbeat() {
        this.lastHeartbeat = Instant.now();
    }
}
