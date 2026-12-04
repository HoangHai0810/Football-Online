import React, { useState } from 'react';
import { motion } from 'framer-motion';
import playerImages from '../data/playerImages.json';

/* Matchday player card.
   Tier rule: season tiers Live / TOTY / Icon win over the OVR tiers
   Bronze (<70) / Silver (70-79) / Gold (80+) used for BASE.
   Extra backend seasons (TOTS, HERO, WORLD_CUP, CHAMPIONS_LEAGUE) have no
   design tier yet — they map to the nearest Matchday treatment below and are
   listed in the design feedback report. */

const SEASON_TIER = {
  ICON: 't-icon',
  TOTY: 't-toty',
  LIVE: 't-live',
  TOTS: 't-tots',
  HERO: 't-hero',
  WORLD_CUP: 't-wc',
  CHAMPIONS_LEAGUE: 't-ucl',
};

export const tierClassFor = (player) => {
  if (!player) return 't-bronze';
  if (SEASON_TIER[player.season]) return SEASON_TIER[player.season];
  const ovr = player.ovr || 0;
  if (ovr >= 80) return ''; // gold is the default .pc treatment
  if (ovr >= 70) return 't-silver';
  return 't-bronze';
};

export const getStatBonus = (level) => {
  switch (level) {
    case 2: return 1;
    case 3: return 2;
    case 4: return 4;
    case 5: return 6;
    case 6: return 8;
    case 7: return 11;
    case 8: return 15;
    case 9: return 18;
    case 10: return 21;
    default: return 0;
  }
};

const NAT_CODES = {
  Argentina: 'ARG', Portugal: 'POR', Brazil: 'BRA', France: 'FRA', Germany: 'GER',
  Spain: 'ESP', England: 'ENG', Italy: 'ITA', Netherlands: 'NED', Belgium: 'BEL',
  Croatia: 'CRO', Uruguay: 'URU', Colombia: 'COL', Senegal: 'SEN', Egypt: 'EGY',
  Poland: 'POL', Serbia: 'SRB', Korea: 'KOR', 'South Korea': 'KOR', Japan: 'JPN',
  USA: 'USA', 'United States': 'USA', Norway: 'NOR', Sweden: 'SWE', Denmark: 'DEN',
  Morocco: 'MAR', Algeria: 'ALG', Mexico: 'MEX', Canada: 'CAN', Wales: 'WAL',
  Scotland: 'SCO', Switzerland: 'SUI', Austria: 'AUT', 'Ivory Coast': 'CIV',
  Cameroon: 'CMR', Ghana: 'GHA', Nigeria: 'NGA', Mali: 'MLI', Ecuador: 'ECU',
  Chile: 'CHI', Peru: 'PER', Turkey: 'TUR', Greece: 'GRE', 'Czech Republic': 'CZE',
  Ukraine: 'UKR', Russia: 'RUS', Slovenia: 'SVN', Slovakia: 'SVK', Hungary: 'HUN',
  Georgia: 'GEO', Guinea: 'GUI', Ireland: 'IRL', Jamaica: 'JAM', Vietnam: 'VIE',
};

export const natCode = (nationality) => {
  if (!nationality) return null;
  if (NAT_CODES[nationality]) return NAT_CODES[nationality];
  const clean = nationality.replace(/[^A-Za-z ]/g, '').trim();
  return clean ? clean.slice(0, 3).toUpperCase() : null;
};

const NAME_EXCEPTIONS = {
  'Vinícius Júnior': 'VINÍCIUS JR',
  'Son Heung-min': 'SON',
  'Kim Min-jae': 'KIM',
  'Trent Alexander-Arnold': 'ALEXANDER-ARNOLD',
  'Marc-André ter Stegen': 'TER STEGEN',
  'Virgil van Dijk': 'VAN DIJK',
  'Kevin De Bruyne': 'DE BRUYNE',
  'Diogo Jota': 'DIOGO JOTA',
  'Gabriel Jesus': 'GABRIEL JESUS',
};

