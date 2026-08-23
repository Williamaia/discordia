package com.minivoice.controller;

import com.minivoice.service.AvatarService;
import com.minivoice.service.RoomService;
import com.minivoice.websocket.SignalingHandler;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/avatars")
public class AvatarController {

    private final AvatarService avatarService;
    private final RoomService roomService;
    private final SignalingHandler signalingHandler;

    public AvatarController(
            AvatarService avatarService,
            RoomService roomService,
            SignalingHandler signalingHandler
    ) {
        this.avatarService = avatarService;
        this.roomService = roomService;
        this.signalingHandler = signalingHandler;
    }

    @PostMapping
    public ResponseEntity<?> upload(
            @RequestParam("userId") String userId,
            @RequestParam("file") MultipartFile file
    ) {
        if (roomService.findById(userId).isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Usuário não está na sala."));
        }
        try {
            String url = avatarService.save(userId, file);
            roomService.setAvatarUrl(userId, url);
            signalingHandler.broadcastAvatarUpdated(userId, url);
            return ResponseEntity.ok(Map.of("avatarUrl", url));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Falha ao salvar avatar."));
        }
    }
}
