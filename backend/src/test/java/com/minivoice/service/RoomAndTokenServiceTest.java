package com.minivoice.service;

import com.minivoice.config.MiniVoiceProperties;
import com.minivoice.model.AccessToken;
import com.minivoice.model.RoomUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.socket.WebSocketSession;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class TokenServiceTest {

    private TokenService tokenService;

    @BeforeEach
    void setUp() {
        MiniVoiceProperties props = new MiniVoiceProperties();
        props.setTokens("valid-token-one,valid-token-two");
        tokenService = new TokenService(props);
        tokenService.loadTokens();
    }

    @Test
    void validTokenIsAccepted() {
        assertTrue(tokenService.isValid("valid-token-one"));
        Optional<AccessToken> token = tokenService.findActive("valid-token-one");
        assertTrue(token.isPresent());
        assertTrue(token.get().isActive());
    }

    @Test
    void invalidTokenIsRejected() {
        assertFalse(tokenService.isValid("wrong-token"));
        assertTrue(tokenService.findActive("wrong-token").isEmpty());
    }

    @Test
    void maskHidesTokenContent() {
        assertEquals("va****ne", TokenService.mask("valid-token-one"));
        assertEquals("****", TokenService.mask("ab"));
        assertEquals("(empty)", TokenService.mask(null));
    }
}

class RoomServiceTest {

    private RoomService roomService;
    private AccessToken token;

    @BeforeEach
    void setUp() {
        MiniVoiceProperties props = new MiniVoiceProperties();
        props.getRoom().setMaxUsers(2);
        roomService = new RoomService(props);
        token = new AccessToken("tid-1", "tok", true, 0);
    }

    @Test
    void joinAndLeaveUser() {
        WebSocketSession session = mockSession("s1");
        RoomService.JoinResult join = roomService.join("William", token, session);

        assertTrue(join.success());
        assertEquals(1, roomService.getParticipantCount());
        assertEquals("William", join.user().getDisplayName());

        Optional<RoomUser> left = roomService.leaveBySession(session);
        assertTrue(left.isPresent());
        assertEquals(0, roomService.getParticipantCount());
    }

    @Test
    void roomFullRejectsEleventhStyleUser() {
        assertTrue(roomService.join("A", token, mockSession("s1")).success());
        assertTrue(roomService.join("B", token, mockSession("s2")).success());

        RoomService.JoinResult third = roomService.join("C", token, mockSession("s3"));
        assertFalse(third.success());
        assertTrue(third.roomFull());
        assertEquals(2, roomService.getParticipantCount());
    }

    @Test
    void onlyOneScreenShareAllowed() {
        WebSocketSession s1 = mockSession("s1");
        WebSocketSession s2 = mockSession("s2");
        RoomUser u1 = roomService.join("A", token, s1).user();
        RoomUser u2 = roomService.join("B", token, s2).user();

        assertTrue(roomService.startScreenShare(u1.getUserId()).success());
        RoomService.ScreenShareResult busy = roomService.startScreenShare(u2.getUserId());
        assertTrue(busy.busy());
        assertEquals("Outra pessoa já está compartilhando a tela.", busy.message());

        assertTrue(roomService.stopScreenShare(u1.getUserId()).success());
        assertTrue(roomService.startScreenShare(u2.getUserId()).success());
    }

    private static WebSocketSession mockSession(String id) {
        WebSocketSession session = mock(WebSocketSession.class);
        when(session.getId()).thenReturn(id);
        return session;
    }
}
