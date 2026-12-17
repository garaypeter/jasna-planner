// Live checks (LIVE=1, run daily in GitHub Actions): is the status job keeping status.json fresh,
// and does the official status still match the lifts and runs the planner knows?
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { LIFTS, RUNS } = require('../engine.js');
const skip = !process.env.LIVE && 'set LIVE=1 to run against the live site';

describe('live status', { skip }, () => {
  test('published status.json is fresh during lift hours and well-formed', async () => {
    const r = await fetch('https://garaypeter.github.io/jasna-planner/status.json?t=' + Date.now());
    assert.equal(r.status, 200);
    const s = await r.json();
    assert.match(s.open, /^\d\d:\d\d$/); assert.match(s.close, /^\d\d:\d\d$/);
    const known = LIFTS.filter(l => l.id in s.lifts).length;
    assert.ok(known >= LIFTS.length - 2, `official status covers ${known} of ${LIFTS.length} planner lifts`);
    assert.ok(RUNS.filter(x => x.id in s.runs).length >= RUNS.length - 3, 'official status covers the planner runs');
    const hour = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/Bratislava' }).format(new Date());
    const age = (Date.now() - Date.parse(s.fetched)) / 60000;
    if (hour >= 8 && hour < 16) assert.ok(age < 60, `status is ${Math.round(age)} min old`);
  });
});
