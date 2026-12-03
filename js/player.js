// Player sesi latihan: pemanasan → set → istirahat → … → ringkasan.
import { PATTERNS, levelDef, maxLevel, targetText, ytLink, isDb, loadText, fmtKg } from './exercises.js';
import { buildSession, phaseFor, weekIndex, ymd, POINTS } from './program.js';
import { afterSession, calibrate, setLevel, setKg, FEELS, stepFor } from './progression.js';
import { load, update, dbOpts, kgFor } from './store.js';

// "2×7,5 kg" kalau pola dumbbell, kosong kalau bodyweight.
const kgOf = (p, lv) => (isDb(p) ? loadText(levelDef(p, lv.level), dbOpts().oneKg ? load().settings.dbKg : lv.kg) : '');
// Mode beban per gerakan (kg tiap gerakan beda, level dikunci).
const perKg = (p) => isDb(p) && !dbOpts().oneKg;
import { mountFigure } from './figure.js';

const DRAFT = 'gerak.draft';
const root = () => document.getElementById('player');
let P = null; // state sesi aktif
let loopId = 0;
let lastTs = 0;

// ---------- audio, suara, wake lock ----------
let ac = null;
function unlockAudio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
    s.buffer = b; s.connect(ac.destination); s.start(0);
  } catch { /* tanpa audio */ }
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  }
}
function beep(freq = 740, dur = 0.12, vol = 0.3) {
  if (!load().settings.beep || !ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur + 0.02);
  } catch { /* abaikan */ }
}
let idVoice = null;
function say(text) {
  if (!load().settings.voice || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'id-ID'; u.rate = 1.05;
  idVoice = idVoice || speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('id'));
  if (idVoice) u.voice = idVoice;
  speechSynthesis.speak(u);
}
let wake = null;
async function requestWake() {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wake = await navigator.wakeLock.request('screen'); }
  catch { wake = null; }
}
document.addEventListener('visibilitychange', () => { if (P && document.visibilityState === 'visible') requestWake(); });

// ---------- countdown ----------
function countdown(secs, onDone, beepAt = [3, 2, 1]) {
  return {
    left: secs, total: secs, paused: false, done: false,
    tick(dt) {
      if (this.paused || this.done) return;
      const prev = Math.ceil(this.left);
      this.left -= dt;
      const now = Math.ceil(this.left);
      if (now !== prev && beepAt.includes(now)) beep(660);
      if (this.left <= 0) { this.left = 0; this.done = true; beep(990, 0.35); onDone(); }
    },
  };
}

function loop(ts) {
  const dt = Math.min(1.5, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  if (P) {
    if (!P.paused && P.step().type !== 'summary') P.elapsed += dt;
    if (P.cd) { P.cd.tick(dt); paintClock(); }
    const t = root().querySelector('.p-time');
    if (t) t.textContent = mmss(P.elapsed);
    loopId = requestAnimationFrame(loop);
  }
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- draft (biar sesi nggak hilang kalau app ketutup) ----------
function saveDraft() {
  if (!P) return;
  const { plan, i, lv, rec, startedAt, elapsed, lastMsg, held } = P;
  localStorage.setItem(DRAFT, JSON.stringify({ plan, i, lv, rec, startedAt, elapsed, lastMsg, held }));
}
export function getDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT));
    if (d && Date.now() - d.startedAt < 12 * 3600 * 1000) return d;
  } catch { /* rusak */ }
  localStorage.removeItem(DRAFT);
  return null;
}
export function discardDraft() { localStorage.removeItem(DRAFT); }

