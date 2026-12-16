# Jasná run planner

A phone web app for skiing Jasná Nízke Tatry (Mt Chopok, Slovakia). It plans the order of lifts and runs that skis the most open pistes with the least time on lifts, with planned stops for drinks and lunch at the best-rated huts, follows you by GPS, re-plans automatically when you run early, late or off the route, and has *Beer now* / *Lunch now* buttons.

To try it at home: add `?t=10:30` to the address to fake the clock, then turn on *Test mode* in Settings and tap the map to move.

Open it at **https://garaypeter.github.io/jasna-planner/** and use *Add to Home Screen* to install it.

## How it works

| File | What it does |
|---|---|
| `index.html` | The app (built from `app.src.html` + `engine.js`). |
| `status.json` | Official lift and run status, refreshed every 15 minutes (07:00–16:45) from jasna.sk by GitHub Actions. |
| `geo.json` | Lift and piste lines from OpenStreetMap, refreshed weekly. Used for the map and GPS matching. |
| `scripts/update_status.py` | Reads the lifts-and-slopes table on jasna.sk. |
| `scripts/build_geo.py` | Downloads lift and piste geometry from the Overpass API and matches it to lift codes and run numbers. |
| `.github/workflows/update.yml` | The schedule. Run it by hand from the Actions tab ("Run workflow"). |

Rebuild `index.html` after editing the source:

```
node -e "const fs=require('fs');let e=fs.readFileSync('engine.js','utf8');e=e.slice(e.indexOf('/* ENGINE START */'),e.indexOf('/* ENGINE END */'));fs.writeFileSync('index.html',fs.readFileSync('app.src.html','utf8').replace('/*ENGINE*/',()=>e))"
```

Notes: on iPhone, location updates only while the app is open on screen. GitHub pauses scheduled workflows in repositories with no activity for 60 days; re-enable it in the Actions tab before the next trip. Map data © OpenStreetMap contributors (ODbL); piste overlay © OpenSnowMap.
