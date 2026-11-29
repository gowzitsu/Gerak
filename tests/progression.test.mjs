import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterSession, calibrate, initState, setLevel } from '../js/progression.js';
import { levelDef } from '../js/exercises.js';
import { weekIndex, weekPoints, buildSession, phaseFor, nextVariant, ymd } from '../js/program.js';

const S = (level, target, extra = {}) => ({ level, target, cal: false, stall: 0, ...extra });
const sets = (level, vals, feel = 'pas') => vals.map((v, i) => ({ val: v, level, feel: Array.isArray(feel) ? feel[i] : feel }));

test('naik rep: target tercapai → +1 (rentang 8–15)', () => {
  const r = afterSession(S(4, 10), 'push', sets(4, [10, 10, 11]));
  assert.equal(r.change, 'reps');
  assert.equal(r.state.target, 11);
});

test('naik rep: rentang lebar (10–20) → +2', () => {
  const r = afterSession(S(2, 12), 'squat', sets(2, [12, 12, 12]));
  assert.equal(r.state.target, 14);
});

test('hold: +5 detik', () => {
  const r = afterSession(S(2, 25), 'coreF', sets(2, [25, 25]));
  assert.equal(r.state.target, 30);
});

test('target belum tercapai tanpa mentok → target tetap', () => {
  const r = afterSession(S(4, 12), 'push', sets(4, [12, 10, 9]));
  assert.equal(r.change, 'hold');
  assert.equal(r.state.target, 12);
});

test('naik level: semua set ≥ batas atas, tanpa mentok', () => {
  const r = afterSession(S(4, 15), 'push', sets(4, [15, 15, 16]));
  assert.equal(r.change, 'up');
  assert.equal(r.state.level, 5);
  assert.equal(r.state.target, levelDef('push', 5).range[0]);
});

test('tidak naik level kalau ada mentok walau angka tembus', () => {
  const r = afterSession(S(4, 15), 'push', sets(4, [15, 15, 15], ['pas', 'pas', 'mentok']));
  assert.notEqual(r.change, 'up');
  assert.equal(r.state.stall, 1);
});

test('lompat cepat: semua gampang & sudah di tengah rentang → target = batas atas', () => {
  const r = afterSession(S(4, 12), 'push', sets(4, [12, 12, 12], 'gampang'));
  assert.equal(r.change, 'jump');
  assert.equal(r.state.target, 15);
});

test('turun level: set pertama di bawah batas bawah', () => {
  const r = afterSession(S(4, 8), 'push', sets(4, [6, 5]));
  assert.equal(r.change, 'down');
  assert.equal(r.state.level, 3);
});

test('turun level: mentok 2 sesi berturut-turut', () => {
  const r1 = afterSession(S(4, 10), 'push', sets(4, [10, 9, 8], ['pas', 'pas', 'mentok']));
  assert.equal(r1.state.level, 4);
  const r2 = afterSession(r1.state, 'push', sets(4, [10, 9, 8], ['pas', 'pas', 'mentok']));
  assert.equal(r2.change, 'down');
  assert.equal(r2.state.level, 3);
});

test('level 1 nggak bisa turun lagi', () => {
  const r = afterSession(S(1, 8), 'push', sets(1, [4]));
  assert.equal(r.state.level, 1);
  assert.equal(r.state.target, 8);
});

test('level tertinggi: tetap tambah target di atas rentang', () => {
  const r = afterSession(S(7, 10), 'push', sets(7, [10, 10]));
  assert.equal(r.state.level, 7);
  assert.equal(r.state.target, 11);
});

test('kalibrasi: kegampangan → naik level, masih kalibrasi', () => {
  const st = initState('push'); // L3 push-up lutut, 8–15
  const r = calibrate(st, 'push', 22);
  assert.equal(r.change, 'up');
  assert.equal(r.state.level, 4);
  assert.equal(r.state.cal, true);
});

test('kalibrasi: terlalu berat → turun level', () => {
  const r = calibrate(initState('push'), 'push', 4);
  assert.equal(r.change, 'down');
  assert.equal(r.state.level, 2);
});

test('kalibrasi: dalam rentang → selesai, target = hasil', () => {
  const r = calibrate(initState('push'), 'push', 11);
  assert.equal(r.change, 'found');
  assert.equal(r.state.cal, false);
  assert.equal(r.state.target, 11);
});

test('afterSession setelah kalibrasi pakai set di level akhir saja', () => {
  const st = { level: 4, target: 8, cal: false, stall: 0 };
  const s = [{ val: 20, level: 3, feel: 'gampang' }, { val: 9, level: 4, feel: 'pas' }];
  const r = afterSession(st, 'push', s);
  assert.equal(r.change, 'found');
  assert.equal(r.state.target, 9);
});

test('ganti level manual reset target ke batas bawah', () => {
  const r = setLevel(S(4, 13), 'push', 2);
  assert.equal(r.level, 2);
  assert.equal(r.target, 8);
});

test('minggu dihitung dari Senin', () => {
  assert.equal(weekIndex('2026-11-30', new Date('2026-12-06T10:00:00')), 1); // Senin–Minggu sama
  assert.equal(weekIndex('2026-12-02', new Date('2026-12-07T10:00:00')), 2); // Rabu mulai, Senin depan = minggu 2
});

test('poin mingguan: penuh 1, kilat 0.5, kardio 0', () => {
  const ss = [
    { date: '2026-11-30', kind: 'full' }, { date: '2026-12-01', kind: 'kilat' },
    { date: '2026-12-02', kind: 'cardio' }, { date: '2026-12-07', kind: 'full' },
  ];
  assert.equal(weekPoints(ss, new Date('2026-12-03T08:00:00')), 1.5);
});

test('sesi: jumlah set sesuai mode & varian A/B bergantian', () => {
  const plan = buildSession({ kind: 'full', variant: 'A', mode: 'normal', phase: phaseFor(2), finisher: false });
  assert.equal(plan.steps.filter((s) => s.type === 'set').length, 15);
  const kilat = buildSession({ kind: 'kilat', variant: 'B', mode: 'normal', phase: phaseFor(2) });
  assert.equal(kilat.steps.filter((s) => s.type === 'set').length, 6);
  assert.equal(nextVariant([{ kind: 'full', variant: 'A' }]), 'B');
  assert.equal(nextVariant([]), 'A');
});

test('ymd format lokal', () => {
  assert.equal(ymd(new Date(2026, 0, 5)), '2026-01-05');
});