// ---------- buka / tutup ----------
export function startSession({ program, kind, variant, mode, finisher }) {
  const d = load();
  const phase = phaseFor(weekIndex(d.startDate));
  const plan = buildSession({ program, kind, variant, mode, phase, restSec: d.settings.restSec, finisher });
  begin({ plan, i: 0, lv: structuredClone(d.levels), rec: {}, startedAt: Date.now(), elapsed: 0, lastMsg: null });
}
export function resumeDraft() {
  const dr = getDraft();
  if (dr) begin(dr);
}
function begin(state) {
  P = { ...state, cd: null, paused: false, hold: null, sheet: false, step() { return this.plan.steps[this.i]; } };
  unlockAudio();
  requestWake();
  document.body.classList.add('playing');
  root().hidden = false;
  render();
  cancelAnimationFrame(loopId);
  lastTs = performance.now();
  loopId = requestAnimationFrame(loop);
}
function close() {
  P = null;
  cancelAnimationFrame(loopId);
  try { wake?.release(); } catch { /* */ }
  wake = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  root().hidden = true;
  root().replaceChildren();
  document.body.classList.remove('playing');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

function next() {
  P.cd = null; P.hold = null; P.paused = false;
  P.i = Math.min(P.i + 1, P.plan.steps.length - 1);
  saveDraft();
  render();
}

// ---------- render ----------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function shell(body, foot = '') {
  const total = P.plan.steps.length - 1;
  root().innerHTML = `
    <div class="p-top">
      <button class="x" data-act="exit" aria-label="Keluar">✕</button>
      <div class="p-bar"><i style="width:${(P.i / total) * 100}%"></i></div>
      <span class="p-time">${mmss(P.elapsed)}</span>
    </div>
    <div class="p-body">${body}</div>
    ${foot ? `<div class="p-foot">${foot}</div>` : ''}
    ${P.sheet ? exitSheet() : ''}`;
}

function render() {
  const st = P.step();
  if (st.type === 'warmup') renderTimed(st);
  else if (st.type === 'rest') renderRest(st);
  else if (st.type === 'set') renderSet(st);
  else renderSummary();
}

function figInto(sel, anim, tempo, opts) {
  const box = root().querySelector(sel);
  if (box) mountFigure(box, anim, tempo, opts);
}

function paintClock() {
  const c = root().querySelector('.clock .v');
  if (c && P.cd) c.textContent = Math.ceil(P.cd.left);
}

// Pemanasan / finisher: countdown otomatis
function renderTimed(st) {
  const warm = P.plan.steps.filter((s) => s.type === 'warmup' && !!s.finisher === !!st.finisher);
  const n = warm.indexOf(st) + 1;
  shell(`
    <div class="p-label">${st.finisher ? 'Finisher' : 'Pemanasan'} ${n}/${warm.length}</div>
    <div class="p-name">${esc(st.name)}</div>
    <div class="p-fig" id="pfig"></div>
    <p class="muted">${esc(st.cue)}</p>
    <div class="clock go"><span class="v">${Math.ceil(P.cd?.left ?? st.secs)}</span><small>detik</small></div>`,
    `<div class="row"><button class="btn grow" data-act="pause">${P.paused ? 'Lanjut' : 'Jeda'}</button>
      <button class="btn grow" data-act="next">Lewati</button></div>`);
  figInto('#pfig', st.anim);
  if (!P.cd) {
    P.cd = countdown(st.secs, next);
    say(`${st.name}. ${st.secs} detik.`);
  }
  P.cd.paused = P.paused;
}

function upcoming() {
  for (let j = P.i + 1; j < P.plan.steps.length; j++) {
    const s = P.plan.steps[j];
    if (s.type === 'set' || s.type === 'warmup') return s;
    if (s.type === 'summary') return null;
  }
  return null;
}

// Set dumbbell terakhir sebelum langkah ke-j (buat deteksi perlu ganti plat).
function prevDbSet(j) {
  for (let k = j - 1; k >= 0; k--) {
    const s = P.plan.steps[k];
    if (s.type === 'set' && isDb(s.pattern)) return s;
  }
  return null;
}

