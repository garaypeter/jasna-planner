// Route engine tests. The spec (README): plan the order of lifts and runs that skis the most open
// pistes with the least time on lifts, using only what is open, and get back to the car by the end time.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { plan, NODES, LIFTS, RUNS, DESC, tm, hm } = require('../engine.js');

const STATUS = JSON.parse(readFileSync(new URL('../status.json', import.meta.url)));
const allOpen = () => ({ open: '08:30', close: '15:30', lifts: Object.fromEntries(LIFTS.map(l => [l.id, true])), runs: Object.fromEntries(RUNS.map(r => [r.id, true])) });
const cfg = o => ({ start: 'KRU', area: 'S', speed: 22, queue: 3, lw: 0.8, rep: 0.05, depth: 5, t0: tm('09:30'), end: tm('15:45'), ...o });
const TRANSIT = { S: ['A5', 'A2'], N: ['A6', 'A1'] };   // by car-park side: lifts allowed outside the chosen area to cross over
const side = (a, b) => NODES[a][2] === 'X' ? NODES[b][2] : NODES[a][2];
const rnd = seed => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

// Checks every rule a plan must keep. Returns the plan.
function checkPlan(c, st) {
  const r = plan(c, st), open = tm(st.open), close = tm(st.close);
  const sides = c.area === 'X' ? ['N', 'S'] : [c.area];
  const startSide = NODES[c.start][2];
  let at = c.from || c.start, t = Math.max(c.t0, open);
  for (const [i, s] of r.steps.entries()) {
    const a = s.a, msg = `step ${i} ${a.k} ${a.l?.id || a.d?.parts.map(p => p.id).join('+') || a.to}`;
    assert.ok(Math.abs(s.t - t) < 1e-6, `${msg}: starts when the previous step ends`);
    if (a.k !== 'walk') assert.equal(a.k === 'up' ? a.l.from : a.k === 'down' ? a.l.to : a.d.from, at, `${msg}: starts where the previous step ended`);
    if (a.l) {
      assert.ok(st.lifts[a.l.id], `${msg}: lift is open`);
      assert.ok(s.t >= open && s.t + c.queue <= close, `${msg}: boards between opening and closing (${s.t} vs ${open}-${close})`);
      assert.ok(sides.includes(side(a.l.from, a.l.to)) || (TRANSIT[startSide]?.includes(a.l.id) && !sides.includes(startSide)), `${msg}: lift in the chosen area`);
      if (a.k === 'down') assert.ok(['g', 'f'].includes(a.l.k), `${msg}: only gondolas/funitel/train carry skiers down`);
    }
    if (a.k === 'ski') {
      for (const p of a.d.parts) assert.ok(st.runs[p.id], `${msg}: run ${p.id} is open`);
      assert.ok(sides.includes(side(a.d.from, a.d.to)), `${msg}: run in the chosen area`);
    }
    at = a.to; t = s.end;
  }
  if (r.home) {
    assert.equal(at, c.home || c.start, 'plan ends back at the car');
    if (r.steps.length) assert.ok(r.finish <= c.end + 1, `back by the end time (${r.finish} > ${c.end})`);
  }
  assert.ok(r.uniq <= r.availM + 1, 'cannot ski more new km than are open and reachable');
  assert.ok(r.uniq <= r.tot + 1e-6);
  return r;
}

