package com.minivoice.controller;

import com.minivoice.service.RoomService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/room")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of(
                "participantCount", roomService.getParticipantCount(),
                "maxUsers", roomService.getMaxUsers(),
                "screenSharerId", roomService.getScreenSharerId() == null
                        ? ""
                        : roomService.getScreenSharerId()
        );
    }
}
