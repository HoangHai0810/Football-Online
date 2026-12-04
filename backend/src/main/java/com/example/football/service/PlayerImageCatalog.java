package com.example.football.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.text.Normalizer;
import java.util.HashMap;
import java.util.Map;

/**
 * Verified player-photo catalogue (player-images.json on the classpath).
 * Keys are normalized player names; values hold the cutout/photo URL
 * resolved from TheSportsDB (Wikipedia for two players without a cutout).
 * The same file ships in the frontend as an offline fallback.
 */
@Component
@Slf4j
public class PlayerImageCatalog {

    private final Map<String, String> imageByNormalizedName = new HashMap<>();

    @PostConstruct
    public void load() {
        try (InputStream in = new ClassPathResource("player-images.json").getInputStream()) {
            Map<String, Map<String, Object>> raw = new ObjectMapper().readValue(in, new TypeReference<Map<String, Map<String, Object>>>() {});
            raw.forEach((key, entry) -> {
                Object image = entry.get("image");
                if (image instanceof String url && !url.isBlank()) {
                    imageByNormalizedName.put(key, url);
                }
            });
            log.info("PlayerImageCatalog: loaded {} player images", imageByNormalizedName.size());
        } catch (Exception e) {
            log.warn("PlayerImageCatalog: could not load player-images.json: {}", e.getMessage());
        }
    }

    public String imageFor(String playerName) {
        if (playerName == null) return null;
        return imageByNormalizedName.get(normalize(playerName));
    }

    public static String normalize(String s) {
        if (s == null) return "";
        String stripped = Normalizer.normalize(s, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace("ø", "o").replace("Ø", "O")
                .replaceAll("[^a-zA-Z0-9 ]", " ")
                .toLowerCase();
        return stripped.replaceAll("\\s+", " ").trim();
    }
}
