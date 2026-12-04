// Minimal mock of the Football Online backend for visual QA only.
// Serves realistic sample data so every screen renders with real cards/photos.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const images = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend/src/data/playerImages.json'), 'utf8'));
const norm = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/[^a-zA-Z0-9 ]/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
const img = (name) => images[norm(name)]?.image || null;

let id = 0;
const P = (name, position, ovr, season, nationality, club, stats = {}) => ({
  id: ++id, name, position, ovr, season, nationality, club,
  age: 24 + (id % 12), height: 172 + (id % 22), weight: 66 + (id % 24),
  bodyType: 'MEDIUM', attackingWorkRate: 'HIGH', defensiveWorkRate: 'MEDIUM',
  traits: ['Finesse Shot', 'Speed Dribbler'],
  pace: stats[0] ?? Math.min(99, ovr - 2), shooting: stats[1] ?? Math.min(99, ovr - 6),
  passing: stats[2] ?? Math.min(99, ovr - 4), dribbling: stats[3] ?? Math.min(99, ovr - 3),
  defending: stats[4] ?? Math.max(30, ovr - 38), physical: stats[5] ?? Math.min(99, ovr - 8),
  diving: position === 'GK' ? ovr + 2 : null, reflexes: position === 'GK' ? ovr + 3 : null,
  handling: position === 'GK' ? ovr : null, gkPositioning: position === 'GK' ? ovr - 1 : null,
  kicking: position === 'GK' ? ovr - 4 : null,
  imageUrl: img(name),
});

const PLAYERS = [
  P('Pelé', 'CF', 108, 'ICON', 'Brazil', 'Santos', [96, 97, 92, 96, 60, 80]),
  P('Lionel Messi', 'RW', 105, 'ICON', 'Argentina', 'Inter Miami', [92, 95, 96, 97, 35, 68]),
  P('Cristiano Ronaldo', 'ST', 104, 'ICON', 'Portugal', 'Al Nassr', [93, 97, 84, 90, 35, 84]),
  P('Kylian Mbappé', 'ST', 97, 'TOTY', 'France', 'Real Madrid', [99, 94, 88, 95, 36, 82]),
  P('Erling Haaland', 'ST', 96, 'TOTY', 'Norway', 'Man City', [94, 97, 72, 84, 45, 92]),
  P('Kevin De Bruyne', 'CAM', 93, 'LIVE', 'Belgium', 'Man City', [74, 88, 97, 92, 62, 78]),
  P('Virgil van Dijk', 'CB', 92, 'LIVE', 'Netherlands', 'Liverpool', [78, 60, 80, 72, 94, 90]),
  P('Thibaut Courtois', 'GK', 91, 'LIVE', 'Belgium', 'Real Madrid'),
  P('Mohamed Salah', 'RW', 91, 'LIVE', 'Egypt', 'Liverpool', [90, 88, 86, 90, 45, 76]),
  P('Jude Bellingham', 'CAM', 91, 'LIVE', 'England', 'Real Madrid', [82, 86, 86, 88, 78, 84]),
  P('Vinícius Júnior', 'LW', 90, 'LIVE', 'Brazil', 'Real Madrid', [96, 84, 82, 94, 32, 70]),
  P('Rodri', 'CDM', 90, 'LIVE', 'Spain', 'Man City', [64, 74, 88, 82, 88, 86]),
  P('Trent Alexander-Arnold', 'RB', 89, 'BASE', 'England', 'Liverpool', [76, 68, 94, 82, 82, 72]),
  P('Khvicha Kvaratskhelia', 'LW', 89, 'BASE', 'Georgia', 'Napoli', [92, 82, 84, 94, 36, 70]),
  P('Alphonso Davies', 'LB', 86, 'BASE', 'Canada', 'Bayern Munich', [97, 68, 80, 86, 78, 72]),
  P('Marc-André ter Stegen', 'GK', 89, 'BASE', 'Germany', 'FC Barcelona'),
  P('Son Heung-min', 'LW', 88, 'BASE', 'Korea', 'Tottenham', [90, 88, 82, 88, 42, 74]),
  P('Bukayo Saka', 'RW', 88, 'BASE', 'England', 'Arsenal', [88, 82, 84, 90, 48, 70]),
  P('Rúben Dias', 'CB', 88, 'BASE', 'Portugal', 'Man City', [62, 42, 68, 58, 90, 88]),
  P('Federico Valverde', 'CM', 88, 'BASE', 'Uruguay', 'Real Madrid', [88, 80, 86, 84, 80, 84]),
  P('Lamine Yamal', 'RW', 89, 'TOTS', 'Spain', 'FC Barcelona', [92, 84, 86, 95, 30, 62]),
  P('Florian Wirtz', 'CAM', 88, 'HERO', 'Germany', 'Bayer Leverkusen', [82, 82, 90, 92, 48, 66]),
  P('James Adams', 'CM', 76, 'BASE', 'England', 'Liverpool'),
  P('Lucas Wright', 'ST', 74, 'BASE', 'France', 'PSG'),
  P('Tom Mitchell', 'CB', 72, 'BASE', 'Germany', 'Dortmund'),
  P('Oliver Carter', 'GK', 71, 'BASE', 'Spain', 'FC Barcelona'),
  P('Noah Phillips', 'LW', 68, 'BASE', 'Brazil', 'Arsenal'),
  P('Liam Campbell', 'RB', 66, 'BASE', 'England', 'Man Utd'),
  P('Ethan Parker', 'CAM', 79, 'BASE', 'Argentina', 'Inter Milan'),
  P('Mason Turner', 'CDM', 77, 'BASE', 'Netherlands', 'Ajax'),
  P('Jack Collins', 'ST', 82, 'BASE', 'Portugal', 'AC Milan'),
  P('William Edwards', 'LB', 75, 'BASE', 'Italy', 'Juventus'),
];

