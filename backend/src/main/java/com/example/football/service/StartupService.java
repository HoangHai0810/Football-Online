package com.example.football.service;

import com.example.football.entity.*;
import com.example.football.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StartupService {

    private final PlayerTemplateRepository playerTemplateRepository;
    private final PlayerCardRepository playerCardRepository;
    private final SquadFormationRepository squadFormationRepository;
    private final UserCareerRepository userCareerRepository;
    private final SeasonGeneratorService seasonGeneratorService;

    @Transactional
    public void initializeNewUser(Users user) {
        initializeStarterSquadIfMissing(user);
        initializeCareerIfMissing(user);
    }

    @Transactional(readOnly = true)
    public boolean needsStarterSquad(Users user) {
        return playerCardRepository.findByOwnerId(user.getId()).isEmpty();
    }

    private void initializeStarterSquadIfMissing(Users user) {
        List<PlayerCard> existingCards = playerCardRepository.findByOwnerId(user.getId());
        if (!existingCards.isEmpty()) {
            initializeFormationIfMissing(user, existingCards);
            return;
        }

        List<PlayerTemplate> templates = playerTemplateRepository.findAll();
        List<PlayerTemplate> pool = templates.stream()
                .filter(p -> p.getOvr() >= 60 && p.getOvr() <= 80)
                .collect(Collectors.toList());
        Collections.shuffle(pool);

        // Pick one starter per 4-3-3 slot in slot order (the same order
        // the frontend pitch uses), preferring an exact position match,
        // then the same position group, so a new club does not start
        // with every player out of position.
        List<PlayerTemplate> selectedStarters = new ArrayList<>();
        Set<Long> usedIds = new HashSet<>();
        for (String slotPos : STARTER_SLOTS_433) {
            PlayerTemplate pick = pickForSlot(pool, slotPos, usedIds);
            if (pick != null) {
                selectedStarters.add(pick);
                usedIds.add(pick.getId());
            }
        }
        if (selectedStarters.size() < 11) {
            for (PlayerTemplate p : pool) {
                if (selectedStarters.size() >= 11) break;
                if (usedIds.add(p.getId())) selectedStarters.add(p);
            }
        }

        List<PlayerCard> cards = new ArrayList<>();
        for (PlayerTemplate template : selectedStarters) {
            cards.add(playerCardRepository.save(PlayerCard.builder()
                    .owner(user)
                    .template(template)
                    .upgradeLevel(1)
                    .build()));
        }

        initializeFormationIfMissing(user, cards);
    }

    // 4-3-3 slot positions in pitch order; index i of the starter
    // list lands in lineup slot i.
    private static final List<String> STARTER_SLOTS_433 = List.of(
            "GK", "LB", "CB", "CB", "RB", "CM", "CDM", "CM", "LW", "ST", "RW");

    private static final Map<String, Set<String>> POSITION_GROUPS = Map.of(
            "GK", Set.of("GK"),
            "DEF", Set.of("LB", "CB", "RB", "LWB", "RWB"),
            "MID", Set.of("CDM", "CM", "CAM", "LM", "RM"),
            "FWD", Set.of("LW", "RW", "ST", "CF", "LF", "RF"));

    private static String groupOf(String pos) {
        if (pos == null) return "";
        for (Map.Entry<String, Set<String>> e : POSITION_GROUPS.entrySet()) {
            if (e.getValue().contains(pos)) return e.getKey();
        }
        return "";
    }

    private static PlayerTemplate pickForSlot(List<PlayerTemplate> pool, String slotPos, Set<Long> usedIds) {
        PlayerTemplate groupFallback = null;
        for (PlayerTemplate p : pool) {
            if (usedIds.contains(p.getId())) continue;
            String pos = p.getPosition() != null ? p.getPosition().name() : null;
            if (slotPos.equals(pos)) return p;
            if (groupFallback == null && groupOf(slotPos).equals(groupOf(pos))) {
                groupFallback = p;
            }
        }
        return groupFallback;
    }

    private void initializeFormationIfMissing(Users user, List<PlayerCard> cards) {
        if (squadFormationRepository.findFirstByUserOrderByIdDesc(user).isPresent()) {
            return;
        }

        Map<String, Long> lineup = new HashMap<>();

        for (int i = 0; i < cards.size(); i++) {
            if (i < 11) {
                lineup.put(String.valueOf(i), cards.get(i).getId());
            }
        }

        try {
            tools.jackson.databind.ObjectMapper mapper = new tools.jackson.databind.ObjectMapper();
            String lineupJson = mapper.writeValueAsString(lineup);
            
            squadFormationRepository.save(SquadFormation.builder()
                    .user(user)
                    .formation("4-3-3")
                    .lineupJson(lineupJson)
                    .build());
        } catch (Exception e) {

        }
    }

    private void initializeCareerIfMissing(Users user) {
        if (userCareerRepository.findFirstByUserOrderByIdDesc(user).isPresent()) {
            return;
        }
        seasonGeneratorService.createNewSeason(user);
    }
}
