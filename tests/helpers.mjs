// Loads the built index.html into jsdom with a fake clock (?t=HH:MM), mocked status/geo files and a controllable GPS.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const HTML = readFileSync(new URL('index.html', root), 'utf8');
const SCRIPT = HTML.match(/<script>\n\{[\s\S]*?\n\}\n<\/script>/)[0].replace(/^<script>|<\/script>$/g, '');
const PAGE = HTML.replace(/<script[\s\S]*?<\/script>/g, '');
export const STATUS = JSON.parse(readFileSync(new URL('status.json', root)));
export const GEO = JSON.parse(readFileSync(new URL('geo.json', root)));
export const STATUS_STU = JSON.parse(readFileSync(new URL('status-stuhleck.json', root)));
export const GEO_STU = JSON.parse(readFileSync(new URL('geo-stuhleck.json', root)));
export const allOpen = () => ({ ...STATUS, open: '08:30', close: '15:30', updated: '18.12.2026 08:00', lifts: Object.fromEntries(Object.keys(STATUS.lifts).map(k => [k, true])), runs: Object.fromEntries(Object.keys(STATUS.runs).map(k => [k, true])) });

const wins = new Set();
export const closeAll = () => { for (const w of wins) w.close(); wins.clear(); };

export async function loadApp({ t = '09:00', status = allOpen(), statusFails = false, storage = {}, gps = true } = {}) {
  const dom = new JSDOM(PAGE, { url: `https://garaypeter.github.io/jasna-planner/?t=${t}`, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window; wins.add(w);
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, JSON.stringify(v));
  w.fetch = async u => {
    u = String(u);
    if (u.startsWith('status.json')) return statusFails ? { ok: false, status: 500, json: async () => ({}) } : { ok: true, json: async () => structuredClone(status) };
    if (u.startsWith('geo.json')) return { ok: true, json: async () => structuredClone(GEO) };
    if (u.startsWith('status-stuhleck.json')) return { ok: true, json: async () => structuredClone(STATUS_STU) };
    if (u.startsWith('geo-stuhleck.json')) return { ok: true, json: async () => structuredClone(GEO_STU) };
    throw new Error('unexpected fetch ' + u);
  };
  let gpsCb = null;
  if (gps) Object.defineProperty(w.navigator, 'geolocation', { value: { watchPosition(cb) { gpsCb = cb; return 1; }, clearWatch() {} } });
  w.__JP_TEST__ = {};
  w.eval(SCRIPT);
  const T = w.__JP_TEST__;
  await T.READY;
  const $ = id => w.document.getElementById(id);
  const ctx = {
    w, T, $,
    steps: () => T.P.steps.map(s => ({ t: T.hm(s.t), k: s.a.k, id: s.a.l?.id, runs: s.a.d?.parts.map(p => p.id), poi: s.a.poi?.id, type: s.a.type, forced: s.a.forced, to: s.a.to })),
    stops: () => T.P.steps.filter(s => s.a.k === 'stop').map(s => ({ t: T.hm(s.t), type: s.a.type, poi: s.a.poi, forced: !!s.a.forced })),
    // GPS fix at a lat/lng
    fix(lat, lng, acc = 8) { gpsCb({ coords: { latitude: lat, longitude: lng, accuracy: acc } }); },
    // stand at a lift/run network point
    at(node) { const [la, lo] = T.ll(T.NC[node]); ctx.fix(la, lo); },
    // a point part-way along a lift line
    onLift(id, f = 0.5) {   // interpolate by distance along the lift line
      const L = GEO.lifts[id], seg = [];
      for (let i = 1; i < L.length; i++) seg.push(Math.hypot(L[i][0] - L[i - 1][0], (L[i][1] - L[i - 1][1]) * 0.66));
      let d = f * seg.reduce((a, b) => a + b, 0), i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? d / seg[i] : 0;
      ctx.fix(L[i][0] + k * (L[i + 1][0] - L[i][0]), L[i][1] + k * (L[i + 1][1] - L[i][1]));
    },
    click: id => $(id).click(),
    msg: () => $('off').style.display === 'block' ? $('off').textContent : ''
  };
  return ctx;
}
