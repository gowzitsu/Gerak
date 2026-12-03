// Render tiap layar (selain player).
import { PATTERNS, PATTERN_ORDER, DB_ORDER, PROGRAMS, levelDef, maxLevel, targetText, ytLink, isDb, loadText } from './exercises.js';
import { MODES, ROADMAP, TEMPLATES, DB_TEMPLATES, phaseFor, weekIndex, weekPoints, nextVariant, fullYesterday, buildSession,
  estimateMinutes, suggestPlus, ymd, mondayOf, POINTS } from './program.js';
import { setLevel, setKg, maxedCount, bumpAll } from './progression.js';
import { load, update, reset, exportJson, exportCode, importData, markBackup, backupDue, dbOpts, kgFor } from './store.js';

const kgTxt = (p, lv) => (isDb(p) ? loadText(levelDef(p, lv.level), kgFor(p)) : '');
const fmt = (v) => String(v).replace('.', ',');
const orderFor = (program) => (program === 'db' ? DB_ORDER : PATTERN_ORDER);
const DB_MODE_LABEL = { ringan: 'Ringan · −1 set', normal: 'Normal', plus: 'Plus · +1 set' };
import { mountFigure } from './figure.js';
import { startSession, getDraft, resumeDraft, discardDraft } from './player.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const view = () => document.getElementById('view');
export const toast = (msg) => {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
};
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const tgl = (s) => { const d = new Date(s + 'T00:00:00'); return `${d.getDate()} ${BULAN[d.getMonth()]}`; };
const KIND = { full: 'Sesi Penuh', kilat: 'Sesi Kilat', cardio: 'Kardio' };

let ui = { mode: null, kind: 'full', finisher: null };

function ptsBar(points, target) {
  const n = Math.max(3, Math.ceil(target), Math.ceil(points));
  return `<div class="pts" aria-label="${points} dari ${target} poin">${Array.from({ length: n }, (_, i) =>
    `<i style="--f:${Math.max(0, Math.min(1, points - i)) * 100}%"></i>`).join('')}</div>`;
}

