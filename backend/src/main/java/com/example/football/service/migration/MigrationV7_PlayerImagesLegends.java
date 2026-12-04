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
 * Second player-photo pass. The first catalogue missed 22 real seeded
 * legends (Ronaldo Nazário, Ibrahimović, Kahn, Van Basten, Eusébio,
 * Garrincha, Di Stéfano, Puskás, Platini, Charlton, Best, Baresi,
 * Weah, Cannavaro, Eto'o, Totti, Cafu, Klose, Schweinsteiger,
 * Yaya Touré, Park Ji-sung, Nakata), so their cards rendered the
 * illustrated fallback in the Market. Their verified photos are now
 * in the catalogue. Zidane's first-pass image was a coach-era
 * tracksuit cutout and is replaced with a 2006 World Cup photo.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class MigrationV7_PlayerImagesLegends implements DataMigration {

    private static final String ZIDANE_OLD_IMAGE_MARKER = "ae7bng1586814446";

    private final PlayerTemplateRepository playerTemplateRepository;
    private final PlayerImageCatalog playerImageCatalog;

    @Override
    public int getVersion() {
        return 7;
    }

    @Override
    public String getDescription() {
        return "Backfill photos for 22 legends missed by the first catalogue and replace Zidane's coach-era image.";
    }

    @Override
    @Transactional
    public void execute() {
        List<PlayerTemplate> players = playerTemplateRepository.findAll();
        int updated = 0;
        for (PlayerTemplate player : players) {
            String current = player.getImageUrl();
            boolean missing = current == null || current.isBlank();
            boolean zidaneCoachImage = current != null && current.contains(ZIDANE_OLD_IMAGE_MARKER);
            if (!missing && !zidaneCoachImage) continue;
            String image = playerImageCatalog.imageFor(player.getName());
            if (image != null && !image.equals(current)) {
                player.setImageUrl(image);
                updated++;
            }
        }
        playerTemplateRepository.saveAll(players);
        log.info("MigrationV7: set imageUrl for {} of {} players", updated, players.size());
    }
}