function renderRest(st) {
  const nx = upcoming();
  let nextHtml = '', spoken = 'Istirahat.', plate = '';
  if (nx?.type === 'set') {
    const lv = P.lv[nx.pattern], def = levelDef(nx.pattern, lv.level);
    const kg = kgOf(nx.pattern, lv);
    const label = nx.group ? (nx.idx === 1 ? ` · Pasangan ${nx.group}/${nx.groups}, set ${nx.round}` : '') : (nx.idx === 1 ? ` · Ronde ${nx.round}` : '');
    nextHtml = `<div class="next"><div class="figbox" id="nfig"></div><div>
      <div class="eyebrow">Berikutnya${label}</div>
      <h3>${esc(def.name)}</h3><small>${kg ? `<b>${kg}</b> · ` : ''}${targetText(def, lv.target)}${def.setup ? ' · ' + esc(def.setup) : ''}</small></div></div>`;
    spoken = `${st.swap ? 'Pindah.' : 'Istirahat.'} Berikutnya, ${def.name}${kg ? ', ' + fmtKg(lv.kg).replace(',', ' koma ') + ' kilo' : ''}, ${lv.target} ${def.kind === 'hold' ? 'detik' : 'kali'}${def.side ? ' per sisi' : ''}.`;
    if (kg && perKg(nx.pattern)) {
      // Bandingkan sama beban yang beneran lagi dipegang (set terakhir yang dicatat).
      const prev = prevDbSet(P.plan.steps.indexOf(nx));
      const prevKg = P.held || (prev ? kgOf(prev.pattern, P.lv[prev.pattern]) : '');
      if (prevKg !== kg) plate = `<div class="banner accent"><div><b>Setel dumbbell: ${kg}</b>${prevKg ? `Sekarang ${prevKg}.` : 'Pasang platnya sekarang.'}</div></div>`;
    }
  } else if (nx) {
    nextHtml = `<div class="next"><div class="figbox" id="nfig"></div><div><div class="eyebrow">Berikutnya</div><h3>${esc(nx.name)}</h3><small>${nx.secs} detik</small></div></div>`;
    spoken = `Istirahat. Berikutnya, ${nx.name}.`;
  }
  const msg = P.lastMsg ? `<div class="msg ${P.lastMsg.down ? 'down' : ''}">${esc(P.lastMsg.text)}</div>` : '';
  const title = st.label || (st.swap ? 'Pindah ke pasangannya' : st.groupBreak ? 'Istirahat · pasangan berikutnya' : st.roundBreak ? 'Istirahat antar ronde' : 'Istirahat');
  shell(`
    <div class="p-label">${esc(title)}</div>
    <div class="clock"><span class="v">${Math.ceil(P.cd?.left ?? st.secs)}</span><small>detik</small></div>
    ${msg}
    ${plate}
    ${nextHtml}`,
    `<div class="row"><button class="btn grow" data-act="add15">+15 dtk</button>
      <button class="btn primary grow" data-act="next">Lewati</button></div>`);
  if (nx?.type === 'set') {
    const def = levelDef(nx.pattern, P.lv[nx.pattern].level);
    figInto('#nfig', def.anim, def.tempo);
  } else if (nx) figInto('#nfig', nx.anim);
  if (!P.cd) { P.cd = countdown(st.secs, next); say(spoken); }
}

