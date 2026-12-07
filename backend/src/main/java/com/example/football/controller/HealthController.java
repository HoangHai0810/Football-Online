package com.example.football.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    // Liveness probe for external keep-alive pings. Must stay free of
    // database access so Neon compute can still scale to zero.
    @GetMapping("/health")
    public String health() {
        return "ok";
    }
}
