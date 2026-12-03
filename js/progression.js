// Aturan progressive overload. Semua fungsi murni (tanpa DOM/storage) biar gampang dites.
import { PATTERNS, START_LEVEL, levelDef, maxLevel, isDb, loadText } from './exercises.js';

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
  const st = { level, target: levelDef(pattern, level).range[0], cal: true, stall: 0 };
  if (isDb(pattern)) st.kg = PATTERNS[pattern].kg0;
  return st;
}

export function initLevels() {
  return Object.fromEntries(Object.keys(PATTERNS).map((p) => [p, initState(p)]));
}

// ---------- progresi beban (program dumbbell) ----------
// opts: kgStep = kenaikan plat per dumbbell, maxKg = batas dumbbell, minKg = beban paling ringan.
// oneKg: true = semua gerakan dumbbell satu beban → progresi lewat level (sama kayak bodyweight).
export const DB_OPTS = { kgStep: 1, maxKg: 10, minKg: 1, oneKg: false };
const perKg = (p, o) => isDb(p) && !o?.oneKg;
const rk = (kg) => Math.round(kg * 100) / 100;

export function setKg(state, kg, opts = DB_OPTS) {
  const o = { ...DB_OPTS, ...opts };
  return { ...state, kg: rk(clamp(kg, o.minKg, o.maxKg)) };
}

function calibrateDb(state, p, val, o) {
  const def = levelDef(p, state.level);
  const [lo, hi] = def.range;
  const t = (kg) => loadText(def, kg);
  if (val > hi) {
    const kg = rk(Math.min(o.maxKg, state.kg + (val >= hi + 5 ? 2 : 1) * o.kgStep));
    if (kg > state.kg) {
      return { state: { ...state, kg, target: lo, cal: true }, change: 'up',
        msg: `${t(state.kg)} kegampangan → set berikutnya ${t(kg)}.` };
    }
    return { state: { ...state, cal: false, target: hi }, change: 'found',
      msg: `Beban udah max (${t(state.kg)}). Target ${hi} rep, nanti naik lewat rep.` };
  }
  if (val < lo && state.kg - o.kgStep >= o.minKg) {
    const kg = rk(state.kg - o.kgStep);
    return { state: { ...state, kg, target: mid(def), cal: true }, change: 'down',
      msg: `${t(state.kg)} masih berat → set berikutnya ${t(kg)}.` };
  }
  const target = clamp(val, lo, hi);
  return { state: { ...state, cal: false, target }, change: 'found',
    msg: `Pas! ${t(state.kg)} jadi beban lo, target ${target}.` };
}

function afterSessionDb(state, p, sets, o) {
  const def = levelDef(p, state.level);
  const [lo, hi] = def.range;
  const t = (kg) => loadText(def, kg);
  const done = sets.filter((s) => s.kg === state.kg && Number.isFinite(s.val));
  if (!done.length) return { state, change: 'none', msg: '' };
  const vals = done.map((s) => s.val);
  const minV = Math.min(...vals);
  const first = vals[0];
  const anyMentok = done.some((s) => s.feel === 'mentok');
  const allGampang = done.every((s) => s.feel === 'gampang');
  const calibrated = sets.some((s) => s.kg !== state.kg) || state.cal;

  if (calibrated) {
    const target = clamp(minV, lo, hi);
    return { state: { ...state, cal: false, stall: 0, target }, change: 'found', msg: `Mulai dari ${t(state.kg)}, target ${target}.` };
  }
  // Turun beban
  if (first < lo || (anyMentok && state.stall >= 1)) {
    if (state.kg - o.kgStep >= o.minKg) {
      const kg = rk(state.kg - o.kgStep);
      return { state: { ...state, kg, target: mid(def), stall: 0 }, change: 'down',
        msg: `Turun ke ${t(kg)} dulu, target ${mid(def)}.` };
    }
    return { state: { ...state, target: lo, stall: 0 }, change: 'hold', msg: `Ulang di target ${lo}.` };
  }
  // Naik beban: semua set tembus batas atas tanpa Mentok
  if (vals.every((v) => v >= hi) && !anyMentok) {
    if (rk(state.kg + o.kgStep) <= o.maxKg) {
      const kg = rk(state.kg + o.kgStep);
      return { state: { ...state, kg, target: lo, stall: 0 }, change: 'up',
        msg: `Naik beban! ${t(kg)}, target ${lo}.` };
    }
    const target = Math.min(hi + 10, minV + 1);
    return { state: { ...state, target, stall: 0 }, change: 'reps',
      msg: `Beban udah max. Target ${target}, turunin pelan 3 detik biar tetap berat.` };
  }
  if (allGampang && minV >= mid(def)) {
    return { state: { ...state, target: hi, stall: 0 }, change: 'jump', msg: `Kegampangan, langsung target ${hi}.` };
  }
  if (anyMentok) {
    return { state: { ...state, stall: state.stall + 1 }, change: 'hold',
      msg: `Tahan di target ${state.target}. Mentok sekali lagi = turun beban.` };
  }
  if (minV >= state.target) {
    const target = Math.min(hi, Math.max(state.target, minV) + (allGampang ? 2 : 1));
    return { state: { ...state, target, stall: 0 }, change: 'reps', msg: `Target naik ke ${target}.` };
  }
  return { state: { ...state, stall: 0 }, change: 'hold', msg: `Kejar lagi target ${state.target}.` };
}

// Tes kalibrasi: dipanggil setelah tiap set selama state.cal masih true.
// Return state baru + pesan, atau null kalau bukan mode kalibrasi.
export function calibrate(state, p, val, opts) {
  if (!state.cal) return null;
  if (perKg(p, opts)) return calibrateDb(state, p, val, { ...DB_OPTS, ...opts });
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
export function afterSession(state, p, sets, opts) {
  if (perKg(p, opts)) return afterSessionDb(state, p, sets, { ...DB_OPTS, ...opts });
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

// ---------- mode satu beban: naik beban semua gerakan sekaligus ----------
export const DB_PATTERNS = () => Object.keys(PATTERNS).filter(isDb);

// Berapa gerakan dumbbell yang udah di level tertinggi (dan bukan lagi kalibrasi).
export function maxedCount(levels) {
  return DB_PATTERNS().filter((p) => levels[p] && !levels[p].cal && levels[p].level >= maxLevel(p)).length;
}

// Beban naik → tiap gerakan dumbbell turun 1 level biar tetap kekejar.
export function bumpAll(levels, kg, opts = DB_OPTS) {
  const o = { ...DB_OPTS, ...opts };
  const nkg = rk(Math.min(o.maxKg, kg + o.kgStep));
  const out = { ...levels };
  for (const p of DB_PATTERNS()) {
    const st = levels[p] || initState(p);
    const level = Math.max(1, st.level - 1);
    out[p] = { ...st, level, target: levelDef(p, level).range[0], stall: 0, cal: false };
  }
  return { levels: out, kg: nkg };
}