// ================= HARI INI =================
export function renderToday() {
  const d = load();
  const started = !!d.startDate;
  const week = weekIndex(d.startDate);
  const phase = phaseFor(week);
  const pts = weekPoints(d.sessions);
  const variant = nextVariant(d.sessions);
  const now = new Date();
  const mode = ui.mode || (d.settings.mode !== 'auto' ? d.settings.mode : phase.mode);
  const fin = ui.finisher ?? (phase.finisher && d.settings.finisher);
  const program = d.settings.program;
  const db = program === 'db';
  const planFull = buildSession({ program, kind: 'full', variant, mode, phase, restSec: d.settings.restSec, finisher: fin });
  const planKilat = buildSession({ program, kind: 'kilat', variant, mode, phase });
  const minFull = estimateMinutes(planFull, d.levels), minKilat = estimateMinutes(planKilat, d.levels);
  const draft = getDraft();
  const sapa = now.getHours() < 11 ? 'Pagi' : now.getHours() < 15 ? 'Siang' : now.getHours() < 18 ? 'Sore' : 'Malam';
  const banners = [];
  if (draft) banners.push(`<div class="banner accent"><div><b>Ada sesi yang belum selesai</b>Lanjut dari langkah terakhir?</div>
    <div class="stack"><button class="btn small primary" data-act="resume">Lanjut</button><button class="btn small ghost" data-act="dropDraft">Buang</button></div></div>`);
  if (fullYesterday(d.sessions)) banners.push(`<div class="banner"><div><b>Kemarin udah Sesi Penuh</b>Boleh lanjut, tapi Sesi Kilat atau istirahat bikin recovery lebih enak.</div></div>`);
  if (suggestPlus(d.sessions, phase) && mode !== 'plus') banners.push(`<div class="banner accent"><div><b>Seminggu ini nggak ada yang mentok</b>Coba mode Plus (${db ? '+1 set tiap gerakan' : '4 ronde'}) kalau waktunya ada.</div></div>`);
  if (started && phase.checkin && !d.metrics.some((m) => mondayOf(m.date) >= mondayOf(now))) banners.push(`<div class="banner warn"><div><b>Minggu cek-in</b>Isi pengukuran & tes max di Progres.</div><a class="btn small" href="#progress">Isi</a></div>`);
  const o1 = dbOpts(d);
  const one = db && o1.oneKg;
  if (one && maxedCount(d.levels) >= 4 && d.settings.dbKg < o1.maxKg) banners.push(`<div class="banner accent"><div><b>Udah banyak yang mentok di level tertinggi</b>Naikin beban semua ke 2×${fmt(Math.min(o1.maxKg, d.settings.dbKg + o1.kgStep))} kg? Tiap gerakan turun 1 level.</div><button class="btn small primary" data-act="bumpAll">Naikin</button></div>`);
  if (backupDue(d)) banners.push(`<div class="banner warn"><div><b>Udah lama nggak backup</b>Data cuma ada di HP ini. Export biar aman.</div><a class="btn small" href="#settings">Backup</a></div>`);

  const plan = ui.kind === 'kilat' ? planKilat : planFull;
  const nSets = plan.steps.filter((s) => s.type === 'set').length;
  const mini = (p) => {
    const lv = d.levels[p], def = levelDef(p, lv.level), kg = one ? (def.db === 1 ? '1 dumbbell' : '') : kgTxt(p, lv);
    return `<div><span>${esc(def.name)}${lv.cal ? ' <span class="tag warn">tes</span>' : ''}</span><span class="num">${kg ? kg + ' · ' : ''}${targetText(def, lv.target)}</span></div>`;
  };
  const movesMini = plan.groups
    ? plan.groups.map((g, i) => `${plan.groups.length > 1 ? `<small class="eyebrow">${g.length > 1 ? 'Pasangan ' + (i + 1) : 'Penutup'}</small>` : ''}${g.map(mini).join('')}`).join('')
    : plan.patterns.map(mini).join('');
  const recent = [...d.sessions].reverse().slice(0, 4);

  view().innerHTML = `
    <div class="head"><div><p>${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]}</p>
      <h1>${sapa}${d.profile.nama ? ', ' + esc(d.profile.nama) : ''}</h1></div></div>
    ${banners.join('')}
    <section class="card">
      <div class="row between"><span class="eyebrow">${started ? `Minggu ${week}${week <= 12 ? ' dari 12' : ''}` : 'Belum mulai'}</span><span class="tag accent">${phase.name}</span></div>
      <div class="row between"><h2 class="num">${pts} <span class="muted" style="font-size:15px">/ ${phase.target} poin minggu ini</span></h2></div>
      ${ptsBar(pts, phase.target)}
      <small>${started ? esc((db && phase.focusDb) || phase.focus) : 'Minggu 1 (kalibrasi) mulai otomatis begitu lo nyimpen sesi pertama. Sesi Penuh = 1 poin, Sesi Kilat = ½ poin.'}</small>
    </section>
    <section class="card">
      <div class="seg" role="tablist">
        <button class="${ui.kind === 'full' ? 'on' : ''}" data-act="kind" data-v="full">Sesi Penuh · ${minFull} mnt</button>
        <button class="${ui.kind === 'kilat' ? 'on' : ''}" data-act="kind" data-v="kilat">Sesi Kilat · ${minKilat} mnt</button>
      </div>
      <div class="row between"><h2>${ui.kind === 'kilat' ? 'Kilat' : 'Sesi'} ${db ? 'Dumbbell' : variant}</h2>
        <small>${db ? `${nSets} set · ${ui.kind === 'kilat' ? '½' : '1'} poin` : ui.kind === 'kilat' ? '2 ronde · ½ poin' : `${MODES[mode].rounds} ronde · 1 poin`}</small></div>
      ${one ? `<div class="row between"><small>Beban semua gerakan: <b>2×${fmt(d.settings.dbKg)} kg</b>, nggak usah ganti plat</small><a class="btn small ghost" href="#settings">Ubah</a></div>` : ''}
      <div class="moves-mini">${movesMini}</div>
      ${ui.kind === 'full' ? `
        <div class="seg">${Object.entries(MODES).map(([k, m]) => `<button class="${mode === k ? 'on' : ''}" data-act="mode" data-v="${k}">${db ? DB_MODE_LABEL[k] : `${m.label} · ${m.rounds}×`}</button>`).join('')}</div>
        ${phase.finisher ? `<label class="switch"><span>Finisher 3 menit<br><small>tanpa lompat, aman buat malam</small></span><input type="checkbox" data-act="fin" ${fin ? 'checked' : ''}></label>` : ''}` : ''}
      <button class="btn primary block" data-act="start">Mulai ${ui.kind === 'kilat' ? 'Sesi Kilat' : 'Sesi Penuh'}<span class="sub">±${ui.kind === 'kilat' ? minKilat : minFull} mnt</span></button>
    </section>
    <section class="card tight">
      <div class="row between"><h3>Catat kardio</h3><small>nggak nambah poin</small></div>
      <div class="grid3">
        <button class="btn small" data-act="cardio" data-v="Lari">Lari</button>
        <button class="btn small" data-act="cardio" data-v="Tenis">Tenis</button>
        <button class="btn small" data-act="cardio" data-v="Jalan">Jalan</button>
      </div>
    </section>
    ${recent.length ? `<section class="card tight"><h3>Terakhir</h3><div class="list">${recent.map((s) => `
      <div class="row between"><span>${tgl(s.date)} · ${KIND[s.kind]}${s.variant ? ' ' + s.variant : ''}${s.program === 'db' ? ' DB' : ''}${s.label ? ' · ' + esc(s.label) : ''}</span>
      <small class="num">${s.durationSec ? Math.round(s.durationSec / 60) + ' mnt' : ''}${s.minutes ? s.minutes + ' mnt' : ''}${POINTS[s.kind] ? ' · ' + POINTS[s.kind] + ' poin' : ''}</small></div>`).join('')}</div></section>` : ''}`;

  view().onclick = (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act;
    if (a === 'kind') { ui.kind = t.dataset.v; renderToday(); }
    if (a === 'mode') { ui.mode = t.dataset.v; renderToday(); }
    if (a === 'start') startSession({ program, kind: ui.kind, variant, mode, finisher: fin });
    if (a === 'resume') resumeDraft();
    if (a === 'bumpAll') {
      update((x) => { const r = bumpAll(x.levels, x.settings.dbKg, dbOpts(x)); x.levels = r.levels; x.settings.dbKg = r.kg; });
      toast(`Beban naik ke 2×${fmt(load().settings.dbKg)} kg. Pasang platnya ya.`); renderToday();
    }
    if (a === 'dropDraft' && confirm('Buang sesi yang belum selesai?')) { discardDraft(); renderToday(); }
    if (a === 'cardio') {
      const m = prompt(`${t.dataset.v} berapa menit?`, '30');
      if (m === null) return;
      update((x) => x.sessions.push({ id: Date.now().toString(36), date: ymd(new Date()), kind: 'cardio', label: t.dataset.v, minutes: Math.max(0, parseInt(m, 10) || 0), exercises: [] }));
      toast(`${t.dataset.v} dicatat.`); renderToday();
    }
  };
  view().onchange = (e) => { if (e.target.dataset.act === 'fin') { ui.finisher = e.target.checked; renderToday(); } };
}

