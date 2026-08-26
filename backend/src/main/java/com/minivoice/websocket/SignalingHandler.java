package com.minivoice.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.minivoice.config.MiniVoiceProperties;
import com.minivoice.model.AccessToken;
import com.minivoice.model.RoomUser;
import com.minivoice.service.AvatarService;
import com.minivoice.service.LiveKitTokenService;
import com.minivoice.service.RoomService;
import com.minivoice.service.TokenService;
import com.minivoice.signaling.SignalMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class SignalingHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(SignalingHandler.class);
    private static final Set<String> SOUNDBOARD_IDS = Set.of("strima");
    private static final Duration SOUNDBOARD_COOLDOWN = Duration.ofMillis(2500);

    private final ObjectMapper objectMapper;
    private final RoomService roomService;
    private final TokenService tokenService;
    private final AvatarService avatarService;
    private final MiniVoiceProperties properties;
    private final LiveKitTokenService liveKitTokenService;
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();
    private final ConcurrentHashMap<String, Instant> lastSoundboardAt = new ConcurrentHashMap<>();

    public SignalingHandler(
            ObjectMapper objectMapper,
            RoomService roomService,
            TokenService tokenService,
            AvatarService avatarService,
            MiniVoiceProperties properties,
            LiveKitTokenService liveKitTokenService
    ) {
        this.objectMapper = objectMapper;
        this.roomService = roomService;
        this.tokenService = tokenService;
        this.avatarService = avatarService;
        this.properties = properties;
        this.liveKitTokenService = liveKitTokenService;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
        log.info("WebSocket connected: sessionId={}", session.getId());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
        log.info("WebSocket closed: sessionId={} status={}", session.getId(), status);
        handleLeave(session);
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        log.warn("WebSocket transport error: sessionId={} error={}", session.getId(), exception.getMessage());
        sessions.remove(session);
        handleLeave(session);
        try {
            if (session.isOpen()) {
                session.close(CloseStatus.SERVER_ERROR);
            }
        } catch (IOException ignored) {
            // already closing
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        SignalMessage incoming;
        try {
            incoming = objectMapper.readValue(message.getPayload(), SignalMessage.class);
        } catch (Exception e) {
            log.warn("Invalid signaling payload from sessionId={}", session.getId());
            send(session, SignalMessage.error("Mensagem inválida."));
            return;
        }

        if (incoming.getType() == null) {
            send(session, SignalMessage.error("Tipo de mensagem ausente."));
            return;
        }

        roomService.findBySession(session).ifPresent(RoomUser::touchHeartbeat);

        try {
            switch (incoming.getType()) {
                case "JOIN" -> handleJoin(session, incoming);
                case "LEAVE" -> handleLeave(session);
                case "OFFER", "ANSWER", "ICE_CANDIDATE" -> relayPeerMessage(session, incoming);
                case "MIC_STATE" -> handleMicState(session, incoming);
                case "SCREEN_SHARE_START" -> handleScreenShareStart(session);
                case "SCREEN_SHARE_STOP" -> handleScreenShareStop(session);
                case "SET_CHANNEL_NAME" -> handleSetChannelName(session, incoming);
                case "PLAY_SOUND" -> handlePlaySound(session, incoming);
                case "PING" -> handlePing(session);
                default -> {
                    log.warn("Unknown signaling type={} sessionId={}", incoming.getType(), session.getId());
                    send(session, SignalMessage.error("Tipo de mensagem desconhecido."));
                }
            }
        } catch (Exception e) {
            log.error("Signaling error type={} sessionId={}: {}",
                    incoming.getType(), session.getId(), e.getMessage(), e);
            send(session, SignalMessage.error("Erro interno de sinalização."));
        }
    }

    private void handleJoin(WebSocketSession session, SignalMessage incoming) {
        if (roomService.findBySession(session).isPresent()) {
            send(session, SignalMessage.error("Você já está na sala."));
            return;
        }

        Optional<AccessToken> tokenOpt = tokenService.findActive(incoming.getToken());
        if (tokenOpt.isEmpty()) {
            log.info("Invalid token attempt: token={} sessionId={}",
                    TokenService.mask(incoming.getToken()), session.getId());
            send(session, SignalMessage.error("Token inválido."));
            return;
        }

        RoomService.JoinResult result = roomService.join(incoming.getName(), tokenOpt.get(), session);
        if (result.roomFull()) {
            send(session, SignalMessage.error("Esta sala está cheia."));
            return;
        }
        if (!result.success()) {
            send(session, SignalMessage.error("Token inválido."));
            return;
        }

        RoomUser user = result.user();

        SignalMessage joined = SignalMessage.ofType("JOINED");
        joined.setUserId(user.getUserId());
        joined.setParticipants(roomService.participantDtos());
        joined.setParticipantCount(roomService.getParticipantCount());
        joined.setMaxUsers(roomService.getMaxUsers());
        joined.setScreenSharerId(roomService.getScreenSharerId());
        joined.setChannelName(roomService.getChannelName());
        if (liveKitTokenService.isEnabled()) {
            joined.setLivekitUrl(liveKitTokenService.getUrl());
            joined.setLivekitToken(liveKitTokenService.createAccessToken(
                    user.getUserId(),
                    user.getDisplayName()
            ));
        }
        send(session, joined);

        SignalMessage broadcast = SignalMessage.ofType("USER_JOINED");
        broadcast.setParticipant(roomService.toDto(user));
        broadcast.setParticipantCount(roomService.getParticipantCount());
        broadcast.setMaxUsers(roomService.getMaxUsers());
        broadcastToOthers(user.getUserId(), broadcast);
    }

    private void handleLeave(WebSocketSession session) {
        Optional<RoomUser> left = roomService.leaveBySession(session);
        left.ifPresent(user -> {
            tokenService.findById(user.getTokenId()).ifPresent(AccessToken::release);
            try {
                avatarService.deleteUserFiles(user.getUserId());
            } catch (IOException e) {
                log.warn("Failed to delete avatar for userId={}: {}", user.getUserId(), e.getMessage());
            }

            lastSoundboardAt.remove(user.getUserId());

            SignalMessage broadcast = SignalMessage.ofType("USER_LEFT");
            broadcast.setUserId(user.getUserId());
            broadcast.setParticipantCount(roomService.getParticipantCount());
            broadcast.setMaxUsers(roomService.getMaxUsers());
            broadcast.setScreenSharerId(roomService.getScreenSharerId());
            broadcastToAll(broadcast);
        });
    }

    public void broadcastAvatarUpdated(String userId, String avatarUrl) {
        SignalMessage broadcast = SignalMessage.ofType("AVATAR_UPDATED");
        broadcast.setUserId(userId);
        broadcast.setAvatarUrl(avatarUrl);
        broadcastToAll(broadcast);
    }

    private void handleSetChannelName(WebSocketSession session, SignalMessage incoming) {
        Optional<RoomUser> user = roomService.findBySession(session);
        if (user.isEmpty()) {
            send(session, SignalMessage.error("Entre na sala antes de renomear o canal."));
            return;
        }
        String name = roomService.setChannelName(incoming.getChannelName());
        SignalMessage broadcast = SignalMessage.ofType("CHANNEL_NAME_UPDATED");
        broadcast.setChannelName(name);
        broadcast.setUserId(user.get().getUserId());
        broadcastToAll(broadcast);
    }

    /**
     * Relays OFFER / ANSWER / ICE_CANDIDATE between peers. Media never touches the server.
     */
    private void relayPeerMessage(WebSocketSession session, SignalMessage incoming) {
        Optional<RoomUser> sender = roomService.findBySession(session);
        if (sender.isEmpty()) {
            send(session, SignalMessage.error("Entre na sala antes de sinalizar."));
            return;
        }
        if (incoming.getTargetUserId() == null || incoming.getTargetUserId().isBlank()) {
            send(session, SignalMessage.error("Destinatário ausente."));
            return;
        }

        Optional<RoomUser> target = roomService.findById(incoming.getTargetUserId());
        if (target.isEmpty()) {
            log.warn("Signaling target not found: type={} target={}", incoming.getType(), incoming.getTargetUserId());
            return;
        }

        SignalMessage outbound = SignalMessage.ofType(incoming.getType());
        outbound.setUserId(sender.get().getUserId());
        outbound.setTargetUserId(incoming.getTargetUserId());
        outbound.setSdp(incoming.getSdp());
        outbound.setCandidate(incoming.getCandidate());
        send(target.get().getSession(), outbound);
    }

    private void handleMicState(WebSocketSession session, SignalMessage incoming) {
        Optional<RoomUser> user = roomService.findBySession(session);
        if (user.isEmpty() || incoming.getMicEnabled() == null) {
            return;
        }
        roomService.setMicEnabled(user.get().getUserId(), incoming.getMicEnabled());

        SignalMessage broadcast = SignalMessage.ofType("MIC_STATE");
        broadcast.setUserId(user.get().getUserId());
        broadcast.setMicEnabled(incoming.getMicEnabled());
        broadcastToAll(broadcast);
    }

    private void handleScreenShareStart(WebSocketSession session) {
        Optional<RoomUser> user = roomService.findBySession(session);
        if (user.isEmpty()) {
            send(session, SignalMessage.error("Entre na sala antes de compartilhar."));
            return;
        }

        RoomService.ScreenShareResult result = roomService.startScreenShare(user.get().getUserId());
        if (result.busy()) {
            send(session, SignalMessage.error(result.message()));
            return;
        }
        if (!result.success()) {
            send(session, SignalMessage.error(result.message()));
            return;
        }

        SignalMessage broadcast = SignalMessage.ofType("SCREEN_SHARE_STARTED");
        broadcast.setUserId(user.get().getUserId());
        broadcast.setScreenSharerId(user.get().getUserId());
        broadcastToAll(broadcast);
    }

    private void handleScreenShareStop(WebSocketSession session) {
        Optional<RoomUser> user = roomService.findBySession(session);
        if (user.isEmpty()) {
            return;
        }

        RoomService.ScreenShareResult result = roomService.stopScreenShare(user.get().getUserId());
        if (!result.success()) {
            send(session, SignalMessage.error(result.message()));
            return;
        }

        SignalMessage broadcast = SignalMessage.ofType("SCREEN_SHARE_STOPPED");
        broadcast.setUserId(user.get().getUserId());
        broadcast.setScreenSharerId(null);
        broadcastToAll(broadcast);
    }

    private void handlePlaySound(WebSocketSession session, SignalMessage incoming) {
        Optional<RoomUser> user = roomService.findBySession(session);
        if (user.isEmpty()) {
            send(session, SignalMessage.error("Entre na sala antes de usar o som."));
            return;
        }

        String soundId = incoming.getSoundId();
        if (soundId == null || !SOUNDBOARD_IDS.contains(soundId)) {
            send(session, SignalMessage.error("Som inválido."));
            return;
        }

        Instant now = Instant.now();
        Instant last = lastSoundboardAt.get(user.get().getUserId());
        if (last != null && Duration.between(last, now).compareTo(SOUNDBOARD_COOLDOWN) < 0) {
            return;
        }
        lastSoundboardAt.put(user.get().getUserId(), now);

        SignalMessage broadcast = SignalMessage.ofType("SOUND_PLAYED");
        broadcast.setUserId(user.get().getUserId());
        broadcast.setSoundId(soundId);
        broadcastToAll(broadcast);
    }

    private void handlePing(WebSocketSession session) {
        roomService.findBySession(session).ifPresent(RoomUser::touchHeartbeat);
        send(session, SignalMessage.ofType("PONG"));
    }

    private void broadcastToOthers(String excludeUserId, SignalMessage message) {
        for (RoomUser user : roomService.allUsers()) {
            if (!user.getUserId().equals(excludeUserId)) {
                send(user.getSession(), message);
            }
        }
    }

    private void broadcastToAll(SignalMessage message) {
        for (RoomUser user : roomService.allUsers()) {
            send(user.getSession(), message);
        }
    }

    private void send(WebSocketSession session, SignalMessage message) {
        if (session == null || !session.isOpen()) {
            return;
        }
        try {
            synchronized (session) {
                session.sendMessage(new TextMessage(objectMapper.writeValueAsString(message)));
            }
        } catch (IOException e) {
            log.warn("Failed to send message to sessionId={}: {}", session.getId(), e.getMessage());
        }
    }

    @Scheduled(fixedDelayString = "${mini-voice.websocket.heartbeat-interval-ms:15000}")
    public void checkHeartbeats() {
        Duration timeout = Duration.ofMillis(properties.getWebsocket().getHeartbeatTimeoutMs());
        Instant cutoff = Instant.now().minus(timeout);

        for (RoomUser user : roomService.allUsers()) {
            if (user.getLastHeartbeat().isBefore(cutoff)) {
                log.info("Heartbeat timeout — removing userId={}", user.getUserId());
                WebSocketSession session = user.getSession();
                handleLeave(session);
                try {
                    if (session.isOpen()) {
                        session.close(CloseStatus.SESSION_NOT_RELIABLE);
                    }
                } catch (IOException ignored) {
                    // ignore
                }
            }
        }
    }
}
