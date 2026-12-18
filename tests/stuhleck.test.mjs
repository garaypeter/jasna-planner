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

describe('Start the day with chosen runs', () => {
  test('8, 9, 3a, 3, 11, 10 are skied in that order from P1, the warm-up part all on blue runs', () => {
    E.useResort('stuhleck');
    const s = JSON.parse(JSON.stringify(STATUS_STU)); s.runs['3a'] = true;
    const r = E.plan({ start: 'A_BOT', area: 'X', speed: 22, queue: 3, lw: 0.8, depth: 5, t0: E.tm('09:00'), end: E.tm('15:45'), first: ['8', '9', '3a', '3', '11', '10'] }, statusFor(s));
    const firstAt = id => r.steps.findIndex(x => x.a.k === 'ski' && x.a.d.parts.some(p => p.id === id));
    const order = ['8', '9', '3a', '3', '11', '10'].map(firstAt);
    assert.ok(order.every(i => i >= 0), 'all six are skied');
    assert.deepEqual([...order].sort((a, b) => a - b), order, `in order: ${order}`);
    const before3 = r.steps.slice(0, firstAt('3')).filter(x => x.a.k === 'ski').flatMap(x => x.a.d.parts.map(p => p.id));
    assert.ok(before3.every(id => E.RUNS.find(x => x.id === id).d === 'e'), `only blue runs before 3: ${before3}`);
    assert.ok(r.home, 'still back at the car');
  });
});

describe('A deadline on an opening run', () => {
  const s = JSON.parse(JSON.stringify(STATUS_STU)); s.runs['3a'] = true;
  const run = t0 => { E.useResort('stuhleck'); return E.plan({ start: 'A_BOT', area: 'X', speed: 22, queue: 3, lw: 0.8, depth: 5, t0: E.tm(t0), end: E.tm('15:45'), first: ['8', '9', '3a', '3', '11@10:30', '10'], warm: 30 }, statusFor(s)); };
  const at11 = r => r.steps.find(x => x.a.k === 'ski' && x.a.d.parts.some(p => p.id === '11'));
  for (const t0 of ['08:45', '09:00', '09:30', '09:45']) test(`starting ${t0}: run 11 starts by 10:30 if at all possible`, () => {
    const r = run(t0), s11 = at11(r);
    assert.ok(s11, '11 is skied');
    if (t0 <= '09:30') assert.ok(s11.t <= E.tm('10:30'), `11 at ${E.hm(s11.t)}`);
  });
  test('with an early start nothing is dropped: 3 comes before 11', () => {
    const r = run('08:45'), i3 = r.steps.findIndex(x => x.a.k === 'ski' && x.a.d.parts.some(p => p.id === '3'));
    assert.ok(i3 >= 0 && i3 < r.steps.indexOf(at11(r)));
  });
});

describe('Skiing until the lifts close (Stuhleck default)', () => {
  const S = park => ({ start: park, area: 'X', lw: '0.8', t0: '08:45', t1: '15:45', pace: '22', q: '3', over: { lifts: {}, runs: { '3a': true } }, fav: [], first: [], warm: '30' });
  test('it is on by default at Stuhleck', async () => {
    const c = await loadApp({ t: '08:00', storage: { 'jp.resort': 'stuhleck' } });
    assert.equal(c.T.S.till, true);
  });
  test('from P4 Promibahn: the last lift goes to the summit just before closing, then ski down to the car', async () => {
    const c = await loadApp({ t: '08:00', storage: { 'jp.resort': 'stuhleck', 'jp.set.stuhleck': { ...S('B_BOT'), till: true } } });
    const st = c.T.P.steps, ups = st.filter(s => s.a.k === 'up'), last = ups.at(-1);
    assert.equal(last.a.l.to, 'C_TOP', `last lift ${last.a.l.id}`);
    assert.ok(last.t >= c.T.tm('15:30') && last.t <= c.T.tm('16:00'), `boarded ${c.T.hm(last.t)}`);
    assert.ok(c.T.P.home && st.at(-1).a.k === 'ski', 'skis down to the car');
    assert.ok(c.T.P.finish > c.T.tm('16:00'), 'skiing past closing time on the way down');
  });
  test('switched off, the set time applies', async () => {
    const c = await loadApp({ t: '08:00', storage: { 'jp.resort': 'stuhleck', 'jp.set.stuhleck': { ...S('B_BOT'), till: false } } });
    assert.ok(c.T.P.finish <= c.T.tm('15:45'));
  });
});