// ================= ROADMAP =================
export function renderRoadmap() {
  const d = load();
  const week = d.startDate ? weekIndex(d.startDate) : 0;
  const db = d.settings.program === 'db';
  const o = dbOpts(d);
  const kgS = String(o.kgStep).replace('.', ',');
  const progRules = db && o.oneKg ? `
        1) Semua gerakan pakai <b>satu beban</b> (Setelan), plat nggak diganti selama latihan.<br>
        2) Target rep tercapai → sesi depan +1–2 rep.<br>
        3) Semua set tembus batas atas tanpa Mentok → naik level variasi (contoh: squat → tempo squat → Bulgarian), rep balik ke batas bawah.<br>
        4) Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun 1 level.<br>
        5) Kalau ≥4 gerakan udah di level tertinggi → app nyaranin naik beban semua +${kgS} kg, tiap gerakan turun 1 level.<br>
        6) Minggu 1: set pertama tiap gerakan = tes level di beban itu.` : db ? `
        1) Target rep tercapai → sesi depan +1 rep (semua Gampang +2).<br>
        2) Semua set tembus batas atas (15) tanpa Mentok → <b>naik beban +${kgS} kg</b>, rep balik ke 10–12.<br>
        3) Semua set Gampang di tengah rentang → langsung lompat ke batas atas.<br>
        4) Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun ${kgS} kg.<br>
        5) Udah ${String(o.maxKg).replace('.', ',')} kg (max) → rep terus naik, turunin pelan 3 detik. Nanti bisa pindah ke mode barbel.<br>
        6) Minggu 1: set pertama tiap gerakan = tes beban, app geser beban sampai pas. Push-up & plank tetap pakai level.` : `
        1) Target tercapai → sesi depan +1–2 rep (hold +5 detik).<br>
        2) Semua set tembus batas atas tanpa Mentok → naik level, rep balik ke batas bawah.<br>
        3) Semua set Gampang di tengah rentang → langsung lompat ke batas atas.<br>
        4) Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun 1 level.<br>
        5) Minggu 1: set pertama tiap gerakan = tes level, app geser level sampai pas.`;
  const sesiCard = db ? `<section class="card tight"><h3>Sesi Dumbbell (berpasangan)</h3>
      ${DB_TEMPLATES.full.map((g, i) => `<small><b>${g.length > 1 ? 'Pasangan ' + (i + 1) : 'Penutup'}:</b> ${g.map((p) => PATTERNS[p].name).join(' + ')}</small>`).join('')}
      <small>Kerjain gerakan pertama, pindah 15 detik, gerakan kedua, istirahat, ulang sampai set habis. ${o.oneKg ? 'Satu beban buat semua, plat nggak diganti.' : 'Plat cukup diganti di Pasangan 3 (setelan ringan).'}</small>
      <small><b>Kilat:</b> ${DB_TEMPLATES.kilat[0].map((p) => PATTERNS[p].name).join(' · ')}, 2 set.</small></section>`
    : `<section class="card tight"><h3>Sesi A & B (gantian otomatis)</h3>
      <small><b>A:</b> ${TEMPLATES.full.A.map((p) => PATTERNS[p].name).join(' · ')}</small>
      <small><b>B:</b> ${TEMPLATES.full.B.map((p) => PATTERNS[p].name).join(' · ')}</small>
      <small><b>Kilat:</b> 2 ronde, 3 gerakan (Dorong · Squat/Satu kaki · Core).</small></section>`;
  view().innerHTML = `
    <div class="head"><div><p>12 minggu, 4 fase · ${esc(PROGRAMS[d.settings.program].name)}</p><h1>Roadmap</h1></div></div>
    <section class="card"><div>${ROADMAP.map((ph) => {
      const now = week >= ph.from && week <= ph.to, done = week > ph.to;
      const wk = ph.from === ph.to ? `M${ph.from}` : `M${ph.from}–${ph.to}`;
      return `<div class="phase ${now ? 'now' : ''} ${done ? 'done' : ''}"><div class="wk">${wk}</div><div class="stack" style="gap:4px">
        <div class="row between"><h3>${ph.name}</h3><small>${db ? DB_MODE_LABEL[ph.mode] : MODES[ph.mode].label} · istirahat ${db ? ph.rest + 15 : ph.rest}s</small></div>
        <small>${esc((db && ph.focusDb) || ph.focus)}</small>
        <small>Target: ${ph.target} poin/minggu${ph.finisher ? ' · finisher' : ''}${ph.checkin ? ' · <b>ukur & tes</b>' : ''}</small></div></div>`;
    }).join('')}</div></section>
    <details class="acc" open><summary><h3>Aturan main</h3></summary><div class="body">
      <div class="stack"><b>Poin, bukan jadwal tetap</b><small>Target 3 poin/minggu (Senin–Minggu). Sesi Penuh ${db ? '±30' : '20–25'} menit = 1 poin. Sesi Kilat 8–10 menit = ½ poin. Usahakan nggak Sesi Penuh dua hari berturut-turut. Minggu padat? 2 Sesi Penuh tetap cukup asal konsisten.</small></div>
      <div class="stack"><b>Kapan latihan</b><small>Pagi: bangun, minum, sesi, mandi. Malam: kalau masih ada tenaga, sebelum mandi atau makan. Pulang larut: skip, ganti Kilat besok pagi. Weekend enak buat 1–2 Sesi Penuh. Tenis dan lari dicatat sebagai kardio.</small></div>
      <div class="stack"><b>Seberapa berat tiap set</b><small>Berhenti waktu masih sisa ±2 rep dengan form rapi. Lalu tap rasanya: Gampang (sisa ≥4), Pas (sisa 1–3), Mentok (habis atau form rusak).</small></div>
      <div class="stack"><b>Progressive overload (otomatis)</b><small>${progRules}</small></div>
      <div class="stack"><b>Mode volume</b><small>${db
        ? 'Ringan = −1 set tiap gerakan (kalibrasi, deload, hari capek) · Normal = 3 set (lengan 2) · Plus = +1 set (muncul saran kalau seminggu nggak ada yang Mentok).'
        : 'Ringan 2 ronde (kalibrasi, deload, hari capek) · Normal 3 ronde · Plus 4 ronde (muncul saran kalau seminggu nggak ada yang Mentok).'}</small></div>
      <div class="stack"><b>Lemak perut & dagu</b><small>Paling ditentukan makan dan langkah harian 7–10 ribu. Latihan ini tugasnya bangun dan jaga otot biar yang turun lemak, bukan otot.</small></div>
    </div></details>
    ${sesiCard}`;
  view().onclick = null; view().onchange = null;
}

