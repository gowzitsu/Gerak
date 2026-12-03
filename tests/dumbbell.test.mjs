import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterSession, calibrate, initState, setKg } from '../js/progression.js';
import { buildSession, phaseFor, setsFor, nextVariant } from '../js/program.js';
import { PATTERNS, DB_ORDER } from '../js/exercises.js';

const O = { kgStep: 1, maxKg: 10, minKg: 1 };
const S = (kg, target, extra = {}) => ({ level: 1, kg, target, cal: false, stall: 0, ...extra });
const sets = (kg, vals, feel = 'pas') => vals.map((v, i) => ({ val: v, kg, level: 1, feel: Array.isArray(feel) ? feel[i] : feel }));

test('state awal dumbbell punya kg awal & mode kalibrasi', () => {
  const st = initState('dbSquat');
  assert.equal(st.kg, 7.5);
  assert.equal(st.cal, true);
  assert.equal(st.target, 10);
});

test('naik rep dulu: target tercapai → +1', () => {
  const r = afterSession(S(7.5, 11), 'row', sets(7.5, [11, 11, 12]), O);
  assert.equal(r.change, 'reps');
  assert.equal(r.state.target, 12);
  assert.equal(r.state.kg, 7.5);
});

test('naik beban: semua set tembus 15 tanpa mentok → +kgStep, target balik 10', () => {
  const r = afterSession(S(7.5, 15), 'dbSquat', sets(7.5, [15, 15, 16]), O);
  assert.equal(r.change, 'up');
  assert.equal(r.state.kg, 8.5);
  assert.equal(r.state.target, 10);
});

test('kgStep ikut setelan (1,25)', () => {
  const r = afterSession(S(5, 15), 'press', sets(5, [15, 15, 15]), { ...O, kgStep: 1.25 });
  assert.equal(r.state.kg, 6.25);
});

test('udah max 10 kg → nggak naik beban, target rep naik', () => {
  const r = afterSession(S(10, 15), 'rdl', sets(10, [15, 16, 15]), O);
  assert.equal(r.state.kg, 10);
  assert.equal(r.state.target, 16);
});

test('mentok 2 sesi berturut-turut → turun beban', () => {
  const m = ['pas', 'pas', 'mentok'];
  const r1 = afterSession(S(7.5, 12), 'row', sets(7.5, [12, 11, 9], m), O);
  assert.equal(r1.state.kg, 7.5);
  assert.equal(r1.state.stall, 1);
  const r2 = afterSession(r1.state, 'row', sets(7.5, [12, 11, 9], m), O);
  assert.equal(r2.change, 'down');
  assert.equal(r2.state.kg, 6.5);
});

test('set pertama di bawah 10 → turun beban', () => {
  const r = afterSession(S(7.5, 10), 'dbSquat', sets(7.5, [7, 6]), O);
  assert.equal(r.change, 'down');
  assert.equal(r.state.kg, 6.5);
});

test('kalibrasi: 22 rep (jauh di atas 15) → lompat 2 langkah', () => {
  const r = calibrate(initState('dbSquat'), 'dbSquat', 22, O);
  assert.equal(r.change, 'up');
  assert.equal(r.state.kg, 9.5);
  assert.equal(r.state.cal, true);
});

test('kalibrasi: kegampangan tapi udah max → selesai di target 15', () => {
  const r = calibrate({ ...initState('rdl'), kg: 10 }, 'rdl', 18, O);
  assert.equal(r.change, 'found');
  assert.equal(r.state.kg, 10);
  assert.equal(r.state.target, 15);
});

test('kalibrasi: terlalu berat → turun beban; pas → selesai', () => {
  const down = calibrate(initState('press'), 'press', 6, O);
  assert.equal(down.state.kg, 4);
  const ok = calibrate(initState('press'), 'press', 12, O);
  assert.equal(ok.change, 'found');
  assert.equal(ok.state.target, 12);
});

test('setelah ganti kg di tengah sesi → target dari set di kg terakhir', () => {
  const st = S(8.5, 10);
  const s = [{ val: 18, kg: 7.5, level: 1, feel: 'gampang' }, { val: 12, kg: 8.5, level: 1, feel: 'pas' }];
  const r = afterSession(st, 'row', s, O);
  assert.equal(r.change, 'found');
  assert.equal(r.state.target, 12);
});

test('setKg dibatasi min & max', () => {
  assert.equal(setKg(S(9.5, 10), 11, O).kg, 10);
  assert.equal(setKg(S(1.5, 10), 0.5, O).kg, 1);
});

test('sesi dumbbell normal: 22 set, urutan berpasangan', () => {
  const plan = buildSession({ program: 'db', kind: 'full', mode: 'normal', phase: phaseFor(2), finisher: false });
  const st = plan.steps.filter((s) => s.type === 'set');
  assert.equal(st.length, 22);
  assert.deepEqual(st.slice(0, 6).map((s) => s.pattern), ['dbSquat', 'row', 'dbSquat', 'row', 'dbSquat', 'row']);
  assert.equal(st.at(-1).pattern, 'coreF');
  // pindah antar pasangan pakai rest pendek
  const i = plan.steps.findIndex((s) => s.type === 'set');
  assert.equal(plan.steps[i + 1].swap, true);
  assert.equal(plan.steps[i + 1].secs, 15);
});

test('mode ringan/plus = ∓1 set (min 1)', () => {
  assert.equal(setsFor('dbSquat', 'ringan'), 2);
  assert.equal(setsFor('curl', 'plus'), 3);
  assert.equal(setsFor('coreF', 'ringan'), 1);
  const ringan = buildSession({ program: 'db', kind: 'full', mode: 'ringan', phase: phaseFor(1), finisher: false });
  assert.equal(ringan.steps.filter((s) => s.type === 'set').length, 14);
});

test('kilat dumbbell: squat + row + push-up, 2 set', () => {
  const plan = buildSession({ program: 'db', kind: 'kilat', mode: 'normal', phase: phaseFor(2) });
  const st = plan.steps.filter((s) => s.type === 'set');
  assert.equal(st.length, 6);
  assert.deepEqual([...new Set(st.map((s) => s.pattern))], ['dbSquat', 'row', 'push']);
});

test('sesi dumbbell nggak ganggu giliran A/B program tanpa alat', () => {
  assert.equal(nextVariant([{ kind: 'full', variant: 'A' }, { kind: 'full', program: 'db', variant: null }]), 'B');
});

test('semua gerakan DB_ORDER punya data & animasi', async () => {
  globalThis.matchMedia = () => ({ matches: false });
  const { ANIMS } = await import('../js/figure.js');
  for (const p of DB_ORDER) {
    assert.ok(PATTERNS[p], p);
    for (const L of PATTERNS[p].levels) assert.ok(ANIMS[L.anim], `${p}: anim ${L.anim}`);
  }
});
