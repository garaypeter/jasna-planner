// Stuhleck: the same planner on a second resort, picked with the resort switch.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadApp, closeAll, STATUS_STU, GEO_STU } from './helpers.mjs';
const require = createRequire(import.meta.url);
const E = require('../engine.js');
after(closeAll);

const statusFor = s => {   // the app's own mapping from official codes to network ids
  const l = {}, r = {};
  for (const x of E.LIFTS) l[x.id] = x.id in s.lifts ? !!s.lifts[x.id] : !!s.lifts[x.sid || x.id];
  for (const x of E.RUNS) r[x.id] = x.id in s.runs ? !!s.runs[x.id] : !!s.runs[x.sid || x.id];
  return { open: s.open, close: s.close, lifts: l, runs: r };
};

describe('Stuhleck network', () => {
  E.useResort('stuhleck');
  test('every lift and run in the network has map geometry (except the toboggan skiway 1c)', () => {
    for (const l of E.LIFTS) assert.ok(GEO_STU.lifts[l.id], 'lift ' + l.id);
    for (const r of E.RUNS) if (r.id !== '1c') assert.ok(GEO_STU.runs[r.id], 'run ' + r.id);
  });
  test('the official lift and slope codes all map to something', () => {
    for (const k of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) assert.ok(E.LIFTS.some(l => (l.sid || l.id) === k), k);
    for (const k of ['1', '1a', '1b', '1bR', '2', '3', '3a', '4', '8', '9', '10', '10a', '11', '12']) assert.ok(E.RUNS.some(r => (r.sid || r.id) === k), k);
  });
  for (const start of ['B_BOT', 'A_BOT', 'E_BOT']) test(`from ${start}: only open lifts and runs, back at the car, most of the open runs skied`, () => {
    E.useResort('stuhleck');
    const st = statusFor(STATUS_STU);
    const p = E.plan({ start, area: 'X', speed: 22, queue: 3, lw: 0.3, depth: 5, t0: E.tm('09:30'), end: E.tm('15:45') }, st);
    assert.ok(p.home, 'gets back to the car');
    for (const s of p.steps) {
      if (s.a.l) assert.ok(st.lifts[s.a.l.id], 'lift open: ' + s.a.l.id);
      if (s.a.d) for (const x of s.a.d.parts) assert.ok(st.runs[x.id], 'run open: ' + x.id);
    }
    assert.ok(p.uniq >= 0.9 * p.availM, `distinct ${p.uniq} of ${p.availM} m`);
  });
});

describe('Stuhleck in the app', () => {
  test('the resort switch loads Stuhleck: name, car parks, no north/south choice, lifts spoken by name', async () => {
    const a = await loadApp({ t: '09:30', storage: { 'jp.resort': 'stuhleck' } });
    assert.equal(a.$('nBig').ownerDocument.title, 'Ski Assist');
    assert.match(a.$('sStart').textContent, /P4 Promibahn/);
    assert.equal(a.$('fArea').style.display, 'none');
    assert.ok(a.T.P.steps.length > 10, 'a plan was made');
    assert.match(a.$('nBig').textContent, /Take B up to Promibahn top/);
    a.click('bVoice');
    assert.match(a.$('vLast').textContent, /Take the Promibahn up to Promibahn top/);
  });
});