// ================= PROGRES =================
function barChart(items, target) {
  const w = 320, h = 120, pad = 18, max = Math.max(target + 0.5, ...items.map((i) => i.v), 1);
  const bw = (w - pad) / items.length;
  const y = (v) => h - 16 - (v / max) * (h - 26);
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">
    <line class="tline" x1="${pad}" x2="${w}" y1="${y(target)}" y2="${y(target)}"/>
    <text x="0" y="${y(target) + 3}">${target}</text>
    ${items.map((it, i) => `<rect class="bar ${it.v >= target ? '' : 'dim'}" x="${pad + i * bw + 3}" y="${y(it.v)}" width="${bw - 6}" height="${h - 16 - y(it.v)}" rx="3"/>
      <text x="${pad + i * bw + bw / 2}" y="${h - 3}" text-anchor="middle">${it.l}</text>`).join('')}</svg>`;
}
function lineChart(pts, fmt = (v) => v) {
  if (pts.length < 2) return '<small>Butuh minimal 2 data buat grafik.</small>';
  const w = 320, h = 110, pad = 28;
  const vs = pts.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs), span = mx - mn || 1;
  const x = (i) => pad + (i / (pts.length - 1)) * (w - pad - 8);
  const y = (v) => 10 + (1 - (v - mn) / span) * (h - 30);
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">
    <line class="grid" x1="${pad}" x2="${w}" y1="${y(mx)}" y2="${y(mx)}"/><line class="grid" x1="${pad}" x2="${w}" y1="${y(mn)}" y2="${y(mn)}"/>
    <text x="0" y="${y(mx) + 3}">${fmt(mx)}</text><text x="0" y="${y(mn) + 3}">${fmt(mn)}</text>
    <polyline class="ln" points="${pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>
    ${pts.map((p, i) => `<circle class="dot" cx="${x(i)}" cy="${y(p.v)}" r="3"/>`).join('')}
    <text x="${pad}" y="${h - 2}">${pts[0].l}</text><text x="${w - 8}" y="${h - 2}" text-anchor="end">${pts[pts.length - 1].l}</text></svg>`;
}