describe('network data', () => {
  test('every lift and run connects real points', () => {
    for (const l of LIFTS) { assert.ok(NODES[l.from] && NODES[l.to], l.id); assert.ok(NODES[l.to][1] > NODES[l.from][1], `${l.id} goes uphill`); assert.ok(l.ride > 0); }
    for (const d of DESC) { assert.ok(NODES[d.from] && NODES[d.to]); assert.ok(NODES[d.from][1] > NODES[d.to][1], `${d.from}->${d.to} goes downhill`); }
  });
  test('every run can be planned (appears in a descent)', () => {
    const used = new Set(DESC.flatMap(d => d.parts.map(p => p.id)));
    assert.deepEqual(RUNS.map(r => r.id).filter(id => !used.has(id)), []);
  });
  test('every lift and run in the official status is known to the planner (except two tiny beginner T-bars)', () => {
    const L = new Set(LIFTS.map(l => l.id)), R = new Set(RUNS.map(r => r.id));
    // C3 Brhliská (324 m) and C7 Krupová (150 m) are short beginner T-bars, deliberately not planned
    assert.deepEqual({ lifts: Object.keys(STATUS.lifts).filter(k => !L.has(k) && !['C3', 'C7'].includes(k)), runs: Object.keys(STATUS.runs).filter(k => !R.has(k)) }, { lifts: [], runs: [] });
  });
  test('every lift and run has map geometry (needed for GPS and the map)', () => {
    const G = JSON.parse(readFileSync(new URL('../geo.json', import.meta.url)));
    assert.deepEqual({ lifts: LIFTS.map(l => l.id).filter(k => !G.lifts[k]), runs: RUNS.map(r => r.id).filter(k => !G.runs[k]) }, { lifts: [], runs: [] });
  });
});

describe('plans keep every rule', () => {
  for (const [start, area] of [['KRU', 'S'], ['KRU', 'N'], ['KRU', 'X'], ['BIE', 'N'], ['BIE', 'S'], ['BIE', 'X']])
    test(`all open, car at ${start}, skiing ${area}`, () => {
      const r = checkPlan(cfg({ start, area }), allOpen());
      assert.ok(r.home, 'gets back to the car');
      assert.ok(r.uniq > 8000, `skis a good share of the open runs (${Math.round(r.uniq)} m)`);
    });
  test('today\'s real status (status.json), every start and area', () => {
    for (const start of ['KRU', 'BIE']) for (const area of ['S', 'N', 'X']) checkPlan(cfg({ start, area }), STATUS);
  });
  test('300 random lift/run closures never break a rule', () => {
    const R = rnd(42);
    for (let i = 0; i < 300; i++) {
      const p = 0.3 + R() * 0.7;
      const st = { open: '08:30', close: '15:30', lifts: Object.fromEntries(LIFTS.map(l => [l.id, R() < p])), runs: Object.fromEntries(RUNS.map(r => [r.id, R() < p])) };
      const c = cfg({ start: R() < .5 ? 'KRU' : 'BIE', area: ['S', 'N', 'X'][Math.floor(R() * 3)], t0: tm('08:30') + Math.floor(R() * 300), lw: [0.3, 0.8, 2][Math.floor(R() * 3)], depth: 4 });
      try { checkPlan(c, st); } catch (e) { e.message += `\n  case ${i}: ${JSON.stringify({ c, closedLifts: Object.keys(st.lifts).filter(k => !st.lifts[k]) })}`; throw e; }
    }
  });
});