export const displayName = (name) => {
  if (!name) return '';
  if (NAME_EXCEPTIONS[name]) return NAME_EXCEPTIONS[name];
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].toUpperCase();
  const last = parts[parts.length - 1];
  if (['Júnior', 'Junior', 'Filho', 'Neto'].includes(last) && parts.length >= 2) {
    return `${parts[parts.length - 2]} ${last}`.toUpperCase();
  }
  if (['van', 'de', 'ter', 'dos', 'da', 'di'].includes(parts[parts.length - 2]?.toLowerCase())) {
    return `${parts[parts.length - 2]} ${last}`.toUpperCase();
  }
  return last.toUpperCase();
};

const normName = (s) =>
  (s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/g, 'o')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const playerImageUrl = (player) => playerImageInfo(player)?.url || null;

export const playerImageInfo = (player) => {
  if (!player) return null;
  const tpl = player.template || player;
  if (tpl.imageUrl) return { url: tpl.imageUrl, photo: false };
  const hit = playerImages[normName(tpl.name)];
  return hit?.image ? { url: hit.image, photo: !!hit.photo } : null;
};

/* Deterministic illustrated portrait for players without a real photo
   (the fictional seeded players). Skin/hair/kit vary by name hash and club. */
const SKIN = ['#F2C9A0', '#E0AC82', '#C68642', '#8D5524', '#5C3A21'];
const HAIR = ['#1A120B', '#2E1F14', '#4A2F1B', '#6B4A2A', '#111111', '#3B3B3B'];
const CLUB_KIT = {
  'Real Madrid': ['#F5F5F5', '#C6F432'], 'Man City': ['#6CABDD', '#FFFFFF'],
  Liverpool: ['#C8102E', '#FFFFFF'], 'FC Barcelona': ['#A50044', '#004D98'],
  Barcelona: ['#A50044', '#004D98'], 'Bayern Munich': ['#DC052D', '#FFFFFF'],
  PSG: ['#004170', '#DA291C'], Arsenal: ['#EF0107', '#FFFFFF'],
  'Inter Milan': ['#0068A8', '#111111'], 'AC Milan': ['#8A0E14', '#111111'],
  'Man Utd': ['#DA291C', '#FBE122'], Chelsea: ['#034694', '#FFFFFF'],
  Dortmund: ['#FDE100', '#111111'], Ajax: ['#D2122E', '#FFFFFF'],
  Santos: ['#F5F5F5', '#111111'], Napoli: ['#12A0D7', '#FFFFFF'],
  Juventus: ['#2B2B2B', '#FFFFFF'], Tottenham: ['#132257', '#FFFFFF'],
  Newcastle: ['#241F20', '#FFFFFF'], 'Atletico Madrid': ['#CB3524', '#FFFFFF'],
  'Bayer Leverkusen': ['#E32221', '#111111'], 'RB Leipzig': ['#DD0741', '#FFFFFF'],
  'Aston Villa': ['#670E36', '#95BFE5'], 'Orlando City': ['#61259E', '#FFFFFF'],
  'Dynamo Moscow': ['#2E6DB4', '#FFFFFF'], 'Inter Miami': ['#F5B6CD', '#111111'],
  'Al Nassr': ['#FDE100', '#004B8D'],
};

