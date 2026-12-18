#!/usr/bin/env python3
"""Builds geo-stuhleck.json (lift and piste lines for the planner) from data/stuhleck-osm.json.
Lines are picked by OpenStreetMap way id and cut where the planner needs a junction. Data © OpenStreetMap contributors (ODbL)."""
import json, math
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
osm = json.load(open(ROOT / "data" / "stuhleck-osm.json"))
W = {e["id"]: [[round(p["lat"], 6), round(p["lon"], 6)] for p in e["geometry"]] for e in osm["elements"] if e["type"] == "way" and e.get("geometry")}
LIFTREF = {}
for e in osm["elements"]:
    t = e.get("tags", {})
    if e["type"] == "way" and "aerialway" in t and t.get("ref") and e.get("geometry"):
        LIFTREF.setdefault(t["ref"], W[e["id"]])
d = lambda a, b: math.hypot((a[0] - b[0]) * 111200, (a[1] - b[1]) * 75000)
def cut(line, pt):
    i = min(range(len(line)), key=lambda k: d(line[k], pt))
    return line[:i + 1], line[i:]
MID = [47.6085, 15.7590]       # Stuhleckbahn middle station, where runs 1a and 1b end
SCH = [47.58288, 15.77507]     # Schwaigerhütte on run 1
A_vm, A_mt = cut(LIFTREF["A"], MID)
r1_up, r1_low = cut(W[28939685], SCH)
r9 = W[209099474] + W[205978889][1:]
lifts = {"A": LIFTREF["A"], "A·V": A_vm, "A·M": A_mt, "B": LIFTREF["B"], "C": LIFTREF["C"], "D": LIFTREF["D"],
         "E": LIFTREF["E"], "F": LIFTREF["FI"], "G": LIFTREF["G"]}
runs = {"1": [r1_up], "1·L": [r1_low], "1·B": [W[28939777]], "1a": [W[209095804]], "1b": [W[52924581]], "1bR": [W[52924582]],
        "2": [W[29293137]], "3": [W[28939778]], "3a": [W[52902592]], "3b": [W[661009082]], "4": [W[205978894]], "5": [W[52924584]],
        "7": [W[1259224913]], "8": [W[205978892]], "8·P": [W[205978893]], "9": [r9], "10": [W[28939682]], "10a": [W[29293080]],
        "11": [W[28939672], W[84303663]], "12": [W[655334117]]}
out = {"attribution": "Map data © OpenStreetMap contributors (ODbL)", "lifts": lifts, "runs": runs, "unmatched_lifts": [], "unmatched_runs": ["1c"]}
(ROOT / "geo-stuhleck.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
print({k: round(sum(d(a, b) for a, b in zip(v, v[1:]))) for k, v in lifts.items()})
print({k: round(sum(sum(d(a, b) for a, b in zip(L, L[1:])) for L in v)) for k, v in runs.items()})
print("A middle station at", A_vm[-1])