function renderSet(st) {
  const p = st.pattern, lv = P.lv[p], def = levelDef(p, lv.level);
  const isHold = def.kind === 'hold';
  P.hold = P.hold || { phase: 'ready', side: 0, vals: [], val: lv.target };
  if (P.count === undefined || P.countFor !== P.i) { P.count = lv.target; P.countFor = P.i; }
  const h = P.hold;
  const testing = lv.cal ? '<span class="tag warn">Set tes level</span>' : '';
  const sideLbl = def.side ? (h.side === 0 ? 'Sisi kiri' : 'Sisi kanan') : '';

  let action = '';
  if (isHold && h.phase !== 'log') {
    if (h.phase === 'ready') {
      action = `<div class="clock"><span class="v">${lv.target}</span><small>detik${def.side ? ' · mulai ' + sideLbl.toLowerCase() : ''}</small></div>
        <button class="btn primary block" data-act="holdStart">Mulai tahan${def.side ? ' (' + sideLbl.toLowerCase() + ')' : ''}</button>`;
    } else if (h.phase === 'run') {
      action = `<div class="clock go"><span class="v">${Math.ceil(P.cd?.left ?? lv.target)}</span><small>${sideLbl || 'tahan'}</small></div>
        <button class="btn block" data-act="holdStop">Stop lebih awal</button>`;
    } else if (h.phase === 'switch') {
      action = `<div class="clock"><span class="v">${Math.ceil(P.cd?.left ?? 5)}</span><small>ganti ke sisi kanan</small></div>`;
    }
  } else {
    const u = isHold ? 'detik' : `rep${def.side ? ' per sisi' : ''}`;
    action = `<div class="counter"><button data-act="dec" aria-label="Kurangi">−</button>
      <output class="num" aria-live="polite">${P.count}</output>
      <button data-act="inc" aria-label="Tambah">+</button></div>
      <small style="text-align:center">${isHold ? 'detik yang lo tahan' : u + ' yang lo dapet'} · target ${lv.target}</small>
      <div class="eyebrow" style="text-align:center">Tap rasanya buat simpan set</div>
      <div class="feels">${Object.entries(FEELS).map(([k, f]) =>
        `<button class="f-${k}" data-act="feel" data-feel="${k}">${f.label}<small>${f.hint}</small></button>`).join('')}</div>`;
  }

  const db = isDb(p);
  const where = st.group
    ? `Pasangan ${st.group}/${st.groups} · Set ${st.round}/${st.rounds}`
    : `Ronde ${st.round}/${st.rounds} · Gerakan ${st.idx}/${st.count}`;
  const o = dbOpts();
  const ctl = perKg(p)
    ? `<button class="btn small" data-act="kgDown" ${lv.kg <= o.minKg ? 'disabled' : ''}>− 0,5 kg</button>
      <button class="btn small" data-act="kgUp" ${lv.kg >= o.maxKg ? 'disabled' : ''}>+ 0,5 kg</button>`
    : `<button class="btn small" data-act="lvlDown" ${lv.level <= 1 ? 'disabled' : ''}>− Ringan</button>
      <button class="btn small" data-act="lvlUp" ${lv.level >= maxLevel(p) ? 'disabled' : ''}>Berat +</button>`;
  const meta = db
    ? `${esc(PATTERNS[p].muscles)}<br><span class="tag accent">${kgOf(p, lv)}</span>${o.oneKg ? ` L${lv.level}/${maxLevel(p)} ·` : ''} target <b>${targetText(def, lv.target)}</b>`
    : `${esc(PATTERNS[p].name)} · L${lv.level}/${maxLevel(p)} · target <b>${targetText(def, lv.target)}</b>`;
  const calMsg = perKg(p)
    ? 'Set tes: kerjain sampai sisa ±2 rep dengan form rapi, isi rep aslinya. Beban disesuaikan otomatis.'
    : `Set tes: ${isHold ? 'tahan sampai hampir nggak kuat (form tetap rapi)' : 'kerjain sampai sisa ±2 rep dengan form rapi'}, isi angka aslinya. Level disesuaikan otomatis.`;

  shell(`
    <div class="row between"><div class="p-label">${where}</div>${testing}</div>
    <div class="row between" style="align-items:flex-start">
      <div class="grow"><div class="p-name">${esc(def.name)}</div>
      <small>${meta}${def.setup ? '<br>' + esc(def.setup) : ''}</small></div>
      <a class="btn small ghost" href="${ytLink(def)}" target="_blank" rel="noopener">▶ Video</a>
    </div>
    <div class="p-fig small" id="pfig"></div>
    ${lv.cal ? `<div class="msg">${calMsg}</div>` : ''}
    <details class="acc" style="background:var(--card)"><summary><b>Cara & form</b></summary><div class="body">
      <ul class="p-cues">${def.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <small>Hindari: ${esc(def.mistake)}</small></div></details>
    <div class="lvl-ctl">
      ${ctl}
      <button class="btn small ghost" data-act="skipSet">Lewati set</button>
    </div>`, action);
  figInto('#pfig', def.anim, def.tempo);
  if (isHold && h.phase === 'run' && P.cd) P.cd.paused = false;
}

function logSet(val, feel) {
  const st = P.step(), p = st.pattern, lv = P.lv[p];
  const set = { val, feel, level: lv.level, round: st.round };
  if (isDb(p)) { set.kg = kgFor(p); P.held = kgOf(p, lv); }
  (P.rec[p] ??= { pattern: p, sets: [] }).sets.push(set);
  P.lastMsg = null;
  const cal = calibrate(lv, p, val, dbOpts());
  if (cal) {
    P.lv[p] = cal.state;
    P.lastMsg = { text: cal.msg, down: cal.change === 'down' };
  } else if (feel === 'mentok' && val < lv.target) {
    P.lastMsg = { text: perKg(p) ? 'Santai, set berikutnya target sama. Kalau masih mentok, kurangi 0,5 kg.' : 'Santai, ronde berikutnya target sama. Kalau masih mentok, pakai "Lebih ringan".', down: true };
  } else if (feel === 'gampang' && val >= lv.target) {
    P.lastMsg = { text: `Mantap. Ronde berikutnya boleh coba ${val + stepFor(levelDef(p, lv.level))}.` };
  }
  beep(880, 0.1);
  next();
}

