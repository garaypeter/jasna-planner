// App behaviour tests, from the README spec: plan lifts and runs with drink and lunch stops at the best huts,
// follow you by GPS, re-plan when early/late/off route, Beer now / Lunch now, official status with your own switches.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp, allOpen, closeAll } from './helpers.mjs';
test.after(closeAll);

const SOUTH = new Set(['S', 'X']);
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

describe('the day plan', () => {
  test('default day: three stops in order, within 15 min of their set times, then back at the car by 15:45', async () => {
    const c = await loadApp();
    const stops = c.stops();
    assert.deepEqual([...stops.map(s => s.type)], ['drink', 'lunch', 'drink']);
    for (const [s, at] of [[stops[0], '10:45'], [stops[1], '12:30'], [stops[2], '14:15']]) assert.ok(Math.abs(mins(s.t) - mins(at)) <= 15, `${s.type} at ${s.t}, set for ${at}`);
    assert.ok(stops[1].poi.lunch > 0 && stops[0].poi.drink > 0 && stops[2].poi.drink > 0, 'each hut serves what the stop is for');
    for (const s of stops) assert.ok(SOUTH.has(c.T.NODES[s.poi.node][2]), `${s.poi.name} is on the south side or summit`);
    assert.ok(c.T.P.home, 'plan returns to the car');
    assert.ok(c.T.P.finish <= mins('15:45'), `back by ${c.T.hm(c.T.P.finish)}`);
    assert.equal(c.steps()[0].t, '09:30', 'starts at the set start time');
    assert.match(c.$('nBig').innerHTML, /^Take /, 'starts with a lift');
  });
  test('the same hut is not picked for both drinks when a good alternative exists', async () => {
    const c = await loadApp({});
    const [a, , b] = c.stops();
    assert.notEqual(a.poi.id, b.poi.id);
  });
  test('switching lunch off removes the lunch stop', async () => {
    const c = await loadApp();
    const box = c.w.document.querySelector('[data-s=lunch]'); box.checked = false; box.dispatchEvent(new c.w.Event('change', { bubbles: true }));
    assert.deepEqual([...c.stops().map(s => s.type)], ['drink', 'drink']);
  });
  test('north side, parked at Biela Púť: north huts only, back at Biela Púť', async () => {
    const c = await loadApp({ storage: { 'jp.set': { start: 'BIE', area: 'N' } } });
    for (const s of c.stops()) assert.ok(['N', 'X'].includes(c.T.NODES[s.poi.node][2]), s.poi.name);
    assert.equal(c.T.P.home, true);
    assert.ok(c.T.P.steps.every(s => !s.a.l || ['N', 'X'].includes(c.T.NODES[s.a.l.from][2])));
  });
});

describe('official status and your own switches', () => {
  test('a lift the resort closed is never in the plan', async () => {
    const st = allOpen(); st.lifts.A5 = false;
    const c = await loadApp({ status: st });
    assert.ok(!c.steps().some(s => s.id === 'A5'));
  });
  test('A2 closed while skiing south: warning shown and the summit is avoided', async () => {
    const st = allOpen(); st.lifts.A2 = false;
    const c = await loadApp({ status: st });
    assert.match(c.msg(), /A2 Kosodrevina – Chopok is closed/);
    assert.ok(!c.steps().some(s => s.id === 'A2'));
  });
  test('switching a lift off yourself removes it; Reset brings it back', async () => {
    const c = await loadApp();
    assert.ok(c.steps().some(s => s.id === 'A5'));
    const box = c.w.document.querySelector('#cols [data-k=lifts][data-id=A5]'); box.checked = false; box.dispatchEvent(new c.w.Event('change', { bubbles: true }));
    assert.ok(!c.steps().some(s => s.id === 'A5'), 'A5 no longer used');
    assert.match(c.w.document.querySelector('#cols [data-id=A5]').closest('label').textContent, /changed/);
    c.click('reset');
    assert.ok(c.steps().some(s => s.id === 'A5'));
  });
  test('status cannot be loaded: last saved status is used and you are told', async () => {
    const st = allOpen(); st.lifts.A5 = false; st.updated = '17.12.2026 15:00';
    const c = await loadApp({ statusFails: true, storage: { 'jp.status': { updated: st.updated, open: '08:30', close: '15:30', lifts: st.lifts, runs: st.runs } } });
    assert.ok(!c.steps().some(s => s.id === 'A5'), 'uses the saved status');
    assert.match(c.$('cStat').className, /bad/);
  });
  test('broken opening hours in the status fall back to 08:30–15:30', async () => {
    const c = await loadApp({ status: { ...allOpen(), open: 'tbd', close: '' } });
    assert.equal(c.T.OFF.open, '08:30'); assert.equal(c.T.OFF.close, '15:30');
  });
});

