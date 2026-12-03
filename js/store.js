// Penyimpanan lokal (localStorage) + export/import. Data cuma ada di device ini.
import { initLevels } from './progression.js';
import { PATTERNS } from './exercises.js';

const KEY = 'gerak.v1';
export const VERSION = 3; // v2: program dumbbell · v3: mode satu beban + tangga variasi dumbbell

export function defaults() {
  return {
    version: VERSION,
    profile: { nama: '' },
    startDate: null,
    settings: { voice: true, beep: true, restSec: 0, mode: 'auto', finisher: true, program: 'db', kgStep: 1, maxKg: 10, loadMode: 'one', dbKg: 6 },
    levels: initLevels(),
    sessions: [],
    metrics: [],
    lastBackup: null,
    createdAt: new Date().toISOString(),
  };
}

function migrate(d) {
  const base = defaults();
  const out = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, profile: { ...base.profile, ...(d.profile || {}) } };
  out.levels = { ...base.levels, ...(d.levels || {}) };
  for (const p of Object.keys(PATTERNS)) {
    const isDbP = PATTERNS[p].load === 'db';
    // v3 ganti isi level dumbbell (jadi tangga variasi) → state dumbbell lama dikalibrasi ulang.
    if (!out.levels[p] || (isDbP && (d.version || 1) < 3)) out.levels[p] = base.levels[p];
    else if (isDbP && !Number.isFinite(out.levels[p].kg)) out.levels[p] = { ...out.levels[p], kg: PATTERNS[p].kg0 };
  }
  out.sessions = Array.isArray(d.sessions) ? d.sessions : [];
  out.metrics = Array.isArray(d.metrics) ? d.metrics : [];
  out.version = VERSION;
  return out;
}

let cache = null;

export function load() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? migrate(JSON.parse(raw)) : defaults();
  } catch {
    cache = defaults();
  }
  return cache;
}

export function save(d = cache) {
  cache = d;
  localStorage.setItem(KEY, JSON.stringify(d));
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}

// Opsi progresi beban dari setelan.
export function dbOpts(d = load()) {
  return { kgStep: d.settings.kgStep || 1, maxKg: d.settings.maxKg || 10, minKg: 1, oneKg: d.settings.loadMode !== 'per' };
}

// Beban yang dipakai satu gerakan dumbbell (mode satu beban = beban bersama).
export function kgFor(p, d = load()) {
  return d.settings.loadMode !== 'per' ? d.settings.dbKg : d.levels[p].kg;
}

export function update(fn) {
  const d = load();
  fn(d);
  save(d);
  return d;
}

export function reset() {
  cache = defaults();
  save(cache);
  return cache;
}

// ---------- export / import ----------
export function exportJson() {
  return JSON.stringify(load(), null, 1);
}

export function exportCode() {
  // Kode teks buat di-copy (base64 dari JSON, aman buat karakter non-ASCII).
  const bytes = new TextEncoder().encode(JSON.stringify(load()));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return 'GERAK1:' + btoa(bin);
}

export function parseImport(text) {
  const t = text.trim();
  let obj;
  if (t.startsWith('GERAK1:')) {
    const bin = atob(t.slice(7));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    obj = JSON.parse(new TextDecoder().decode(bytes));
  } else {
    obj = JSON.parse(t);
  }
  if (!obj || typeof obj !== 'object' || !('sessions' in obj) || !('levels' in obj)) {
    throw new Error('Format nggak dikenali. Pakai file atau kode dari menu Export Gerak.');
  }
  return migrate(obj);
}

export function importData(text) {
  const d = parseImport(text);
  save(d);
  return d;
}

export function markBackup() {
  update((d) => (d.lastBackup = new Date().toISOString()));
}

export function backupDue(d = load()) {
  if (!d.sessions.length) return false;
  if (!d.lastBackup) return d.sessions.length >= 3;
  return Date.now() - new Date(d.lastBackup).getTime() > 14 * 86400000;
}
