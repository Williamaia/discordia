package com.minivoice.service;

import com.minivoice.config.MiniVoiceProperties;
import com.minivoice.model.AccessToken;
import com.minivoice.model.RoomUser;
import com.minivoice.signaling.ParticipantDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.WebSocketSession;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Single in-memory room. Enforces max concurrent users and exclusive screen share.
 */
@Service
public class RoomService {

    private static final Logger log = LoggerFactory.getLogger(RoomService.class);

    private final MiniVoiceProperties properties;
    private final Map<String, RoomUser> usersById = new ConcurrentHashMap<>();
    private final Map<String, String> userIdBySessionId = new ConcurrentHashMap<>();
    private volatile String screenSharerId;
    private volatile String channelName;

    public RoomService(MiniVoiceProperties properties) {
        this.properties = properties;
        this.channelName = sanitizeChannelName(properties.getChannelName());
    }

    public int getMaxUsers() {
        return properties.getRoom().getMaxUsers();
    }

    public String getChannelName() {
        return channelName;
    }

    public synchronized String setChannelName(String name) {
        this.channelName = sanitizeChannelName(name);
        return this.channelName;
    }

    public int getParticipantCount() {
        return usersById.size();
    }

    public synchronized JoinResult join(String displayName, AccessToken token, WebSocketSession session) {
        if (usersById.size() >= getMaxUsers()) {
            log.info("Room full — rejected join attempt (name={})", sanitizeName(displayName));
            return JoinResult.full();
        }

        if (!token.tryAcquire()) {
            log.warn("Token usage rejected for tokenId={}", token.getId());
            return JoinResult.tokenRejected();
        }

        String userId = UUID.randomUUID().toString();
        RoomUser user = new RoomUser(userId, sanitizeName(displayName), token.getId(), session);
        usersById.put(userId, user);
        userIdBySessionId.put(session.getId(), userId);

        log.info("User joined room: userId={} name={} participants={}/{}",
                userId, user.getDisplayName(), usersById.size(), getMaxUsers());

        return JoinResult.ok(user);
    }

    public synchronized Optional<RoomUser> leaveBySession(WebSocketSession session) {
        String userId = userIdBySessionId.remove(session.getId());
        if (userId == null) {
            return Optional.empty();
        }
        return Optional.ofNullable(removeUser(userId));
    }

    public synchronized Optional<RoomUser> leaveByUserId(String userId) {
        return Optional.ofNullable(removeUser(userId));
    }

    private RoomUser removeUser(String userId) {
        RoomUser removed = usersById.remove(userId);
        if (removed == null) {
            return null;
        }
        userIdBySessionId.values().removeIf(userId::equals);

        if (userId.equals(screenSharerId)) {
            screenSharerId = null;
        }

        log.info("User left room: userId={} name={} participants={}/{}",
                removed.getUserId(), removed.getDisplayName(), usersById.size(), getMaxUsers());
        return removed;
    }

    public Optional<RoomUser> findBySession(WebSocketSession session) {
        String userId = userIdBySessionId.get(session.getId());
        if (userId == null) {
            return Optional.empty();
        }
        return Optional.ofNullable(usersById.get(userId));
    }

    public Optional<RoomUser> findById(String userId) {
        return Optional.ofNullable(usersById.get(userId));
    }

    public Collection<RoomUser> allUsers() {
        return usersById.values();
    }

    public List<ParticipantDto> participantDtos() {
        List<ParticipantDto> list = new ArrayList<>();
        for (RoomUser user : usersById.values()) {
            list.add(toDto(user));
        }
        return list;
    }

    public ParticipantDto toDto(RoomUser user) {
        return new ParticipantDto(
                user.getUserId(),
                user.getDisplayName(),
                user.isMicEnabled(),
                user.isSharingScreen(),
                user.getAvatarUrl()
        );
    }

    public void setAvatarUrl(String userId, String avatarUrl) {
        RoomUser user = usersById.get(userId);
        if (user != null) {
            user.setAvatarUrl(avatarUrl);
        }
    }

    public synchronized ScreenShareResult startScreenShare(String userId) {
        RoomUser user = usersById.get(userId);
        if (user == null) {
            return ScreenShareResult.error("Usuário não encontrado.");
        }
        if (screenSharerId != null && !screenSharerId.equals(userId)) {
            return ScreenShareResult.alreadyBusy();
        }
        screenSharerId = userId;
        user.setSharingScreen(true);
        log.info("Screen share started by userId={}", userId);
        return ScreenShareResult.ok(userId);
    }

    public synchronized ScreenShareResult stopScreenShare(String userId) {
        RoomUser user = usersById.get(userId);
        if (user == null) {
            return ScreenShareResult.error("Usuário não encontrado.");
        }
        if (screenSharerId != null && !screenSharerId.equals(userId)) {
            return ScreenShareResult.error("Você não está compartilhando a tela.");
        }
        screenSharerId = null;
        user.setSharingScreen(false);
        log.info("Screen share stopped by userId={}", userId);
        return ScreenShareResult.ok(null);
    }

    public String getScreenSharerId() {
        return screenSharerId;
    }

    public void setMicEnabled(String userId, boolean enabled) {
        RoomUser user = usersById.get(userId);
        if (user != null) {
            user.setMicEnabled(enabled);
        }
    }

    private static String sanitizeName(String name) {
        if (name == null) {
            return "Anônimo";
        }
        String trimmed = name.trim();
        if (trimmed.isEmpty()) {
            return "Anônimo";
        }
        if (trimmed.length() > 32) {
            return trimmed.substring(0, 32);
        }
        return trimmed;
    }

    private static String sanitizeChannelName(String name) {
        if (name == null) {
            return "sala-geral";
        }
        String trimmed = name.trim().replaceAll("\\s+", " ");
        if (trimmed.isEmpty()) {
            return "sala-geral";
        }
        if (trimmed.length() > 48) {
            return trimmed.substring(0, 48);
        }
        return trimmed;
    }

    public record JoinResult(boolean success, boolean roomFull, boolean invalidToken, RoomUser user) {
        public static JoinResult ok(RoomUser user) {
            return new JoinResult(true, false, false, user);
        }

        public static JoinResult full() {
            return new JoinResult(false, true, false, null);
        }

        public static JoinResult tokenRejected() {
            return new JoinResult(false, false, true, null);
        }
    }

    public record ScreenShareResult(boolean success, boolean busy, String message, String screenSharerId) {
        public static ScreenShareResult ok(String screenSharerId) {
            return new ScreenShareResult(true, false, null, screenSharerId);
        }

        public static ScreenShareResult alreadyBusy() {
            return new ScreenShareResult(false, true, "Outra pessoa já está compartilhando a tela.", null);
        }

        public static ScreenShareResult error(String message) {
            return new ScreenShareResult(false, false, message, null);
        }
    }
}