export function renderProgress() {
  const d = load();
  const now = new Date();
  const weeks = [];
  for (let i = 7; i >= 0; i--) {
    const m = mondayOf(now); m.setDate(m.getDate() - i * 7);
    weeks.push({ v: weekPoints(d.sessions, m), l: `${m.getDate()}/${m.getMonth() + 1}` });
  }
  const strength = d.sessions.filter((s) => s.kind !== 'cardio');
  const target = phaseFor(weekIndex(d.startDate)).target;
  const hitWeeks = (() => { let n = 0; for (let i = weeks.length - 2; i >= 0 && weeks[i].v >= 2; i--) n++; return n; })();
  const pushPts = strength.filter((s) => s.exercises.some((e) => e.pattern === 'push')).slice(-12).map((s) => {
    const e = s.exercises.find((x) => x.pattern === 'push');
    return { v: Math.max(...e.sets.map((x) => x.val)), l: tgl(s.date), lvl: e.sets[e.sets.length - 1].level };
  });
  const bb = d.metrics.filter((m) => m.bb).map((m) => ({ v: m.bb, l: tgl(m.date) }));
  const waist = d.metrics.filter((m) => m.waist).map((m) => ({ v: m.waist, l: tgl(m.date) }));

  view().innerHTML = `
    <div class="head"><div><p>Data di HP ini</p><h1>Progres</h1></div></div>
    <div class="grid3">
      <div class="stat"><b>${strength.length}</b><small>sesi latihan</small></div>
      <div class="stat"><b>${hitWeeks}</b><small>minggu beruntun (≥2 poin)</small></div>
      <div class="stat"><b>${weekPoints(d.sessions)}</b><small>poin minggu ini</small></div>
    </div>
    <section class="card"><h3>Poin per minggu</h3>${barChart(weeks, target)}</section>
    <section class="card"><h3>${d.settings.program === 'db' ? 'Beban & level sekarang' : 'Level sekarang'}</h3><div class="list">${orderFor(d.settings.program).map((p) => {
      const lv = d.levels[p], def = levelDef(p, lv.level), kg = kgTxt(p, lv);
      return `<div class="row between"><div class="grow"><b>${esc(PATTERNS[p].name)}</b><br><small>${esc(def.name)}${lv.cal ? ' · belum dites' : ''}</small></div>
        <div style="text-align:right"><span class="tag accent">${kg && !dbOpts(d).oneKg ? kg : `L${lv.level}/${maxLevel(p)}`}</span><br><small class="num">${targetText(def, lv.target)}</small></div></div>`;
    }).join('')}</div></section>
    <section class="card"><h3>Push: rep terbaik per sesi</h3>${lineChart(pushPts)}
      ${pushPts.length ? '<small>Angka turun waktu naik level itu normal: gerakannya lebih berat.</small>' : ''}</section>
    <section class="card"><h3>Ukur & tes</h3>
      <small>Tiap cek-in (minggu 5, 9, 13). BB pagi setelah bangun, lingkar perut setinggi pusar.</small>
      <form id="mform" class="stack">
        <div class="grid2">
          <label class="field">Tanggal<input name="date" type="date" value="${ymd(now)}" required></label>
          <label class="field">BB (kg)<input name="bb" type="number" step="0.1" inputmode="decimal" placeholder="65"></label>
          <label class="field">Lingkar perut (cm)<input name="waist" type="number" step="0.5" inputmode="decimal"></label>
          <label class="field">Push-up max<input name="pushMax" type="number" inputmode="numeric"></label>
          <label class="field">Squat 60 dtk<input name="squat60" type="number" inputmode="numeric"></label>
          <label class="field">Plank max (dtk)<input name="plankMax" type="number" inputmode="numeric"></label>
        </div>
        <button class="btn primary block">Simpan pengukuran</button>
      </form>
      ${bb.length ? `<b>Berat badan</b>${lineChart(bb, (v) => v.toFixed(1))}` : ''}
      ${waist.length ? `<b>Lingkar perut</b>${lineChart(waist)}` : ''}
      ${d.metrics.length ? `<div class="list">${[...d.metrics].reverse().map((m) => `<div class="row between"><small>${tgl(m.date)} · ${[
        m.bb && m.bb + ' kg', m.waist && m.waist + ' cm', m.pushMax && 'push ' + m.pushMax, m.squat60 && 'squat ' + m.squat60, m.plankMax && 'plank ' + m.plankMax + 's',
      ].filter(Boolean).join(' · ')}</small><button class="btn small ghost" data-act="delM" data-id="${m.id}">Hapus</button></div>`).join('')}</div>` : ''}
    </section>
    <section class="card tight"><h3>Riwayat sesi</h3>${d.sessions.length ? `<div class="list">${[...d.sessions].reverse().slice(0, 30).map((s) => `
      <div class="row between"><div class="grow"><span>${tgl(s.date)}${s.time ? ' ' + s.time : ''} · ${KIND[s.kind]}${s.variant ? ' ' + s.variant : ''}${s.label ? ' · ' + esc(s.label) : ''}</span><br>
      <small>${s.kind === 'cardio' ? (s.minutes || 0) + ' menit' : `${Math.round((s.durationSec || 0) / 60)} mnt · ${s.exercises.reduce((a, e) => a + e.sets.length, 0)} set`}</small></div>
      <button class="btn small ghost" data-act="delS" data-id="${s.id}">Hapus</button></div>`).join('')}</div>` : '<small>Belum ada sesi.</small>'}</section>`;

  view().onclick = (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    if (t.dataset.act === 'delS' && confirm('Hapus sesi ini? Level yang udah naik/turun nggak ikut dibatalkan.')) {
      update((x) => (x.sessions = x.sessions.filter((s) => s.id !== t.dataset.id))); renderProgress();
    }
    if (t.dataset.act === 'delM' && confirm('Hapus pengukuran ini?')) {
      update((x) => (x.metrics = x.metrics.filter((m) => m.id !== t.dataset.id))); renderProgress();
    }
  };
  view().onchange = null;
  document.getElementById('mform').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const num = (k) => { const v = parseFloat(f.get(k)); return Number.isFinite(v) ? v : undefined; };
    const m = { id: Date.now().toString(36), date: f.get('date'), bb: num('bb'), waist: num('waist'), pushMax: num('pushMax'), squat60: num('squat60'), plankMax: num('plankMax') };
    if (![m.bb, m.waist, m.pushMax, m.squat60, m.plankMax].some((v) => v !== undefined)) return toast('Isi minimal satu angka.');
    update((x) => { x.metrics.push(m); x.metrics.sort((a, b) => a.date.localeCompare(b.date)); });
    toast('Pengukuran disimpan.'); renderProgress();
  };
}

