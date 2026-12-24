package com.transitx.controller;

import com.transitx.dto.EntityDtos.RouteDto;
import com.transitx.service.TransportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final TransportService transportService;

    public PublicController(TransportService transportService) {
        this.transportService = transportService;
    }

    @GetMapping("/routes")
    public ResponseEntity<List<RouteDto>> getActiveRoutes() {
        return ResponseEntity.ok(transportService.getAllRoutes().stream().filter(RouteDto::active).toList());
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "TransitX API"));
    }
}
