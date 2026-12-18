#!/usr/bin/env python3
"""One-off discovery for Stuhleck: raw OSM data and the full lift/slope catalogue from stuhleck.at."""
import json, sys, time, urllib.request, urllib.parse
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
BBOX = "47.545,15.70,47.63,15.84"
Q = f"""[out:json][timeout:120];
(way["aerialway"]({BBOX}); node["aerialway"="station"]({BBOX});
 way["piste:type"="downhill"]({BBOX}); relation["piste:type"="downhill"]({BBOX});
 nwr["amenity"~"restaurant|bar|cafe|pub|fast_food|biergarten"]({BBOX}); nwr["tourism"~"alpine_hut|hotel|guest_house"]({BBOX});
 nwr["amenity"="parking"]({BBOX}););
out geom tags;"""
EP = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]

def osm():
    body = urllib.parse.urlencode({"data": Q}).encode()
    for _ in range(2):
        for ep in EP:
            try:
                req = urllib.request.Request(ep, data=body, headers={"User-Agent": "jasna-planner/1.0 (github.com/garaypeter/jasna-planner)"})
                with urllib.request.urlopen(req, timeout=150) as r:
                    return json.load(r)
            except Exception as e:
                print("overpass", ep, e, file=sys.stderr)
        time.sleep(20)
    return None

def catalogue():
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as p:
        try:
            b = p.chromium.launch(channel="chrome")
        except Exception:
            b = p.chromium.launch()
        pg = b.new_page(locale="en-US")
        for key, url in [("lifts", "https://www.stuhleck.at/en/skiregion/aktuell/sesselbahnen-and-lifte"), ("slopes", "https://www.stuhleck.at/en/skiregion/aktuell/pisten-and-schneebericht"), ("hours", "https://www.stuhleck.at/en/skiregion/aktuell/betriebszeiten"), ("gastro", "https://www.stuhleck.at/en/skiregion/regionales/gastronomie")]:
            pg.goto(url, wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_timeout(4000)
            for btn in pg.query_selector_all("main li button[aria-expanded='false'], main button[aria-expanded='false']"):
                try:
                    btn.click(timeout=2000); pg.wait_for_timeout(150)
                except Exception:
                    pass
            out[key] = pg.evaluate("""() => ({items:[...document.querySelectorAll('main li')].map(li=>({label:li.getAttribute('aria-label')||'',text:li.innerText.replace(/\\s+/g,' ').trim(),status:[...li.querySelectorAll('[role=status]')].map(s=>s.getAttribute('aria-label')||s.innerText||s.title).join('|')})), text: document.querySelector('main').innerText, links:[...document.querySelectorAll('main a')].map(a=>a.href+' '+a.innerText.replace(/\\s+/g,' ').trim())})""")
        b.close()
    return out

if __name__ == "__main__":
    (ROOT / "data").mkdir(exist_ok=True)
    d = osm()
    if d:
        (ROOT / "data" / "stuhleck-osm.json").write_text(json.dumps(d, ensure_ascii=False))
        print("osm elements", len(d.get("elements", [])))
    try:
        c = catalogue()
        (ROOT / "data" / "stuhleck-catalogue.json").write_text(json.dumps(c, ensure_ascii=False, indent=1))
        print("catalogue", {k: len(v["items"]) for k, v in c.items()})
    except Exception as e:
        print("catalogue failed", e, file=sys.stderr)