// Ringkasan + hasil progresi
function results() {
  return P.plan.patterns.filter((p, i, a) => a.indexOf(p) === i).map((p) => {
    const sets = P.rec[p]?.sets || [];
    const r = afterSession(P.lv[p], p, sets, dbOpts());
    return { p, sets, ...r };
  });
}

function renderSummary() {
  const res = results();
  const nSets = res.reduce((a, r) => a + r.sets.length, 0);
  const reps = res.reduce((a, r) => a + r.sets.reduce((b, s) => b + (levelDef(r.p, s.level).kind === 'reps' ? s.val * (levelDef(r.p, s.level).side ? 2 : 1) : 0), 0), 0);
  const pts = nSets ? POINTS[P.plan.kind] : 0;
  shell(`
    <div class="p-label">${P.plan.kind === 'kilat' ? 'Sesi Kilat' : 'Sesi Penuh'} ${P.plan.program === 'db' ? 'Dumbbell' : P.plan.variant}</div>
    <div class="p-name">${nSets ? 'Sesi selesai. Mantap!' : 'Belum ada set tercatat'}</div>
    <div class="grid3">
      <div class="stat"><b>${mmss(P.elapsed)}</b><small>durasi</small></div>
      <div class="stat"><b>${nSets}</b><small>set</small></div>
      <div class="stat"><b>${pts}</b><small>poin</small></div>
    </div>
    ${reps ? `<small>Total ${reps} repetisi.</small>` : ''}
    <div class="card tight">
      ${res.map((r) => {
        const def = levelDef(r.p, r.state.level);
        const vals = r.sets.map((s) => s.val).join(' · ') || '–';
        const kgs = [...new Set(r.sets.filter((s) => s.kg !== undefined).map((s) => s.kg))].map((k) => loadText(def, k)).join(' → ');
        const cls = r.change === 'down' ? 'down' : '';
        const nextTxt = perKg(r.p) ? `${kgOf(r.p, r.state)}, ${targetText(def, r.state.target)}` : `${esc(def.name)}, ${targetText(def, r.state.target)}`;
        return `<div class="sum-row"><b>${esc(PATTERNS[r.p].name)}</b><span class="num muted">${kgs ? kgs + ' · ' : ''}${vals}</span>
          ${r.msg ? `<span class="chg ${cls}">${esc(r.msg)}</span>` : `<span class="chg muted">Sesi depan: ${nextTxt}</span>`}</div>`;
      }).join('')}
    </div>
`, `${nSets ? '<button class="btn primary block" data-act="save">Simpan sesi</button>' : ''}
      <button class="btn ghost block" data-act="discard">${nSets ? 'Buang sesi ini' : 'Tutup'}</button>`);
  if (!P.saidDone) { P.saidDone = true; if (nSets) say('Sesi selesai. Mantap.'); }
}

function commit() {
  const res = results();
  const now = new Date(P.startedAt);
  update((d) => {
    for (const p of Object.keys(P.lv)) d.levels[p] = P.lv[p];
    for (const r of res) d.levels[r.p] = r.state;
    d.sessions.push({
      id: P.startedAt.toString(36),
      date: ymd(now),
      time: now.toTimeString().slice(0, 5),
      kind: P.plan.kind, program: P.plan.program || 'bw', variant: P.plan.variant, mode: P.plan.mode,
      durationSec: Math.round(P.elapsed),
      exercises: res.filter((r) => r.sets.length).map((r) => ({ pattern: r.p, sets: r.sets })),
    });
    if (!d.startDate) d.startDate = ymd(now);
  });
  discardDraft();
  close();
  window.dispatchEvent(new CustomEvent('gerak:toast', { detail: 'Sesi tersimpan. Level & target udah diperbarui.' }));
}