describe('specific situations', () => {
  test('A2 closed, skiing south: never uses A2 or runs from the summit', () => {
    const st = allOpen(); st.lifts.A2 = false;
    const r = checkPlan(cfg(), st);
    assert.ok(!r.steps.some(s => s.a.l?.id === 'A2' || (s.a.k === 'ski' && s.a.d.from === 'CHO')));
    assert.ok(r.steps.length > 0);
  });
  test('A5 closed: Krupová still reaches the mountain via C4 and B6', () => {
    const st = allOpen(); st.lifts.A5 = false;
    const r = checkPlan(cfg(), st);
    assert.ok(r.home && r.uniq > 3000);
    assert.ok(r.steps.some(s => s.a.l?.id === 'C4'));
  });
  test('parked on the north side but skiing south: crosses over and comes back', () => {
    const r = checkPlan(cfg({ start: 'BIE', area: 'S' }), allOpen());
    assert.ok(r.home);
    assert.ok(r.steps.some(s => s.a.l?.id === 'A1'), 'goes over Chopok with the Funitel');
  });
  test('31b Obzor (black) runs from Lúčka to Srdiečko and is planned when open', () => {
    const d = DESC.find(x => x.parts.some(p => p.id === '31b'));
    assert.deepEqual([d.from, d.to], ['LCK', 'SRD']);
    assert.equal(RUNS.find(r => r.id === '31b').d, 'd');
    const r = checkPlan(cfg({ lw: 0.3 }), allOpen());
    assert.ok(r.steps.some(s => s.a.k === 'ski' && s.a.d.parts.some(p => p.id === '31b')), '"Most km" skis it');
  });
  test('everything closed: empty plan, no crash', () => {
    const st = allOpen(); for (const k in st.lifts) st.lifts[k] = false;
    const r = checkPlan(cfg(), st);
    assert.equal(r.steps.length, 0);
  });
  test('starting after the lifts close: nothing planned', () => {
    const r = checkPlan(cfg({ t0: tm('15:40') }), allOpen());
    assert.equal(r.steps.filter(s => s.a.k === 'up').length, 0);
  });
  test('early end time is respected', () => {
    const r = checkPlan(cfg({ end: tm('11:00') }), allOpen());
    assert.ok(r.finish <= tm('11:00') + 1);
  });
  describe('Variety first, then repeats', () => {
    const P = (area, extra = {}) => checkPlan(cfg({ start: area === 'N' ? 'BIE' : 'KRU', area, t0: tm('08:30'), ...extra }), allOpen());
    for (const area of ['S', 'N', 'X']) for (const lw of [0.3, 0.8, 2]) test(`${area}, lift weight ${lw}: skis (almost) every run before repeating`, () => {
      const r = P(area, { lw });
      assert.ok(r.uniq >= 0.95 * r.availM, `covers ${r.uniq} of ${r.availM} m`);
      const firstRep = r.steps.findIndex(s => s.ph === 'fav'), lastNew = r.steps.findLastIndex(s => s.ph === 'new');
      assert.ok(firstRep === -1 || firstRep > lastNew, 'no exploring after the repeats have started');
    });
    for (const area of ['S', 'N']) test(`${area}: the top of the mountain comes in the morning, not the afternoon`, () => {
      const r = P(area), top = Math.max(...r.steps.filter(s => s.a.k === 'ski').map(s => NODES[s.a.d.from][1]));
      const first = r.steps.find(s => s.a.k === 'ski' && NODES[s.a.d.from][1] === top);
      assert.ok(first.t < tm('10:00'), `first run from the top at ${hm(first.t)}`);
    });
    test('favourites fill the repeats', () => {
      const r = P('S', { fav: ['33'] }), reps = r.steps.filter(s => s.ph === 'fav' && s.a.k === 'ski');
      assert.ok(reps.length > 5, 'there are repeats');
      const on = reps.filter(s => s.a.d.parts.some(p => p.id === '33')).length;
      assert.ok(on / reps.length >= 0.45, `${on} of ${reps.length} repeats use run 33`); // the other half is the way back up to it
    });
    test('fewer lifts still means longer descents', () => {
      const avg = lw => { const d = P('S', { lw }).steps.filter(s => s.a.k === 'ski'); return d.reduce((a, s) => a + s.a.d.len, 0) / d.length; };
      assert.ok(avg(2) > avg(0.3));
    });
  });
  test('same input, same plan', () => {
    const a = plan(cfg({ area: 'X' }), STATUS), b = plan(cfg({ area: 'X' }), STATUS);
    assert.deepEqual(a.steps.map(s => [s.t, s.a.k, s.a.to]), b.steps.map(s => [s.t, s.a.k, s.a.to]));
  });
  test('fast enough for a phone: a full day both sides in under 3 s', () => {
    const t = performance.now(); plan(cfg({ area: 'X', t0: tm('08:30') }), allOpen());
    const ms = performance.now() - t; assert.ok(ms < 3000, `${Math.round(ms)} ms`);
  });
});