// ================= GERAKAN =================
export function renderMoves() {
  const d = load();
  const db = d.settings.program === 'db';
  const o = dbOpts(d);
  view().innerHTML = `
    <div class="head"><div><p>${db ? `Program dumbbell · ${o.oneKg ? 'beban 2×' + fmt(d.settings.dbKg) + ' kg' : 'beban per gerakan'}` : '8 pola gerak, semua tanpa alat'}</p><h1>Gerakan</h1></div></div>
    <small>${db && o.oneKg ? 'Beban sama buat semua gerakan, yang naik level variasinya.' : db ? 'Gerakan dumbbell naik lewat beban (atur kg di sini kalau perlu).' : ''} Tiap gerakan punya tangga level. Ketuk buat lihat animasi & cara.</small>
    ${orderFor(d.settings.program).map((p) => {
      const P = PATTERNS[p], lv = d.levels[p], cur = lv.level, kg = o.oneKg ? '' : kgTxt(p, lv);
      return `<details class="acc" data-p="${p}"><summary><div class="grow"><h3>${esc(P.name)}</h3><small>${esc(P.muscles)}</small></div><span class="tag accent">${kg || 'L' + cur}</span></summary>
      <div class="body">${P.note && !db ? `<div class="banner">${esc(P.note)}</div>` : ''}${P.levels.map((L, i) => `
        <div class="lvl ${i + 1 === cur && !kg ? 'current' : ''}"><div class="figbox" data-anim="${L.anim}" data-i="${i}"></div><div>
          <div class="row between"><b>L${i + 1} · ${esc(L.name)}</b></div>
          <small>${L.kind === 'hold' ? 'Tahan' : 'Rep'} ${L.range[0]}–${L.range[1]}${L.kind === 'hold' ? ' dtk' : ''}${L.side ? ' per sisi' : ''}${L.setup ? ' · ' + esc(L.setup) : ''}</small>
          <ul>${L.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          <small>Hindari: ${esc(L.mistake)}</small>
          ${kg && i + 1 === cur ? `<div class="row" style="margin-top:8px"><button class="btn small" data-act="kg" data-p="${p}" data-v="-0.5" ${lv.kg <= o.minKg ? 'disabled' : ''}>−0,5</button>
            <span class="tag accent">${kg}</span>
            <button class="btn small" data-act="kg" data-p="${p}" data-v="0.5" ${lv.kg >= o.maxKg ? 'disabled' : ''}>+0,5</button></div>` : ''}
          <div class="row" style="margin-top:8px"><a class="btn small ghost" href="${ytLink(L)}" target="_blank" rel="noopener">▶ Video</a>
          ${i + 1 === cur ? '<span class="tag accent">Level sekarang</span>' : `<button class="btn small" data-act="use" data-p="${p}" data-l="${i + 1}">Pakai level ini</button>`}</div>
        </div></div>`).join('')}</div></details>`;
    }).join('')}`;
  // Animasi cuma jalan buat pola yang dibuka (hemat baterai).
  view().querySelectorAll('details.acc').forEach((det) => {
    det.addEventListener('toggle', () => {
      det.querySelectorAll('.figbox').forEach((b) => {
        const L = PATTERNS[det.dataset.p].levels[+b.dataset.i];
        if (det.open) mountFigure(b, L.anim, L.tempo); else b.replaceChildren();
      });
    });
  });
  view().onclick = (e) => {
    const t = e.target.closest('[data-act="use"],[data-act="kg"]');
    if (!t) return;
    const p = t.dataset.p;
    if (t.dataset.act === 'kg') {
      update((x) => (x.levels[p] = { ...setKg(x.levels[p], x.levels[p].kg + +t.dataset.v, dbOpts(x)), cal: false }));
    } else {
      const l = +t.dataset.l;
      update((x) => (x.levels[p] = setLevel(x.levels[p], p, l)));
      toast(`${PATTERNS[p].name}: pakai L${l}.`);
    }
    const open = [...view().querySelectorAll('details[open]')].map((x) => x.dataset.p);
    renderMoves();
    open.forEach((q) => { const det = view().querySelector(`details[data-p="${q}"]`); if (det) det.open = true; });
  };
  view().onchange = null;
}

