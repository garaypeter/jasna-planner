# Ski Assist

A phone web app for a day's skiing at **Jasná Nízke Tatry** (Mt Chopok, Slovakia) or **Stuhleck** (Semmering, Austria); switch between them at the top of the screen. It plans the order of lifts and runs that skis the most open pistes with the least time on lifts, with planned stops for drinks and lunch at the best-rated huts, follows you by GPS, re-plans automatically when you run early, late or off the route, and has *Beer now* / *Lunch now* buttons.

**Voice guidance** (🔊 button): spoken only at decision points, driven by GPS: the instruction at each lift or junction (with turn direction from the lift or run geometry), "arriving at…" near the top of each lift, a heads-up about 300 m before any junction where you need to turn off onto another run (also halfway down a run) or take a lift, then a short "now" as you reach it, a notice when the plan changes, and arrival at a food or drink stop. Straight-on continuations and progress along a run are not announced. At Jasná lifts are spoken by code ("lift A5"), at Stuhleck by name ("the Promibahn"). Tap the big instruction to hear it again. The screen is kept awake while voice is on.

To try it at home: add `?t=10:30` to the address to fake the clock, then turn on *Test mode* in Settings and tap the map to move.

Open it at **https://garaypeter.github.io/jasna-planner/** and use *Add to Home Screen* to install it.

## How it works

| File | What it does |
|---|---|
| `index.html` | The app (built from `app.src.html` + `engine.js`). |
| `status.json`, `status-stuhleck.json` | Official lift and run status, refreshed every 15 minutes (07:00–16:45) from jasna.sk and stuhleck.at by GitHub Actions. |
| `geo.json`, `geo-stuhleck.json` | Lift and piste lines from OpenStreetMap (Jasná refreshed weekly; Stuhleck built by `scripts/build_geo_stuhleck.py` from `data/stuhleck-osm.json`). Used for the map, GPS matching and junction prompts. |
| `scripts/update_status.py` | Reads the lifts-and-slopes table on jasna.sk. |
| `scripts/build_geo.py` | Downloads lift and piste geometry from the Overpass API and matches it to lift codes and run numbers. |
| `.github/workflows/update.yml` | The schedule. Run it by hand from the Actions tab ("Run workflow"). |

Rebuild `index.html` after editing the source:

```
node -e "const fs=require('fs');let e=fs.readFileSync('engine.js','utf8');e=e.slice(e.indexOf('/* ENGINE START */'),e.indexOf('/* ENGINE END */'));fs.writeFileSync('index.html',fs.readFileSync('app.src.html','utf8').replace('/*ENGINE*/',()=>e))"
```

Notes: on iPhone, location updates only while the app is open on screen. GitHub pauses scheduled workflows in repositories with no activity for 60 days; re-enable it in the Actions tab before the next trip. Map data © OpenStreetMap contributors (ODbL); piste overlay © OpenSnowMap.

## Priority setting

- **Most km**: the most distinct slopes first, then the most km in total; time on lifts doesn't count.
- **Fewer lifts**: the least time on lifts and long continuous descents; repeating a good long run is fine.
- **Balanced**: in between.

In a full day you have to ride up to ski down, so "Fewer lifts" saves a few lift minutes at most. What it changes is longer descents (about 2.8 km on average on the south side, against 2.2 km for Most km) and fewer different slopes. Profiles are `PROFILES` in `engine.js`.

## Tests

```
npm ci
npm test           # checks index.html is built from the sources, then 46 engine and app tests
npm run test:live  # checks the published status.json is fresh and matches the planner's lifts and runs
```

`npm run build` rebuilds `index.html`. The engine tests check every plan's rules (only open lifts and runs, steps chain, lifts boarded before closing, back at the car by the end time, chosen side only) across all starts and areas, today's real status and 300 random closure scenarios. The app tests drive the real page with a fake clock and fake GPS: food and drink stops, your own lift switches, Beer now / Lunch now, Done, GPS following, and re-planning when late or off route. GitHub Actions (`.github/workflows/tests.yml`) runs them on every code change and checks the live status every morning. Known open questions are listed as `todo` tests.
