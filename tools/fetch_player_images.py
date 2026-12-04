#!/usr/bin/env python3
"""Build name -> cutout image mapping for seeded real players from TheSportsDB.

Validation: normalized name token match + nationality compatibility.
Writes playerImages.json (normalized name -> {name, image, thumb, sourceName})
and a review report for unmatched / ambiguous players.
"""
import json, re, sys, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEEDER = ROOT / "backend/src/main/java/com/example/football/service/PlayerSeeder.java"
OUT_JSON = ROOT / "frontend/src/data/playerImages.json"
OUT_BE = ROOT / "backend/src/main/resources/player-images.json"
REPORT = ROOT / "tools/player-images-report.json"
KEY = "123"

ALIASES = {
    "Pelé": "Edson Arantes do Nascimento",
    "Kaká": "Kaka",
    "Kaka": "Kaka",
    "Son Heung-min": "Heung-min Son",
    "Kim Min-jae": "Min-jae Kim",
    "Diego Maradona": "Diego Armando Maradona",
    "Lev Yashin": "Lev Yashin",
    "Rodri": "Rodri",
    "Pedri": "Pedri",
    "Gavi": "Gavi",
    "Bremer": "Bremer",
    "Raphinha": "Raphinha",
    "Vitinha": "Vitinha",
    "Ederson": "Ederson",
    "Xavi": "Xavi Hernandez",
    "Raúl": "Raul Gonzalez",
    "Pau Cubarsí": "Pau Cubarsi",
}
NAT_ALIAS = {"Korea": "South Korea", "USA": "United States", "Ivory Coast": "Côte d'Ivoire"}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("ø", "o").replace("Ø", "O").replace("đ", "d").replace("Đ", "D")
    s = re.sub(r"[^a-zA-Z0-9 ]", " ", s).lower()
    return " ".join(s.split())


def name_match(a, b):
    na, nb = norm(a), norm(b)
    if na == nb:
        return True
    ta, tb = set(na.split()), set(nb.split())
    if not ta or not tb:
        return False
    # surname + first initial agreement, or one name contains the other
    if na in nb or nb in na:
        return True
    inter = ta & tb
    return len(inter) >= max(1, min(len(ta), len(tb)) - 1) and list(ta)[-1] in tb or (len(inter) >= 2)


def fetch(name):
    url = f"https://www.thesportsdb.com/api/v1/json/{KEY}/searchplayers.php?p={urllib.parse.quote(name)}"
    req = urllib.request.Request(url, headers={"User-Agent": "FootballOnline/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    return data.get("player") or []


def main():
    text = SEEDER.read_text(encoding="utf-8")
    players = re.findall(r'new RealPlayer\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*Position\.(\w+)\)', text)
    print(f"seeded real players: {len(players)}")
    mapping, report = {}, {"matched": [], "unmatched": [], "ambiguous": []}
    seen = set()
    for name, nat, club, pos in players:
        if name in seen:
            continue
        seen.add(name)
        query = ALIASES.get(name, name)
        try:
            results = fetch(query)
        except Exception as e:
            report["unmatched"].append({"name": name, "reason": f"fetch error {e}"})
            continue
        want_nat = NAT_ALIAS.get(nat, nat)
        cands = []
        for p in results:
            if not name_match(query, p.get("strPlayer", "")) and not name_match(name, p.get("strPlayer", "")):
                continue
            nat_ok = norm(p.get("strNationality", "")) == norm(want_nat) or norm(nat) == norm(p.get("strNationality", ""))
            cands.append((nat_ok, p))
        cands.sort(key=lambda x: (x[0], bool(x[1].get("strCutout"))), reverse=True)
        if not cands:
            report["unmatched"].append({"name": name, "nat": nat, "club": club,
                                         "results": [p.get("strPlayer") for p in results[:3]]})
            continue
        nat_ok, best = cands[0]
        img = best.get("strCutout") or best.get("strThumb")
        if not img:
            report["unmatched"].append({"name": name, "reason": "no image", "found": best.get("strPlayer")})
            continue
        entry = {"name": name, "image": img, "thumb": best.get("strThumb"),
                 "sourceName": best.get("strPlayer"), "sourceTeam": best.get("strTeam"),
                 "natMatch": bool(nat_ok)}
        mapping[norm(name)] = entry
        report["matched"].append(entry)
        if not nat_ok:
            report["ambiguous"].append(entry)
        time.sleep(0.35)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_BE.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(mapping, ensure_ascii=False, indent=1, sort_keys=True)
    OUT_JSON.write_text(payload, encoding="utf-8")
    OUT_BE.write_text(payload, encoding="utf-8")
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"matched {len(mapping)} / {len(seen)}; unmatched {len(report['unmatched'])}; ambiguous {len(report['ambiguous'])}")
    for u in report["unmatched"]:
        print("UNMATCHED:", u)


if __name__ == "__main__":
    main()
