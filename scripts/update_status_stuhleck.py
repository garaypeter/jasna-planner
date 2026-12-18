#!/usr/bin/env python3
"""Reads lift and slope status from stuhleck.at (both lists are drawn by JavaScript) and writes status-stuhleck.json."""
import json, re, sys, datetime
from pathlib import Path
from zoneinfo import ZoneInfo
OUT = Path(__file__).resolve().parent.parent / "status-stuhleck.json"
PAGES = {"lifts": "https://www.stuhleck.at/en/skiregion/aktuell/sesselbahnen-and-lifte",
         "runs": "https://www.stuhleck.at/en/skiregion/aktuell/pisten-and-schneebericht"}
JS = """() => [...document.querySelectorAll('main li')].map(li => ({label: li.getAttribute('aria-label') || (li.innerText || '').split('\\n')[0],
  status: [...li.querySelectorAll('[role=status]')].map(s => s.getAttribute('aria-label') || s.innerText || '').join('|')}))"""

def scrape():
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as p:
        try:
            b = p.chromium.launch(channel="chrome")
        except Exception:
            b = p.chromium.launch()
        pg = b.new_page(locale="en-US")
        for key, url in PAGES.items():
            pg.goto(url, wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_function("() => document.querySelectorAll('main li [role=status]').length > 8", timeout=45000)
            pg.wait_for_timeout(1000)
            out[key] = pg.evaluate(JS)
        b.close()
    return out

def parse(raw):
    lifts, runs = {}, {}
    for it in raw["lifts"]:
        m = re.match(r"^([A-Z])\s+[–-]", it["label"])
        if not m or m.group(1) in lifts:
            continue          # second "E" is the night slope
        lifts[m.group(1)] = bool(re.search(r"\bopen\b", it["status"], re.I)) and not re.search(r"out of service|closed", it["status"], re.I)
    for it in raw["runs"]:
        m = re.match(r"^(\d{1,2}[a-z]?)\s+[–-]", it["label"])
        if not m:
            continue
        code = m.group(1)
        if code in runs:
            code = code + "R"     # 1b is listed twice: blue upper part, then the red lower part
        runs[code] = bool(re.search(r"slope open", it["status"], re.I))
    return lifts, runs

def main():
    lifts, runs = parse(scrape())
    if len(lifts) < 6 or len(runs) < 12:
        print(f"Lists not found (lifts={len(lifts)}, runs={len(runs)})", file=sys.stderr); sys.exit(2)
    now = datetime.datetime.now(ZoneInfo("Europe/Vienna"))
    data = {"updated": now.strftime("%d.%m.%Y %H:%M"), "fetched": now.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "open": "08:30", "close": "16:00", "source": PAGES["lifts"], "lifts": dict(sorted(lifts.items())), "runs": runs}
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    fresh = old.get("fetched") and (datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(old["fetched"].replace("Z", "+00:00"))).total_seconds() < 3600
    if {k: old.get(k) for k in ("lifts", "runs")} == {k: data[k] for k in ("lifts", "runs")} and fresh:   # unchanged: refresh the time stamp hourly
        print("No change"); return
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(f"Wrote {len(lifts)} lifts, {len(runs)} runs")

if __name__ == "__main__":
    main()
