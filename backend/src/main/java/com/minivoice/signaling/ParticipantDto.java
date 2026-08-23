package com.minivoice.signaling;

public class ParticipantDto {

    private String userId;
    private String name;
    private boolean micEnabled;
    private boolean sharingScreen;

    public ParticipantDto() {
    }

    public ParticipantDto(String userId, String name, boolean micEnabled, boolean sharingScreen) {
        this.userId = userId;
        this.name = name;
        this.micEnabled = micEnabled;
        this.sharingScreen = sharingScreen;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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
}
