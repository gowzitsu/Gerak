import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterSession, calibrate, initState, bumpAll, maxedCount, initLevels } from '../js/progression.js';
import { levelDef, maxLevel, PATTERNS } from '../js/exercises.js';
import { parseImport } from '../js/store.js';

const ONE = { kgStep: 1, maxKg: 10, minKg: 1, oneKg: true };
const sets = (level, vals, feel = 'pas') => vals.map((v) => ({ val: v, level, kg: 6, feel }));

test('satu beban: semua set tembus 15 → naik level variasi, beban nggak berubah', () => {
  const st = { level: 1, target: 15, cal: false, stall: 0, kg: 7.5 };
  const r = afterSession(st, 'dbSquat', sets(1, [15, 15, 16]), ONE);
  assert.equal(r.change, 'up');
  assert.equal(r.state.level, 2);
  assert.equal(levelDef('dbSquat', 2).name, 'Tempo squat dumbbell 3-1-1');
  assert.equal(r.state.kg, 7.5);
});

test('satu beban: kalibrasi geser level, bukan kg', () => {
  const r = calibrate(initState('curl'), 'curl', 20, ONE);
  assert.equal(r.change, 'up');
  assert.equal(r.state.level, 2);
  assert.equal(r.state.kg, PATTERNS.curl.kg0);
  const down = calibrate(initState('press'), 'press', 5, ONE); // mulai L2 press, terlalu berat → turun ke push press
  assert.equal(down.state.level, 1);
  assert.equal(levelDef('press', 1).name, 'Push press');
});

test('maxedCount & bumpAll: naik beban semua, tiap gerakan turun 1 level', () => {
  const lv = initLevels();
  for (const p of ['dbSquat', 'rdl', 'row', 'press']) lv[p] = { ...lv[p], level: maxLevel(p), target: 12, cal: false };
  assert.equal(maxedCount(lv), 4);
  const r = bumpAll(lv, 6, ONE);
  assert.equal(r.kg, 7);
  assert.equal(r.levels.dbSquat.level, maxLevel('dbSquat') - 1);
  assert.equal(r.levels.dbSquat.target, levelDef('dbSquat', maxLevel('dbSquat') - 1).range[0]);
  assert.equal(r.levels.curl.level, 1); // udah L1 tetap L1
  assert.equal(r.levels.push.level, lv.push.level); // bodyweight nggak ikut
  assert.equal(bumpAll(lv, 10, ONE).kg, 10); // max
});

test('migrasi v2 → v3: state dumbbell direset, push & riwayat aman, default satu beban 6 kg', () => {
  const v2 = { version: 2, settings: { program: 'db', kgStep: 1, maxKg: 10 },
    levels: { push: { level: 4, target: 11, cal: false, stall: 0 }, press: { level: 1, target: 10, cal: false, stall: 0, kg: 5 } },
    sessions: [{ id: 'x', date: '2026-12-02', kind: 'full', exercises: [] }] };
  const d = parseImport(JSON.stringify(v2));
  assert.equal(d.version, 3);
  assert.equal(d.levels.push.level, 4);
  assert.equal(d.levels.press.level, 2);
  assert.equal(d.levels.press.cal, true);
  assert.equal(d.settings.loadMode, 'one');
  assert.equal(d.settings.dbKg, 6);
  assert.equal(d.sessions.length, 1);
});

test('semua tangga dumbbell punya animasi', async () => {
  globalThis.matchMedia = () => ({ matches: false });
  const { ANIMS } = await import('../js/figure.js');
  for (const [p, P] of Object.entries(PATTERNS)) for (const L of P.levels) assert.ok(ANIMS[L.anim], `${p}: ${L.anim}`);
});