// ================= SETELAN =================
export function renderSettings() {
  const d = load();
  const s = d.settings;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  view().innerHTML = `
    <div class="head"><div><p>Gerak v2.1</p><h1>Setelan</h1></div></div>
    ${standalone ? '' : `<section class="card tight"><h3>Pasang di iPhone</h3>
      <small>Buka di Safari → tombol Share (kotak dengan panah) → <b>Add to Home Screen</b>. Setelah itu app jalan full-screen dan tetap bisa dibuka tanpa internet.</small></section>`}
    <section class="card">
      <label class="field">Program
        <select id="program">${Object.entries(PROGRAMS).map(([k, pr]) => `<option value="${k}" ${s.program === k ? 'selected' : ''}>${esc(pr.name)}</option>`).join('')}</select></label>
      <small>${esc(PROGRAMS[s.program].desc)}. Ganti program nggak ngehapus level/beban yang lain.</small>
      ${s.program === 'db' ? `<label class="field">Beban
        <select id="loadMode"><option value="one" ${s.loadMode !== 'per' ? 'selected' : ''}>Satu setelan buat semua gerakan</option><option value="per" ${s.loadMode === 'per' ? 'selected' : ''}>Beda-beda per gerakan</option></select></label>
      ${s.loadMode !== 'per' ? `<label class="field">Beban per dumbbell (kg)<input id="dbKg" type="number" step="0.5" min="1" inputmode="decimal" value="${s.dbKg}"></label>
      <small>Naik level dulu. Kalau ≥4 gerakan udah mentok di level tertinggi, Hari ini nyaranin naik beban semua.</small>` : ''}
      <div class="grid2">
        <label class="field">Naik beban per langkah
          <select id="kgStep">${[0.5, 1, 1.25, 1.5, 2, 2.5].map((v) => `<option value="${v}" ${s.kgStep === v ? 'selected' : ''}>${String(v).replace('.', ',')} kg</option>`).join('')}</select></label>
        <label class="field">Max per dumbbell (kg)<input id="maxKg" type="number" step="0.5" min="2" inputmode="decimal" value="${s.maxKg}"></label>
      </div><small>Naik beban = plat terkecil yang lo punya, per dumbbell.</small>` : ''}
    </section>
    <section class="card">
      <label class="field">Nama panggilan (opsional)<input id="nama" value="${esc(d.profile.nama)}" maxlength="20" placeholder="Nama panggilan"></label>
      <label class="switch"><span>Aba-aba suara<br><small>"Istirahat, berikutnya push-up…"</small></span><input type="checkbox" id="voice" ${s.voice ? 'checked' : ''}></label>
      <label class="switch"><span>Beep hitung mundur<br><small>Ikut tombol silent iPhone</small></span><input type="checkbox" id="beep" ${s.beep ? 'checked' : ''}></label>
      <label class="switch"><span>Finisher di fase Bangun & Pertajam</span><input type="checkbox" id="finisher" ${s.finisher ? 'checked' : ''}></label>
      <label class="field">${s.program === 'db' ? 'Istirahat antar pasangan' : 'Istirahat antar gerakan'}
        <select id="restSec"><option value="0">Auto (ikut fase)</option>${[30, 45, 60, 75, 90].map((v) => `<option value="${v}" ${s.restSec === v ? 'selected' : ''}>${v} detik</option>`).join('')}</select></label>
      <label class="field">Mode default
        <select id="mode"><option value="auto">Auto (ikut fase)</option>${Object.entries(MODES).map(([k, m]) => `<option value="${k}" ${s.mode === k ? 'selected' : ''}>${m.label} · ${m.rounds} ronde</option>`).join('')}</select></label>
    </section>
    <section class="card">
      <h3>Backup & pindah device</h3>
      <small>Data cuma tersimpan di browser HP ini. Export rutin, lalu Import di device lain kalau mau pindah.${d.lastBackup ? ` Backup terakhir: ${tgl(ymd(new Date(d.lastBackup)))}.` : ''}</small>
      <div class="grid2"><button class="btn" data-act="exFile">Export file</button><button class="btn" data-act="exCode">Copy kode</button></div>
      <label class="btn ghost block">Import file<input type="file" accept=".json,application/json" id="imFile" hidden></label>
      <textarea id="imText" rows="3" placeholder="…atau tempel kode GERAK1:… di sini"></textarea>
      <button class="btn ghost block" data-act="imCode">Import dari kode</button>
    </section>
    <section class="card tight">
      <h3>Program</h3>
      <small>Mulai: ${d.startDate ? tgl(d.startDate) : 'belum'} · ${d.sessions.length} catatan.</small>
      <button class="btn ghost block" data-act="restart">Mulai ulang dari minggu 1 (level tetap)</button>
      <button class="btn danger block" data-act="reset">Hapus semua data</button>
    </section>
    <small style="text-align:center">Data nggak dikirim ke mana pun. Animasi = gambaran gerak, cek video kalau ragu soal form.</small>`;

  const set = (k, v) => { update((x) => (x.settings[k] = v)); toast('Tersimpan.'); };
  view().onchange = (e) => {
    const id = e.target.id;
    if (id === 'nama') { update((x) => (x.profile.nama = e.target.value.trim())); toast('Tersimpan.'); }
    if (['voice', 'beep', 'finisher'].includes(id)) set(id, e.target.checked);
    if (id === 'restSec') set(id, +e.target.value);
    if (id === 'mode') set(id, e.target.value);
    if (id === 'program') { set(id, e.target.value); renderSettings(); }
    if (id === 'kgStep') set(id, +e.target.value);
    if (id === 'loadMode') { set(id, e.target.value); renderSettings(); }
    if (id === 'dbKg') {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v >= 1 && v <= (s.maxKg || 10)) set(id, Math.round(v * 100) / 100); else toast(`Isi 1–${s.maxKg || 10} kg.`);
    }
    if (id === 'maxKg') {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v >= 2) set(id, v); else toast('Isi angka ≥ 2.');
    }
    if (id === 'imFile' && e.target.files[0]) {
      e.target.files[0].text().then((txt) => doImport(txt));
    }
  };
  view().onclick = async (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act;
    if (a === 'exFile') {
      const blob = new Blob([exportJson()], { type: 'application/json' });
      const name = `gerak-backup-${ymd(new Date())}.json`;
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: name }); markBackup(); toast('Backup dibagikan.'); } catch { /* batal */ }
      } else {
        const url = URL.createObjectURL(blob);
        const link = Object.assign(document.createElement('a'), { href: url, download: name });
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        markBackup(); toast('File backup diunduh.');
      }
    }
    if (a === 'exCode') {
      const code = exportCode();
      try { await navigator.clipboard.writeText(code); markBackup(); toast('Kode backup ke-copy. Simpan di Notes/chat.'); }
      catch { document.getElementById('imText').value = code; toast('Copy manual dari kotak teks.'); }
    }
    if (a === 'imCode') doImport(document.getElementById('imText').value);
    if (a === 'restart' && confirm('Mulai ulang roadmap dari minggu 1? Riwayat & level tetap ada.')) {
      update((x) => (x.startDate = null)); toast('Roadmap mulai lagi di sesi berikutnya.'); renderSettings();
    }
    if (a === 'reset' && confirm('Hapus SEMUA data di HP ini? Nggak bisa dibatalkan.') && confirm('Yakin banget? Export dulu kalau ragu.')) {
      reset(); discardDraft(); toast('Data dihapus.'); renderSettings();
    }
  };
  function doImport(txt) {
    try {
      if (!txt.trim()) return toast('Kosong.');
      if (load().sessions.length && !confirm('Import bakal menimpa data di HP ini. Lanjut?')) return;
      const nd = importData(txt);
      toast(`Import berhasil: ${nd.sessions.length} catatan.`); renderSettings();
    } catch (err) { toast(err.message || 'Import gagal.'); }
  }
}

