#!/usr/bin/env python3
"""Read the official lift and slope operation table from jasna.sk and write status.json.

Usage: update_status.py [--browser]
The table on jasna.sk is filled in by JavaScript, so the workflow runs this with
--browser (Playwright driving the Chrome that GitHub runners already have).
"""
import json, re, sys, datetime, urllib.request
from html.parser import HTMLParser
from pathlib import Path

URL = "https://www.jasna.sk/en/resort/resort-info/lifts-and-slopes"
OUT = Path(__file__).resolve().parent.parent / "status.json"
LIFT_RE = re.compile(r"^[ABC]\d{1,2}$")
RUN_RE = re.compile(r"^\d{1,2}[a-d]?$")
OPEN_WORDS = {"open", "otvorené", "otvorena", "otvorená", "nyitva"}
CLOSED_WORDS = {"closed", "zatvorené", "zatvorena", "zatvorená", "zárva", "zarva"}


class Rows(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows, self.row, self.cell, self.in_cell = [], None, None, False
        self.text = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th") and self.row is not None:
            self.cell = {"text": "", "alts": []}
            self.in_cell = True
        elif tag == "img" and self.in_cell:
            for k in ("alt", "title"):
                if a.get(k):
                    self.cell["alts"].append(a[k].strip())

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.in_cell:
            self.cell["text"] = " ".join(self.cell["text"].split())
            self.row.append(self.cell)
            self.in_cell = False
        elif tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None

    def handle_data(self, data):
        self.text.append(data)
        if self.in_cell:
            self.cell["text"] += " " + data


def get_html(browser):
    if not browser:
        req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (jasna-planner status bot)", "Accept-Language": "en"})
        with urllib.request.urlopen(req, timeout=40) as r:
            return r.read().decode("utf-8", "replace")
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        try:
            b = p.chromium.launch(channel="chrome")  # Chrome is preinstalled on GitHub runners
        except Exception:
            b = p.chromium.launch()
        pg = b.new_page(locale="en-US")
        pg.goto(URL, wait_until="domcontentloaded", timeout=60000)
        pg.wait_for_function("() => document.querySelectorAll('table tr').length > 20", timeout=45000)
        try:  # the slope table is filled in after the lift table
            pg.wait_for_function("() => document.querySelectorAll('table tr').length > 55", timeout=30000)
        except Exception:
            pass
        pg.wait_for_timeout(1500)
        html = pg.content()
        b.close()
        return html


def status_of(row):
    for c in row:
        for alt in c["alts"]:
            w = alt.lower()
            if w in OPEN_WORDS:
                return True
            if w in CLOSED_WORDS:
                return False
    return None


def parse(html):
    p = Rows()
    p.feed(html)
    lifts, runs, updated = {}, {}, None
    for row in p.rows:
        txt = " ".join(c["text"] for c in row)
        m = re.search(r"updated:?\s*([\d.]+\s+\d{1,2}:\d{2})", txt, re.I) or re.search(r"aktualizované:?\s*([\d.]+\s+\d{1,2}:\d{2})", txt, re.I)
        if m:
            updated = m.group(1)
        st = status_of(row)
        if st is None:
            continue
        codes = [c["text"] for c in row if c["text"]]
        for code in codes[:3]:
            if LIFT_RE.match(code):
                lifts[code] = st
                break
            if RUN_RE.match(code):
                runs[code] = st
                break
    full = " ".join(" ".join(p.text).split())
    hours = re.search(r"(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})", full)
    return lifts, runs, updated, hours


def main():
    browser = "--browser" in sys.argv
    html = get_html(browser)
    lifts, runs, updated, hours = parse(html)
    if len(lifts) < 5 or len(runs) < 10:
        print(f"Table not found (lifts={len(lifts)}, runs={len(runs)})", file=sys.stderr)
        sys.exit(2)
    now = datetime.datetime.now(datetime.timezone.utc)
    data = {
        "updated": updated or now.strftime("%d.%m.%Y %H:%M UTC"),
        "fetched": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "open": hours.group(1).zfill(5) if hours else "08:30",
        "close": hours.group(2).zfill(5) if hours else "15:30",
        "source": URL,
        "lifts": dict(sorted(lifts.items())),
        "runs": dict(sorted(runs.items())),
    }
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    same = {k: old.get(k) for k in ("updated", "lifts", "runs", "open", "close")} == {k: data[k] for k in ("updated", "lifts", "runs", "open", "close")}
    if same:
        print("No change")
        return
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(f"Wrote {len(lifts)} lifts, {len(runs)} runs, updated {data['updated']}")


if __name__ == "__main__":
    main()
