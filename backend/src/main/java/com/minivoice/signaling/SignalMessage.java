package com.minivoice.signaling;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class SignalMessage {

    private String type;
    private String userId;
    private String targetUserId;
    private String name;
    private String token;
    private Boolean micEnabled;
    private Boolean sharingScreen;
    private String sdp;
    private Map<String, Object> candidate;
    private String message;
    private Integer participantCount;
    private Integer maxUsers;
    private String screenSharerId;
    private String channelName;
    private String avatarUrl;
    private List<ParticipantDto> participants;
    private ParticipantDto participant;
    private String livekitUrl;
    private String livekitToken;
    private String soundId;

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getTargetUserId() {
        return targetUserId;
    }

    public void setTargetUserId(String targetUserId) {
        this.targetUserId = targetUserId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Boolean getMicEnabled() {
        return micEnabled;
    }

    public void setMicEnabled(Boolean micEnabled) {
        this.micEnabled = micEnabled;
    }

    public Boolean getSharingScreen() {
        return sharingScreen;
    }

    public void setSharingScreen(Boolean sharingScreen) {
        this.sharingScreen = sharingScreen;
    }

    public String getSdp() {
        return sdp;
    }

    public void setSdp(String sdp) {
        this.sdp = sdp;
    }

    public Map<String, Object> getCandidate() {
        return candidate;
    }

    public void setCandidate(Map<String, Object> candidate) {
        this.candidate = candidate;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Integer getParticipantCount() {
        return participantCount;
    }

    public void setParticipantCount(Integer participantCount) {
        this.participantCount = participantCount;
    }

    public Integer getMaxUsers() {
        return maxUsers;
    }

    public void setMaxUsers(Integer maxUsers) {
        this.maxUsers = maxUsers;
    }

    public String getScreenSharerId() {
        return screenSharerId;
    }

    public void setScreenSharerId(String screenSharerId) {
        this.screenSharerId = screenSharerId;
    }

    public String getChannelName() {
        return channelName;
    }

    public void setChannelName(String channelName) {
        this.channelName = channelName;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public List<ParticipantDto> getParticipants() {
        return participants;
    }

    public void setParticipants(List<ParticipantDto> participants) {
        this.participants = participants;
    }

    public ParticipantDto getParticipant() {
        return participant;
    }

    public void setParticipant(ParticipantDto participant) {
        this.participant = participant;
    }

    public String getLivekitUrl() {
        return livekitUrl;
    }

    public void setLivekitUrl(String livekitUrl) {
        this.livekitUrl = livekitUrl;
    }

    public String getLivekitToken() {
        return livekitToken;
    }

    public void setLivekitToken(String livekitToken) {
        this.livekitToken = livekitToken;
    }

    public String getSoundId() {
        return soundId;
    }

    public void setSoundId(String soundId) {
        this.soundId = soundId;
    }

    public static SignalMessage ofType(String type) {
        SignalMessage msg = new SignalMessage();
        msg.setType(type);
        return msg;
    }

    public static SignalMessage error(String message) {
        SignalMessage msg = ofType("ERROR");
        msg.setMessage(message);
        return msg;
    }
}