function exitSheet() {
  return `<div style="position:fixed;inset:0;background:#0009;display:flex;align-items:flex-end;z-index:11" data-act="sheetBg">
    <div class="card" style="width:100%;max-width:560px;margin:0 auto;border-radius:20px 20px 0 0;padding-bottom:calc(20px + var(--safe-b))">
      <h2>Keluar dari sesi?</h2>
      <button class="btn primary block" data-act="toSummary">Selesai & simpan yang udah dikerjain</button>
      <button class="btn danger block" data-act="discard">Buang sesi</button>
      <button class="btn ghost block" data-act="sheetClose">Lanjut latihan</button>
    </div></div>`;
}

// ---------- event ----------
function onClick(e) {
  const t = e.target.closest('[data-act]');
  if (!t || !P) return;
  const act = t.dataset.act;
  const st = P.step();
  if (act === 'sheetBg' && e.target !== t) return;
  switch (act) {
    case 'exit': P.sheet = true; if (P.cd) P.cd.paused = true; render(); break;
    case 'sheetBg':
    case 'sheetClose': P.sheet = false; if (P.cd) P.cd.paused = P.paused; render(); break;
    case 'toSummary': P.sheet = false; P.cd = null; P.i = P.plan.steps.length - 1; saveDraft(); render(); break;
    case 'discard':
      if (Object.keys(P.rec).length && !confirm('Yakin buang? Set yang udah dikerjain nggak disimpan.')) break;
      discardDraft(); close(); break;
    case 'next': next(); break;
    case 'pause': P.paused = !P.paused; if (P.cd) P.cd.paused = P.paused; render(); break;
    case 'add15': if (P.cd) { P.cd.left += 15; P.cd.total += 15; paintClock(); } break;
    case 'inc': case 'dec': {
      const def = levelDef(st.pattern, P.lv[st.pattern].level);
      const stp = def.kind === 'hold' ? 5 : 1;
      P.count = Math.max(0, P.count + (act === 'inc' ? stp : -stp));
      root().querySelector('.counter output').textContent = P.count;
      break;
    }
    case 'feel': logSet(P.count, t.dataset.feel); break;
    case 'skipSet': next(); break;
    case 'kgDown': case 'kgUp': {
      const p = st.pattern, cur = P.lv[p];
      P.lv[p] = setKg(cur, cur.kg + (act === 'kgUp' ? 0.5 : -0.5), dbOpts());
      saveDraft(); render(); break;
    }
    case 'lvlDown': case 'lvlUp': {
      const p = st.pattern, cur = P.lv[p];
      P.lv[p] = { ...setLevel(cur, p, cur.level + (act === 'lvlUp' ? 1 : -1)), cal: cur.cal };
      P.count = P.lv[p].target; P.hold = null; P.cd = null;
      saveDraft(); render(); break;
    }
    case 'holdStart': {
      const lv = P.lv[st.pattern], def = levelDef(st.pattern, lv.level);
      P.hold.phase = 'run';
      P.holdT0 = lv.target;
      P.cd = countdown(lv.target, () => holdDone(lv.target, def));
      say(def.side ? (P.hold.side === 0 ? 'Sisi kiri. Mulai.' : 'Sisi kanan. Mulai.') : 'Mulai.');
      render(); break;
    }
    case 'holdStop': {
      const lv = P.lv[st.pattern], def = levelDef(st.pattern, lv.level);
      const got = Math.round(P.cd.total - P.cd.left);
      P.cd.done = true;
      holdDone(got, def);
      break;
    }
    case 'save': commit(); break;
  }
}

function holdDone(secs, def) {
  const h = P.hold;
  h.vals.push(secs);
  if (def.side && h.side === 0) {
    h.side = 1; h.phase = 'switch';
    say('Ganti sisi.');
    P.cd = countdown(5, () => {
      h.phase = 'run';
      const lv = P.lv[P.step().pattern];
      P.cd = countdown(lv.target, () => holdDone(lv.target, def));
      say('Sisi kanan. Mulai.');
      render();
    }, []);
    render();
    return;
  }
  P.cd = null;
  h.phase = 'log';
  P.count = Math.min(...h.vals);
  P.countFor = P.i;
  render();
}

root()?.addEventListener('click', onClick);
export function isPlaying() { return !!P; }
