// Program: fase roadmap, template sesi, sistem poin mingguan.
import { WARMUP, FINISHER, PATTERNS, levelDef } from './exercises.js';

export const MODES = {
  ringan: { label: 'Ringan', rounds: 2 },
  normal: { label: 'Normal', rounds: 3 },
  plus: { label: 'Plus', rounds: 4 },
};

export const POINTS = { full: 1, kilat: 0.5, cardio: 0 };

const PHASES = [
  { from: 1, to: 1, key: 'kal', name: 'Kalibrasi', mode: 'ringan', rest: 45, target: 2.5, finisher: false,
    focus: 'Mode Ringan. Set pertama tiap gerakan = tes level, app otomatis geser level. Fokus belajar form.',
    focusDb: 'Mode Ringan (−1 set). Set pertama tiap gerakan = tes, app otomatis geser level/beban sampai pas. Fokus belajar form.' },
  { from: 2, to: 4, key: 'fondasi', name: 'Fondasi', mode: 'normal', rest: 45, target: 3, finisher: false,
    focus: 'Mode Normal. Kejar target rep tiap sesi, naik level kalau semua set tembus batas atas.',
    focusDb: 'Mode Normal. Kejar target rep tiap sesi, naik level/beban kalau semua set tembus batas atas.' },
  { from: 5, to: 5, key: 'cek1', name: 'Cek-in #1', mode: 'ringan', rest: 45, target: 2, finisher: false, checkin: true,
    focus: 'Minggu ringan (deload). Tes max + ukur BB, lingkar perut, foto depan/samping.' },
  { from: 6, to: 8, key: 'bangun', name: 'Bangun', mode: 'normal', rest: 40, target: 3, finisher: true, plusOk: true,
    focus: 'Tempo lebih ketat, mode Plus kalau kuat, tambah finisher 3 menit.' },
  { from: 9, to: 9, key: 'cek2', name: 'Cek-in #2', mode: 'ringan', rest: 45, target: 2, finisher: false, checkin: true,
    focus: 'Deload lagi + tes max + ukur. Bandingkan dengan cek-in #1.' },
  { from: 10, to: 12, key: 'tajam', name: 'Pertajam', mode: 'normal', rest: 30, target: 3.5, finisher: true, plusOk: true,
    focus: 'Istirahat 30 detik, target 3–4 poin, level satu kaki & tempo.',
    focusDb: 'Istirahat lebih pendek, target 3–4 poin. Udah banyak yang di level tertinggi? Naikin beban semua.' },
  { from: 13, to: 13, key: 'eval', name: 'Evaluasi', mode: 'normal', rest: 30, target: 3, finisher: true, plusOk: true, checkin: true,
    focus: 'Tes + ukur terakhir. Export data, kirim ke Claude buat nyusun siklus berikutnya.' },
  { from: 14, to: 999, key: 'lanjut', name: 'Lanjutan', mode: 'normal', rest: 30, target: 3.5, finisher: true, plusOk: true,
    focus: 'Lanjut pola Pertajam sambil nunggu program siklus berikutnya.' },
];

export const ROADMAP = PHASES.slice(0, 7);

export function phaseFor(week) {
  return PHASES.find((p) => week >= p.from && week <= p.to) || PHASES[0];
}