const byName = Object.fromEntries(PLAYERS.map((p) => [p.name, p]));
const STARTERS = ['Thibaut Courtois', 'Alphonso Davies', 'Virgil van Dijk', 'Rúben Dias', 'Trent Alexander-Arnold',
  'Federico Valverde', 'Rodri', 'Jude Bellingham', 'Vinícius Júnior', 'Kylian Mbappé', 'Mohamed Salah'];
const BENCH = ['Marc-André ter Stegen', 'Son Heung-min', 'Bukayo Saka', 'Kevin De Bruyne', 'Lamine Yamal',
  'James Adams', 'Lucas Wright', 'Tom Mitchell', 'Oliver Carter', 'Noah Phillips', 'Liam Campbell', 'Ethan Parker', 'Mason Turner', 'Jack Collins', 'William Edwards'];

let cardId = 100;
const CARDS = [...STARTERS, ...BENCH].map((name, i) => ({
  id: ++cardId,
  upgradeLevel: i % 5 === 0 ? 6 : i % 3 === 0 ? 3 : 1,
  effectiveOvr: byName[name].ovr + (i % 5 === 0 ? 8 : i % 3 === 0 ? 2 : 0),
  template: byName[name],
}));
const lineup = {};
STARTERS.forEach((name, slot) => { lineup[slot] = CARDS.find((c) => c.template.name === name).id; });

