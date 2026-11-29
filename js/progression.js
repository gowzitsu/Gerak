// Aturan progressive overload. Semua fungsi murni (tanpa DOM/storage) biar gampang dites.
import { PATTERNS, START_LEVEL, levelDef, maxLevel } from './exercises.js';

export const FEELS = {
  gampang: { label: 'Gampang', hint: 'Masih sisa ≥4' },
  pas: { label: 'Pas', hint: 'Sisa 1–3' },
  mentok: { label: 'Mentok', hint: 'Habis / form rusak' },
};

export function stepFor(def) {
  if (def.kind === 'hold') return 5;
  return def.range[1] - def.range[0] >= 10 ? 2 : 1;
}

const mid = (def) => Math.round((def.range[0] + def.range[1]) / 2);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function initState(pattern) {
  const level = START_LEVEL[pattern] ?? 1;
  return { level, target: levelDef(pattern, level).range[0], cal: true, stall: 0 };
}

export function initLevels() {
  return Object.fromEntries(Object.keys(PATTERNS).map((p) => [p, initState(p)]));
}

// Tes kalibrasi: dipanggil setelah tiap set selama state.cal masih true.
// Return state baru + pesan, atau null kalau bukan mode kalibrasi.
export function calibrate(state, p, val) {
  if (!state.cal) return null;
  const def = levelDef(p, state.level);
  const [lo, hi] = def.range;
  if (val > hi && state.level < maxLevel(p)) {
    const n = levelDef(p, state.level + 1);
    return { state: { ...state, level: state.level + 1, target: n.range[0], cal: true }, change: 'up',
      msg: `${def.name} kegampangan → ronde berikutnya pakai ${n.name}.` };
  }
  if (val < lo && state.level > 1) {
    const n = levelDef(p, state.level - 1);
    return { state: { ...state, level: state.level - 1, target: mid(n), cal: true }, change: 'down',
      msg: `${def.name} masih berat → ronde berikutnya pakai ${n.name}.` };
  }
  return { state: { ...state, cal: false, target: clamp(val, lo, hi) }, change: 'found',
    msg: `Pas! ${def.name} jadi level lo, target ${clamp(val, lo, hi)}.` };
}

// Evaluasi setelah sesi. sets = [{val, feel, level}] untuk satu pola.
export function afterSession(state, p, sets) {
  const done = sets.filter((s) => s.level === state.level && Number.isFinite(s.val));
  if (!done.length) return { state, change: 'none', msg: '' };
  const def = levelDef(p, state.level);
  const [lo, hi] = def.range;
  const step = stepFor(def);
  const vals = done.map((s) => s.val);
  const minV = Math.min(...vals);
  const first = vals[0];
  const anyMentok = done.some((s) => s.feel === 'mentok');
  const allGampang = done.every((s) => s.feel === 'gampang');
  const calibrated = sets.some((s) => s.level !== state.level) || state.cal;

  if (calibrated) {
    const target = clamp(minV, lo, hi);
    return { state: { ...state, cal: false, stall: 0, target }, change: 'found', msg: `Mulai dari ${def.name}, target ${target}.` };
  }

  // 4. Turun level
  if (first < lo || (anyMentok && state.stall >= 1)) {
    if (state.level > 1) {
      const n = levelDef(p, state.level - 1);
      return { state: { ...state, level: state.level - 1, target: mid(n), stall: 0 }, change: 'down',
        msg: `Turun ke ${n.name} dulu, target ${mid(n)}.` };
    }
    return { state: { ...state, target: lo, stall: 0 }, change: 'hold', msg: `Ulang di target ${lo}.` };
  }
  // 2. Naik level
  if (vals.every((v) => v >= hi) && !anyMentok) {
    if (state.level < maxLevel(p)) {
      const n = levelDef(p, state.level + 1);
      return { state: { ...state, level: state.level + 1, target: n.range[0], stall: 0 }, change: 'up',
        msg: `Naik level! ${n.name}, target ${n.range[0]}.` };
    }
    const target = Math.min(hi * 2, minV + step);
    return { state: { ...state, target, stall: 0 }, change: 'reps', msg: `Level tertinggi. Target ${target}.` };
  }
  // 3. Lompat cepat
  if (allGampang && minV >= mid(def)) {
    return { state: { ...state, target: hi, stall: 0 }, change: 'jump', msg: `Kegampangan, langsung target ${hi}.` };
  }
  if (anyMentok) {
    return { state: { ...state, stall: state.stall + 1 }, change: 'hold',
      msg: `Tahan di target ${state.target}. Mentok sekali lagi = turun level.` };
  }
  // 1. Naik rep
  if (minV >= state.target) {
    const bump = allGampang ? step * 2 : step;
    const target = Math.min(hi, Math.max(state.target, minV) + bump);
    return { state: { ...state, target, stall: 0 }, change: 'reps', msg: `Target naik ke ${target}.` };
  }
  return { state: { ...state, stall: 0 }, change: 'hold', msg: `Kejar lagi target ${state.target}.` };
}

// Ganti level manual (tombol ±). Target balik ke batas bawah level baru.
export function setLevel(state, p, level) {
  const l = clamp(level, 1, maxLevel(p));
  return { ...state, level: l, target: levelDef(p, l).range[0], stall: 0, cal: false };
}