// ---------- tanggal & minggu (Senin = awal minggu) ----------
export function ymd(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
export function mondayOf(d) {
  const x = new Date(typeof d === 'string' ? d + 'T00:00:00' : d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
export function weekIndex(startDate, date = new Date()) {
  if (!startDate) return 1;
  const diff = mondayOf(date) - mondayOf(startDate);
  return Math.floor(Math.round(diff / 86400000) / 7) + 1;
}

export function weekPoints(sessions, date = new Date()) {
  const m = ymd(mondayOf(date));
  const end = new Date(mondayOf(date)); end.setDate(end.getDate() + 7);
  const e = ymd(end);
  return sessions.filter((s) => s.date >= m && s.date < e).reduce((a, s) => a + (POINTS[s.kind] || 0), 0);
}

export function nextVariant(sessions) {
  const last = [...sessions].reverse().find((s) => (s.kind === 'full' || s.kind === 'kilat') && s.variant);
  return last?.variant === 'A' ? 'B' : 'A';
}

// Sesi penuh kemarin? (peringatan lembut, bukan larangan)
export function fullYesterday(sessions, today = new Date()) {
  const y = new Date(today); y.setDate(y.getDate() - 1);
  const ys = ymd(y);
  return sessions.some((s) => s.kind === 'full' && s.date === ys);
}

// ---------- template sesi ----------
export const TEMPLATES = {
  full: { A: ['push', 'squat', 'back', 'hinge', 'coreF'], B: ['pike', 'single', 'back', 'hinge', 'coreS'] },
  kilat: { A: ['push', 'squat', 'coreF'], B: ['push', 'single', 'coreS'] },
};

const KILAT_WARMUP = [WARMUP[0], WARMUP[1]].map((w) => ({ ...w, secs: 30 }));

// ---------- program dumbbell: dikerjain berpasangan (superset) ----------
// Tiap grup: gerakan A → pindah (15 dtk) → gerakan B → istirahat → ulang sampai set habis.
export const DB_TEMPLATES = {
  full: [['dbSquat', 'row'], ['rdl', 'push'], ['press', 'curl'], ['tri', 'raise'], ['coreF']],
  kilat: [['dbSquat', 'row', 'push']],
};
const DB_BASE_SETS = { push: 3, coreF: 1 };
const MODE_DELTA = { ringan: -1, normal: 0, plus: 1 };

export function setsFor(pattern, mode) {
  const base = PATTERNS[pattern].sets ?? DB_BASE_SETS[pattern] ?? 3;
  return Math.max(1, base + (MODE_DELTA[mode] ?? 0));
}

function buildDb({ kind, mode, phase, restSec, finisher }) {
  const kilat = kind === 'kilat';
  const groups = DB_TEMPLATES[kind];
  const swap = kilat ? 20 : 15;
  const pairRest = kilat ? 45 : (restSec || phase.rest + 15);
  const steps = [];
  for (const w of kilat ? KILAT_WARMUP : WARMUP) steps.push({ type: 'warmup', ...w });
  groups.forEach((g, gi) => {
    const sets = Object.fromEntries(g.map((p) => [p, kilat ? 2 : setsFor(p, mode)]));
    const rounds = Math.max(...Object.values(sets));
    for (let r = 1; r <= rounds; r++) {
      const inRound = g.filter((p) => sets[p] >= r);
      inRound.forEach((p, i) => {
        steps.push({ type: 'set', pattern: p, round: r, rounds: sets[p], idx: i + 1, count: inRound.length, group: gi + 1, groups: groups.length });
        if (i < inRound.length - 1) steps.push({ type: 'rest', secs: swap, swap: true });
      });
      if (r < rounds) steps.push({ type: 'rest', secs: pairRest });
    }
    if (gi < groups.length - 1) steps.push({ type: 'rest', secs: pairRest, roundBreak: true, groupBreak: true });
  });
  if (finisher && !kilat) {
    steps.push({ type: 'rest', secs: 60, roundBreak: true, label: 'Siap-siap finisher' });
    FINISHER.forEach((f, i) => {
      steps.push({ type: 'warmup', finisher: true, ...f });
      if (i < FINISHER.length - 1) steps.push({ type: 'rest', secs: 30 });
    });
  }
  steps.push({ type: 'summary' });
  return { program: 'db', kind, variant: null, mode: kilat ? 'kilat' : mode, rounds: null, groups, patterns: groups.flat(), steps };
}

// Bangun daftar langkah buat player.
export function buildSession({ program = 'bw', kind, variant, mode, phase, restSec, finisher }) {
  if (program === 'db') return buildDb({ kind, mode, phase, restSec, finisher });
  const patterns = TEMPLATES[kind][variant];
  const rounds = kind === 'kilat' ? 2 : MODES[mode].rounds;
  const restMove = kind === 'kilat' ? 25 : (restSec || phase.rest);
  const restRound = kind === 'kilat' ? 45 : 90;
  const steps = [];
  for (const w of kind === 'kilat' ? KILAT_WARMUP : WARMUP) steps.push({ type: 'warmup', ...w });
  for (let r = 1; r <= rounds; r++) {
    patterns.forEach((p, i) => {
      steps.push({ type: 'set', pattern: p, round: r, rounds, idx: i + 1, count: patterns.length });
      const lastInRound = i === patterns.length - 1;
      if (!lastInRound) steps.push({ type: 'rest', secs: restMove });
      else if (r < rounds) steps.push({ type: 'rest', secs: restRound, roundBreak: true });
    });
  }
  if (finisher && kind === 'full') {
    steps.push({ type: 'rest', secs: 60, roundBreak: true, label: 'Siap-siap finisher' });
    FINISHER.forEach((f, i) => {
      steps.push({ type: 'warmup', finisher: true, ...f });
      if (i < FINISHER.length - 1) steps.push({ type: 'rest', secs: 30 });
    });
  }
  steps.push({ type: 'summary' });
  return { program: 'bw', kind, variant, mode: kind === 'kilat' ? 'kilat' : mode, rounds, patterns, steps };
}

// Perkiraan durasi (menit) buat ditampilkan di tombol.
export function estimateMinutes(plan, levels) {
  let s = 0;
  for (const st of plan.steps) {
    if (st.type === 'warmup' || st.type === 'rest') s += st.secs;
    if (st.type === 'set') {
      const lv = levels[st.pattern];
      const def = levelDef(st.pattern, lv.level);
      const per = def.kind === 'hold' ? lv.target : lv.target * 3.2;
      s += per * (def.side ? 2 : 1) + (def.side ? 8 : 0) + 10;
    }
  }
  return Math.round(s / 60);
}

// Saran mode Plus: ≥3 sesi penuh 7 hari terakhir tanpa "Mentok".
export function suggestPlus(sessions, phase, today = new Date()) {
  if (!phase.plusOk) return false;
  const since = new Date(today); since.setDate(since.getDate() - 7);
  const recent = sessions.filter((s) => s.kind === 'full' && s.date > ymd(since));
  if (recent.length < 3) return false;
  return recent.every((s) => s.exercises.every((e) => e.sets.every((x) => x.feel !== 'mentok')));
}