const USER = { id: 1, username: 'qa_manager', email: 'qa@example.com', coins: 1250000, clubName: 'Saigon Rovers FC' };
const FIXTURE = {
  id: 7, matchWeek: 12, tournamentId: 1, tournamentName: 'Professional League',
  homeIsUser: true, awayIsUser: false,
  homeAiClub: { name: 'Saigon Rovers FC', baseOvr: 84 }, awayAiClub: { name: 'Northgate United', baseOvr: 81 },
};
const TOURNAMENTS = [
  { id: 1, name: 'Professional League', type: 'LEAGUE', currentWeek: 12, totalWeeks: 38, status: 'IN_PROGRESS' },
  { id: 2, name: 'Grand Victory Cup', type: 'CUP', currentWeek: 12, totalWeeks: 32, status: 'IN_PROGRESS' },
  { id: 3, name: 'Inter-Continental Champions Cup', type: 'CONTINENTAL', currentWeek: 12, totalWeeks: 28, status: 'IN_PROGRESS' },
];
const MISSIONS = [
  ['Win 2 Matches', 'WIN_MATCH', 2, 2, 6500, true, false],
  ['Open 3 Packs', 'OPEN_PACK', 3, 1, 8000, false, false],
  ['Upgrade 1 Player', 'UPGRADE_PLAYER', 1, 1, 4000, true, true],
  ['Play 5 Matches', 'PLAY_MATCH', 5, 3, 9000, false, false],
  ['Collect a Star Player (85+ OVR)', 'COLLECT_STAR_PLAYER', 1, 0, 0, false, false],
  ['Daily Login Bonus', 'LOGIN_DAILY', 1, 1, 5000, true, false],
].map(([description, type, target, current, coins, completed, claimed], i) => ({
  id: i + 1, currentAmount: current, completed, claimed,
  mission: { id: i + 1, description, type, targetAmount: target, rewardCoins: coins, rewardPackId: type === 'COLLECT_STAR_PLAYER' ? 'premium' : null, rewardLuckyBp: type === 'COLLECT_STAR_PLAYER' },
}));

const send = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' });
  res.end(JSON.stringify(data));
};

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 200, {});
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  if (p === '/api/auth/register') return send(res, 200, { message: 'ok' });
  if (p === '/api/auth/login') return send(res, 200, { token: 'qa-token', ...USER });
  if (p === '/api/users/me') return send(res, 200, USER);
  if (p === '/api/users/stats') return send(res, 200, { coins: 1250000, teamOvr: 84, totalCards: 126, rank: '#3' });
  if (p === '/api/career/next-fixture') return send(res, 200, FIXTURE);
  if (p === '/api/career/state') return send(res, 200, { currentSeason: 2, tier: 1, currentWeek: 12 });
  if (p.startsWith('/api/cards/user/')) return send(res, 200, CARDS);
  if (p === '/api/squad') return send(res, 200, { formation: '4-3-3', lineupJson: JSON.stringify(lineup) });
  if (p === '/api/templates') {
    const season = url.searchParams.get('season'); const pos = url.searchParams.get('pos');
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const min = Number(url.searchParams.get('minOvr') || 0); const max = Number(url.searchParams.get('maxOvr') || 999);
    let rows = PLAYERS.filter((x) => (!season || x.season === season) && (!pos || x.position === pos)
      && x.ovr >= min && x.ovr <= max && (!search || x.name.toLowerCase().includes(search) || x.nationality.toLowerCase().includes(search)));
    rows.sort((a, b) => b.ovr - a.ovr);
    return send(res, 200, { content: rows, last: true, totalElements: rows.length });
  }
  if (p === '/api/inventory') return send(res, 200, [{ id: 1, packId: 'premium', quantity: 2 }, { id: 2, packId: 'starter', quantity: 1 }]);
  if (p === '/api/missions') return send(res, 200, MISSIONS);
  if (p === '/api/career/tournaments') return send(res, 200, TOURNAMENTS);
  if (p === '/api/career/trophies') return send(res, 200, [
    { id: 1, tournamentName: 'Professional League', seasonIndex: 1, rank: 'WINNER', wonAt: '2026-11-01' },
    { id: 2, tournamentName: 'Grand Victory Cup', seasonIndex: 1, rank: 'RUNNER_UP', wonAt: '2026-11-20' },
  ]);
  if (p.startsWith('/api/career/standings/')) return send(res, 200, []);
  if (p.startsWith('/api/career/fixtures/')) return send(res, 200, []);
  if (p.includes('/stats/')) return send(res, 200, []);
  if (p.startsWith('/api/cards/open-pack')) return send(res, 200, { card: CARDS[3], template: byName['Kylian Mbappé'], upgradeLevel: 3 });
  if (p.startsWith('/api/cards/')) return send(res, 200, { message: 'ok' });
  if (p.startsWith('/api/payments/')) return send(res, 200, { checkoutUrl: 'http://localhost:3000/dashboard?payment_success=true' });
  return send(res, 200, {});
}).listen(8080, () => console.log('mock api on :8080'));