const hashOf = (s) => {
  let h = 0;
  for (let i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

const IllustratedPortrait = ({ player }) => {
  const h = hashOf(player.name || '?');
  const skin = SKIN[h % SKIN.length];
  const hair = HAIR[(h >> 3) % HAIR.length];
  const hairStyle = (h >> 5) % 3;
  const [kit, trim] = player.position === 'GK'
    ? ['#C6F432', '#0B1A00']
    : (CLUB_KIT[player.club] || ['#1A3427', '#C6F432']);
  return (
    <svg className="pc-fig" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M8 100c3-30 20-44 42-44s39 14 42 44z" fill={kit} />
      <path d="M38 58h24l-4 10H42z" fill={trim} opacity="0.85" />
      <path d="M8 100c3-30 20-44 42-44v44z" fill="#000" opacity="0.10" />
      <rect x="43" y="44" width="14" height="14" rx="4" fill={skin} />
      <circle cx="50" cy="34" r="17" fill={skin} />
      {hairStyle === 0 && <path d="M33 32a17 17 0 0 1 34 0l-2-8a19 19 0 0 0-30 0z" fill={hair} />}
      {hairStyle === 1 && <path d="M32 36a18 18 0 0 1 36 0c-6-7-12-9-18-9s-12 2-18 9z" fill={hair} />}
      {hairStyle === 2 && <circle cx="50" cy="24" r="10" fill={hair} />}
      <circle cx="44" cy="36" r="1.6" fill="#14100C" />
      <circle cx="56" cy="36" r="1.6" fill="#14100C" />
      <path d="M45 44c3 2 7 2 10 0" stroke="#14100C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

const SIZES = { large: 260, medium: 200, small: 140, mini: 84 };

/** Round player thumbnail for list rows; falls back to initials if the photo fails. */
export const PlayerThumb = ({ player, size = 48 }) => {
  const [failed, setFailed] = useState(false);
  const url = failed ? null : playerImageUrl(player);
  if (url) {
    return <img className="player-thumb" style={{ width: size, height: size }} src={url} alt="" loading="lazy" onError={() => setFailed(true)} />;
  }
  const initials = (player?.name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="player-thumb" style={{ width: size, height: size, display: 'grid', placeItems: 'center', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: size * 0.36 }}>
      {initials}
    </div>
  );
};

const PlayerCard = ({
  player,
  size = 'medium',
  onClick,
  upgradeLevel = 0,
  showPurpleAura = false,
  isFlickeringPurple = false,
  isPenalty = false,
  effectiveOvrOverride = null,
  isStarter = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  if (!player) return null;

  const w = SIZES[size] || SIZES.medium;
  const mini = size === 'mini';
  const bonus = getStatBonus(upgradeLevel);
  const effectiveOvr = effectiveOvrOverride !== null ? effectiveOvrOverride : (player.ovr || 0) + bonus;
  const imgInfo = imgFailed ? null : playerImageInfo(player);
  const img = imgInfo?.url || null;
  const nat = natCode(player.nationality);
  const celebration = showPurpleAura || isFlickeringPurple;

  const stats = player.position === 'GK'
    ? [
        { label: 'DIV', value: (player.diving ?? player.ovr ?? 70) + bonus },
        { label: 'HAN', value: (player.handling ?? player.ovr ?? 70) + bonus },
        { label: 'KIC', value: (player.kicking ?? player.ovr ?? 70) + bonus },
        { label: 'REF', value: (player.reflexes ?? player.ovr ?? 70) + bonus },
        { label: 'SPD', value: (player.pace ?? 45) + bonus },
        { label: 'POS', value: (player.gkPositioning ?? player.ovr ?? 70) + bonus },
      ]
    : [
        { label: 'PAC', value: (player.pace || 70) + bonus },
        { label: 'SHO', value: (player.shooting || 70) + bonus },
        { label: 'PAS', value: (player.passing || 70) + bonus },
        { label: 'DRI', value: (player.dribbling || 70) + bonus },
        { label: 'DEF', value: (player.defending || 70) + bonus },
        { label: 'PHY', value: (player.physical || 70) + bonus },
      ];

  return (
    <motion.div
      className={`pc ${tierClassFor(player)}${isPenalty ? ' pc-penalty' : ''}${celebration ? ' pc-celebrate' : ''}`}
      style={{ '--w': `${w}px`, cursor: onClick ? 'pointer' : 'default' }}
      whileHover={!mini ? { y: -6 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      onClick={onClick}
      title={player.name}
    >
      <div className="pc-top">
        <div className="pc-ovr">{effectiveOvr}</div>
        <div className="pc-pos">{player.position || '—'}</div>
        {nat && !mini && <div className="pc-nat">{nat}</div>}
      </div>

      {upgradeLevel > 0 && <div className="pc-lv">+{upgradeLevel}</div>}
      {isStarter && !mini && <div className="pc-starter">XI</div>}
      {isPenalty && <div className="pc-pen">OFF POS</div>}

      {img ? (
        <img
          className={`pc-photo${imgInfo.photo ? ' pc-photo-cover' : ''}`}
          src={img}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <IllustratedPortrait player={player} />
      )}

      <div className="pc-name">{displayName(player.name)}</div>
      {!mini && (
        <>
          <div className="pc-line" />
          <div className={`pc-stats${stats.some((s) => (s.value ?? 0) >= 100) ? ' pc-stats-wide' : ''}`}>
            {stats.map((s) => (
              <span key={s.label}><b>{s.value ?? '—'}</b>{s.label}</span>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default PlayerCard;
