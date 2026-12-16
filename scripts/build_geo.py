#!/usr/bin/env python3
"""Download lift and piste geometry for Jasná from OpenStreetMap (Overpass API) and write geo.json.

Lines are matched to the planner's lift codes (A1, B4 ...) and run numbers (34c ...)
by the OSM `ref` tag, then by name. Data © OpenStreetMap contributors, ODbL.
"""
import json, re, sys, time, unicodedata, urllib.request, urllib.parse, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "geo.json"
BBOX = "48.895,19.525,48.985,19.675"
QUERY = f"""[out:json][timeout:90];
(way["aerialway"]({BBOX});
 way["piste:type"="downhill"]({BBOX});
 relation["piste:type"="downhill"]({BBOX}););
out geom tags;"""
ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]

# lift code -> two place words that must both appear in the OSM name
LIFTS = {
    "A1": ("priehyba", "chopok"), "A2": ("kosodrevina", "chopok"), "A3": ("grand", "brhlisk"),
    "A4": ("koliesko", "priehyba"), "A5": ("krupov", "kosodrevina"), "A6": ("biela", "priehyba"),
    "B1": ("zahradky", "rovna"), "B2": ("zahradky", "priehyba"), "B3": ("biela", "koliesko"),
    "B4": ("koliesko", "lukov"), "B5": ("otupn", "lukov"), "B6": ("srdiecko", "kosodrevina"),
    "B7": ("rovna", "konsky"), "B8": ("lucky", "vyhliadk"), "C1": ("koliesko", "lukov"),
    "C2": ("otupn", "zrkadlo"), "C3": ("brhlisk", "brhlisk"), "C4": ("krupov", "srdiecko"),
    "C5": ("kosodrevina", "lucka"), "C6": ("zadne", "derese"), "C7": ("krupov", "krupov"),
}
CHAIRS = {"chair_lift", "mixed_lift"}
GONDOLAS = {"gondola", "cable_car", "funitel", "funicular", "inclined_elevator"}
SURFACE = {"drag_lift", "t-bar", "j-bar", "platter", "rope_tow", "magic_carpet"}

RUNS = {
    "1": "petra vlhova", "1a": "vrcholova chopok luk", "1b": "vrcholova chopok zapad", "2": "plostinsk",
    "2a": "majova rovna", "2b": "majova priehyba", "5": "turisticka rovna", "5a": "turisticka lukov",
    "5b": "turisticka konsky", "6": "slalomak", "7": "majstrovsk", "7a": "otupne", "7b": "lutonsk",
    "8": "von roll", "10": "chaletov", "10a": "vrbick", "10b": "padak", "11": "fis rovna", "11a": "fis konsky",
    "11b": "habark", "12": "jeleni", "12a": "zalomen", "13": "biela put", "13a": "happy end", "14": "lucky",
    "15": "rodinn", "31": "slnecn", "31a": "treningov", "31b": "obzor", "32": "vyhliadkov",
    "33": "zjazdarska predne", "33a": "zjazdarska chopok", "34": "panorama srdiecko", "34a": "panorama kosodrevina",
    "34b": "panorama predne", "34c": "panorama chopok", "35": "deressk", "35a": "zadne derese",
    "36": "krupov", "36a": "hotelov",
}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return " ".join(re.sub(r"[^a-z0-9]+", " ", s).split())


def fetch():
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    errors = []
    for attempt in range(2):
        for ep in ENDPOINTS:
            try:
                req = urllib.request.Request(ep, data=body, headers={"User-Agent": "jasna-planner/1.0 (github.com/garaypeter/jasna-planner)", "Accept": "application/json"})
                with urllib.request.urlopen(req, timeout=120) as r:
                    raw = r.read()
                return json.loads(raw)
            except urllib.error.HTTPError as e:
                errors.append(f"{ep}: HTTP {e.code} {e.read()[:200]!r}")
            except Exception as e:
                errors.append(f"{ep}: {e} {locals().get('raw', b'')[:200]!r}")
        time.sleep(20)
    raise SystemExit("Overpass failed:\n" + "\n".join(errors))


def line(geom):
    return [[round(p["lat"], 6), round(p["lon"], 6)] for p in geom if p]


def kind_ok(code, aw):
    k = code[0]
    return (k == "A" and aw in GONDOLAS) or (k == "B" and aw in CHAIRS) or (k == "C" and aw in SURFACE)


def main():
    data = fetch()
    lifts, runs, raw_lifts, raw_runs = {}, {}, [], []
    for el in data.get("elements", []):
        t = el.get("tags", {})
        if el["type"] == "way" and "aerialway" in t and t["aerialway"] not in ("station", "pylon"):
            raw_lifts.append((t, line(el.get("geometry", []))))
        elif t.get("piste:type") == "downhill":
            if el["type"] == "way":
                raw_runs.append((t, [line(el.get("geometry", []))]))
            else:
                parts = [line(m.get("geometry", [])) for m in el.get("members", []) if m.get("type") == "way"]
                raw_runs.append((t, [p for p in parts if len(p) > 1]))
    # Name first: the OSM refs for the small surface lifts are out of date (OSM "C5" is Brhliská).
    for code, (w1, w2) in LIFTS.items():
        best, bs = None, -1e9
        for t, g in raw_lifts:
            if len(g) < 2:
                continue
            ref = (t.get("ref") or "").upper().replace(" ", "")
            n = norm(t.get("name"))
            if not kind_ok(code, t.get("aerialway")) and t.get("aerialway") != "rope_tow":
                continue
            sc = None
            if w1 in n and w2 in n:
                sc = 2 - 0.05 * len(n.split()) + (0.5 if ref == code else 0)
            elif ref == code and not n:
                sc = 1
            if sc is not None and sc > bs:
                best, bs = g, sc
        if best:
            lifts[code] = best
    for rid, words in RUNS.items():
        hit = []
        for t, gs in raw_runs:
            refs = [r.strip().lower() for r in re.split(r"[;,]", t.get("piste:ref") or t.get("ref") or "") if r.strip()]
            if rid in refs:
                hit.extend(gs)
        if not hit:
            for t, gs in raw_runs:
                n = norm(t.get("piste:name") or t.get("name"))
                if n and all(w in n for w in words.split()):
                    hit.extend(gs)
        if hit:
            runs[rid] = hit
    out = {
        "attribution": "Map data © OpenStreetMap contributors (ODbL)",
        "lifts": lifts,
        "runs": runs,
        "unmatched_lifts": sorted(set(LIFTS) - set(lifts)),
        "unmatched_runs": sorted(set(RUNS) - set(runs)),
        "osm_lifts": sorted({f"{t.get('ref','')}|{t.get('name','')}|{t.get('aerialway')}" for t, _ in raw_lifts}),
        "osm_runs": sorted({f"{t.get('piste:ref') or t.get('ref') or ''}|{t.get('piste:name') or t.get('name') or ''}|{t.get('piste:difficulty','')}" for t, _ in raw_runs}),
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"lifts {len(lifts)}/{len(LIFTS)} runs {len(runs)}/{len(RUNS)}")
    print("unmatched lifts:", out["unmatched_lifts"])
    print("unmatched runs:", out["unmatched_runs"])


if __name__ == "__main__":
    main()
