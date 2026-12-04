package com.example.football.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;

import java.util.ArrayList;
import java.util.List;

@Component
public class TheSportsDbClient implements FootballDataClient {

    private final RestTemplate restTemplate;
    // The legacy free key "3" was permanently disabled by TheSportsDB (verified 2026-12-04);
    // "123" is their public test key. Set THESPORTSDB_API_KEY for a premium key in production.
    private static final String API_KEY = System.getenv().getOrDefault("THESPORTSDB_API_KEY", "123");
    private static final String API_URL = "https://www.thesportsdb.com/api/v1/json/" + API_KEY + "/searchplayers.php?t={teamName}";

    public TheSportsDbClient() {
        this.restTemplate = new RestTemplate();
    }

    @Override
    public List<ExternalPlayerDto> fetchPlayersByTeam(String teamName) {
        try {
            ResponseEntity<TheSportsDbResponse> response = restTemplate.getForEntity(API_URL, TheSportsDbResponse.class, teamName);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody().player != null ? response.getBody().player : new ArrayList<>();
            }
        } catch (Exception e) {
            System.err.println("Error fetching players for team " + teamName + ": " + e.getMessage());
        }
        return new ArrayList<>();
    }

    private static class TheSportsDbResponse {
        public List<ExternalPlayerDto> player;
    }
}
