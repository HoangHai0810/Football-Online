#!/usr/bin/env python3
"""Fetch images for real seeded legends missing from the catalogue.

For each target: TheSportsDB search (key 123) with nationality check,
preferring cutout; fallback to the Wikipedia REST summary thumbnail
(photo mode). Writes additions to /tmp/legend_images.json and prints
a redacted summary (name, source, image kind). URLs are public image
links, printed in full for review.
"""
import json, sys, unicodedata, urllib.parse, urllib.request

TSDB = "https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p="
WIKI = "https://en.wikipedia.org/api/rest_v1/page/summary/"
UA = {"User-Agent": "FootballOnlineQA/1.0 (image catalogue maintenance)"}

TARGETS = [
    ("Ronaldo Nazário", "Brazil", ["Ronaldo Nazario", "Ronaldo"]),
    ("Zlatan Ibrahimović", "Sweden", ["Zlatan Ibrahimovic"]),
    ("Alfredo Di Stéfano", "Spain", ["Alfredo Di Stefano"]),
    ("Ferenc Puskás", "Hungary", ["Ferenc Puskas"]),
    ("Eusébio", "Portugal", ["Eusebio"]),
    ("Garrincha", "Brazil", ["Garrincha"]),
    ("Marco van Basten", "Netherlands", ["Marco van Basten"]),
    ("Oliver Kahn", "Germany", ["Oliver Kahn"]),
    ("Michel Platini", "France", ["Michel Platini"]),
    ("Bobby Charlton", "England", ["Bobby Charlton"]),
    ("George Best", "Northern Ireland", ["George Best"]),
    ("Franco Baresi", "Italy", ["Franco Baresi"]),
    ("George Weah", "Liberia", ["George Weah"]),
    ("Fabio Cannavaro", "Italy", ["Fabio Cannavaro"]),
    ("Samuel Eto'o", "Cameroon", ["Samuel Eto'o", "Samuel Etoo"]),
    ("Francesco Totti", "Italy", ["Francesco Totti"]),
    ("Cafu", "Brazil", ["Cafu"]),
    ("Miroslav Klose", "Germany", ["Miroslav Klose"]),
    ("Bastian Schweinsteiger", "Germany", ["Bastian Schweinsteiger"]),
    ("Yaya Touré", "Ivory Coast", ["Yaya Toure"]),
    ("Park Ji-sung", "South Korea", ["Park Ji-sung", "Ji-Sung Park"]),
    ("Hidetoshi Nakata", "Japan", ["Hidetoshi Nakata"]),
]

def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return s.lower().replace("ø", "o")

def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

def tsdb_image(queries, nationality):
    for q in queries:
        try:
            d = get_json(TSDB + urllib.parse.quote(q))
        except Exception:
            continue
        players = d.get("player") or []
        for p in players:
            if (p.get("strSport") or "Soccer") != "Soccer":
                continue
            nat = p.get("strNationality") or ""
            if norm(nat) != norm(nationality):
                continue
            if p.get("strCutout"):
                return {"url": p["strCutout"], "photo": False, "src": "tsdb-cutout", "matched": p.get("strPlayer")}
            if p.get("strThumb"):
                return {"url": p["strThumb"], "photo": True, "src": "tsdb-thumb", "matched": p.get("strPlayer")}
    return None

def wiki_image(title):
    try:
        d = get_json(WIKI + urllib.parse.quote(title.replace(" ", "_")))
    except Exception:
        return None
    thumb = (d.get("thumbnail") or {}).get("source")
    orig = (d.get("originalimage") or {}).get("source")
    url = thumb or orig
    if url:
        return {"url": url, "photo": True, "src": "wikipedia", "matched": d.get("title")}
    return None

def main():
    out = {}
    for name, nat, queries in TARGETS:
        hit = tsdb_image(queries, nat)
        if not hit:
            hit = wiki_image(name)
        if hit:
            out[norm(name)] = {"url": hit["url"], "photo": hit["photo"]}
            print(name, "|", hit["src"], "| matched:", hit["matched"], "|", hit["url"])
        else:
            print(name, "| NOT FOUND")
    json.dump(out, open("/tmp/legend_images.json", "w"), ensure_ascii=False, indent=1)
    print("found:", len(out), "of", len(TARGETS))

if __name__ == "__main__":
    main()
