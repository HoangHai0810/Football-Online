package com.example.football.service.migration;

import com.example.football.entity.PlayerTemplate;
import com.example.football.repository.PlayerTemplateRepository;
import com.example.football.service.PlayerImageCatalog;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Backfills PlayerTemplate.imageUrl for existing rows from the verified
 * player-photo catalogue (TheSportsDB cutouts). Players without a verified
 * photo keep a null imageUrl and the frontend renders its illustrated
 * fallback portrait.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class MigrationV6_PlayerImages implements DataMigration {

    private final PlayerTemplateRepository playerTemplateRepository;
    private final PlayerImageCatalog playerImageCatalog;

    @Override
    public int getVersion() {
        return 6;
    }

    @Override
    public String getDescription() {
        return "Backfill player photo URLs (imageUrl) from the verified TheSportsDB cutout catalogue.";
    }

    @Override
    @Transactional
    public void execute() {
        List<PlayerTemplate> players = playerTemplateRepository.findAll();
        int updated = 0;
        for (PlayerTemplate player : players) {
            if (player.getImageUrl() != null && !player.getImageUrl().isBlank()) continue;
            String image = playerImageCatalog.imageFor(player.getName());
            if (image != null) {
                player.setImageUrl(image);
                updated++;
            }
        }
        playerTemplateRepository.saveAll(players);
        log.info("MigrationV6: backfilled imageUrl for {} of {} players", updated, players.size());
    }
}