describe('buttons', () => {
  test('Done ✓ moves to the next step', async () => {
    const c = await loadApp();
    c.click('bDone');
    assert.equal(c.T.D.ci, 1);
  });
  test('Beer now: goes to a bar now, open-ended, then continues the day after "Finished"', async () => {
    const c = await loadApp({ t: '11:20' });
    c.at('KOS');                                     // standing at Kosodrevina
    c.click('bBeer');
    const first = c.stops()[0];
    assert.equal(first.forced, true); assert.equal(first.type, 'drink');
    assert.ok(first.poi.drink > 0);
    assert.match(c.msg(), new RegExp(first.poi.name));
    while (c.T.P.steps[c.T.D.ci].a.k !== 'stop') c.click('bDone');
    assert.equal(c.$('bDone').textContent, '▶Finished');
    c.click('bDone');
    assert.equal(c.T.D.now, null);
    assert.ok(!c.stops().some(s => s.forced), 'forced stop gone after finishing it');
    assert.ok(c.T.P.home, 'still gets back to the car');
  });
  test('Lunch now picks a place that serves lunch', async () => {
    const c = await loadApp({ t: '12:00' });
    c.at('KOS');
    c.click('bLunch');
    const s = c.stops()[0];
    assert.equal(s.type, 'lunch'); assert.ok(s.poi.lunch > 0);
  });
  test('Re-plan with no position explains what to do', async () => {
    const c = await loadApp({ gps: false });
    c.click('bRe');
    assert.match(c.msg(), /No position yet/);
  });
  test('Re-plan when far from the resort explains why nothing happens', async () => {
    const c = await loadApp();
    c.fix(47.5, 19.04);                              // Budapest
    c.click('bRe');
    assert.match(c.msg(), /more than 3 km/);
  });
  test('New day clears progress', async () => {
    const c = await loadApp();
    c.click('bDone'); c.click('bDone');
    c.click('bNew');
    assert.equal(c.T.D.ci, 0); assert.equal(c.T.D.base, null);
  });
});

describe('GPS following and automatic re-planning', () => {
  test('riding the next planned lift moves the plan forward', async () => {
    const c = await loadApp({ t: '09:31' });
    const steps = c.T.P.steps;
    const i = steps.findIndex((s, k) => k > 0 && s.a.k === 'up' && c.T.GEO.lifts[s.a.l.id]);
    assert.ok(i > 0 && i < 8, 'a lift comes up within the next steps');
    c.onLift(steps[i].a.l.id, 0.3); c.onLift(steps[i].a.l.id, 0.6);
    assert.equal(c.T.D.ci, i);
  });
  test('riding a lift that is not in the plan: told, then re-planned from there', async () => {
    const c = await loadApp({ t: '09:31' });
    const planned = new Set(c.T.P.steps.slice(0, 12).map(s => s.a.l?.id));   // the app looks 8 steps ahead
    const other = ['B6', 'C4', 'C5', 'C6', 'A5', 'A2'].find(id => !planned.has(id) && c.T.GEO.lifts[id]);
    assert.ok(other, 'found a lift that is not coming up');
    c.onLift(other, 0.2); c.onLift(other, 0.4);
    assert.match(c.msg(), /which isn't the next step/);
    c.onLift(other, 0.6);
    assert.match(c.msg(), /left the planned route/);
    assert.equal(c.T.D.base.via, 'lift' + other);
    assert.ok(c.T.P.home, 'new plan still gets back to the car');
  });
  test('running 90 minutes late: plan is rebuilt from where you are, still back by 15:45', async () => {
    const c = await loadApp({ t: '11:00' });            // plan starts 09:30, you are still at the car
    c.at('KRU');
    assert.match(c.msg(), /min behind/);
    assert.ok(mins(c.steps()[0].t) >= mins('11:00'), 'new plan starts now');
    assert.ok(c.T.P.finish <= mins('15:45'));
  });
  test('riding a chairlift alongside a run: no jump in the plan, no re-plan, run not counted as skied', async () => {
    const c = await loadApp({ t: '09:31' });
    const before = c.T.P.steps.length;
    c.onLift('B6', 0.5);                                   // B6 runs right next to run 34a
    assert.equal(c.T.D.ci, 0, 'plan pointer unchanged');
    assert.equal(c.msg(), '', 'no automatic re-plan from one ambiguous fix');
    assert.equal(c.T.P.steps.length, before);
    assert.ok(!(c.T.D.buckets['34a'] || []).some(Boolean), '34a not marked as skied');
  });
  test('GPS skiing on a run is counted as skied', async () => {
    const c = await loadApp({ t: '10:00' });
    const run = c.T.GEO.runs['34'][0];
    for (const p of run) c.fix(p[0], p[1]);
    assert.ok(c.T.D.buckets['34'].filter(Boolean).length >= 10);
  });
});

describe('saved state', () => {
  test('yesterday\'s progress is not carried into today', async () => {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const key = 'jp.day.' + y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    const c = await loadApp({ storage: { [key]: { base: { from: 'CHO', t0: 700 }, ci: 5, buckets: {} } } });
    assert.equal(c.T.D.ci, 0); assert.equal(c.T.D.base, null);
  });
  test('settings survive a reload', async () => {
    const a = await loadApp();
    a.w.document.querySelector('#sArea [data-v=N]').click();
    const saved = JSON.parse(a.w.localStorage.getItem('jp.set'));
    const b = await loadApp({ storage: { 'jp.set': saved } });
    assert.equal(b.T.S.area, 'N');
  });
});
