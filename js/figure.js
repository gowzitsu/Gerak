// Stick figure SVG: pose = posisi pinggul + sudut badan/kepala + target tangan/kaki (IK 2 tulang)
// atau sudut segmen. Sudut dalam derajat: 0 = kanan, 90 = bawah, -90 = atas (koordinat SVG).
import { DEFAULT_TEMPO } from './exercises.js';

const L = { torso: 30, neck: 13, head: 7, uarm: 17, farm: 17, thigh: 25, shin: 25 };
const GROUND = 118;

// ---------- definisi animasi ----------
// poses: [awal, puncak] → pakai tempo [jalan, tahan puncak, balik, tahan awal]
// seq: [{...perubahan pose, d: detik transisi, h: detik tahan}] (tiap frame menimpa frame sebelumnya)
const STAND = { hip: [100, 68], T: -90, U: 95, F: 90, foot: [103, 118], foot2: [99, 118] };
const PUSH_TOP = { hip: [80, 95.6], T: -23, N: -28, hand: [108, 118], foot: [34, 115] };
const PRONE_TOP = { view: 'top', sym: true, hip: [100, 74], T: -90, U: 100, F: 96, H: 98, S: 92 };
const MARCH_BASE = { hip: [100, 68], T: -90, U: 90, F: 90, U2: 90, F2: 90, foot: [100, 118], foot2: [100, 118] };
const SIDE_PLANK = { view: 'front', hip: [85, 106.6], T: -10.8, U: 90, F: 0, U2: -90, F2: -90, foot: [36, 116] };

export const ANIMS = {
  // --- dorong ---
  wallPush: { props: [{ wall: 140 }], poses: [
    { hip: [102, 69], T: -78.5, N: -80, hand: [140, 44], foot: [92, 118] },
    { hip: [113, 72.8], T: -64.8, N: -66, hand: [140, 44], foot: [92, 118] }] },
  inclinePush: { props: [{ box: [104, 94, 56, 24] }], poses: [
    { hip: [76.3, 80.6], T: -43.4, N: -48, hand: [110, 94], foot: [40, 115] },
    { hip: [85.6, 94.4], T: -24.4, N: -30, hand: [110, 94], foot: [40, 115] }] },
  kneePush: { poses: [
    { hip: [80.3, 101.5], T: -35.6, N: -40, hand: [107, 118], H: 144.4, S: 205 },
    { hip: [84.3, 110.1], T: -13.7, N: -18, hand: [107, 118], H: 166.3, S: 205 }] },
  pushup: { poses: [PUSH_TOP, { hip: [83.4, 107.5], T: -8.6, N: -14, hand: [108, 118], foot: [34, 115] }] },
  declinePush: { props: [{ box: [6, 90, 46, 28] }], poses: [
    { hip: [93.9, 85.5], T: -2.9, N: -10, hand: [124, 118], foot: [44, 88] },
    { hip: [93.5, 95], T: 8, N: -10, hand: [124, 118], foot: [44, 88] }] },
  // --- dorong atas ---
  inclinePike: { props: [{ box: [128, 104, 44, 14] }], poses: [
    { hip: [96, 70], T: 10, N: 40, hand: [142, 104], foot: [86, 117] },
    { hip: [100, 72], T: 30, N: 60, hand: [142, 104], foot: [86, 117] }] },
  pike: { poses: [
    { hip: [98, 72], T: 45, N: 65, hand: [143, 118], foot: [82, 117] },
    { hip: [102, 76], T: 52, N: 75, hand: [143, 118], foot: [82, 117] }] },
  pikeElev: { props: [{ box: [26, 86, 36, 32] }], poses: [
    { hip: [92, 55], T: 80, N: 85, hand: [101, 118], foot: [58, 84] },
    { hip: [96, 61], T: 72, N: 80, hand: [101, 118], foot: [58, 84] }] },
  // --- squat ---
  chairSquat: { props: [{ box: [52, 92, 28, 26] }], poses: [
    { hip: [96, 68], T: -88, U: 10, F: 5, foot: [104, 118], foot2: [100, 118] },
    { hip: [76, 90], T: -65, U: 0, F: 0, foot: [102, 118], foot2: [99, 118] }] },
  squat: { poses: [
    { hip: [100, 68], T: -90, U: 5, F: 0, foot: [104, 118], foot2: [100, 118] },
    { hip: [80, 94], T: -55, U: 0, F: -5, foot: [104, 118], foot2: [100, 118] }] },
  squatHalf: { seq: [
    { hip: [100, 68], T: -90, U: 5, F: 0, foot: [104, 118], foot2: [100, 118], h: 0.4 },
    { hip: [80, 94], T: -55, U: 0, F: -5, d: 1.2, h: 0.2 },
    { hip: [91, 82], T: -70, d: 0.6, h: 0.1 },
    { hip: [80, 94], T: -55, d: 0.6, h: 0.2 },
    { hip: [100, 68], T: -90, U: 5, F: 0, d: 1 }] },
  // --- satu kaki ---
  split: { poses: [
    { hip: [98, 73], T: -88, U: 95, F: 90, foot: [118, 118], foot2: [76, 116] },
    { hip: [96, 96], T: -88, U: 95, F: 90, foot: [118, 118], foot2: [76, 116] }] },
  splitWall: { props: [{ wall: 126 }], poses: [
    { hip: [98, 73], T: -88, hand: [126, 62], U2: 95, F2: 90, foot: [118, 118], foot2: [76, 116] },
    { hip: [96, 96], T: -88, hand: [126, 62], U2: 95, F2: 90, foot: [118, 118], foot2: [76, 116] }] },
  reverseLunge: { seq: [
    { ...STAND, foot: [104, 118], foot2: [100, 118], h: 0.4 },
    { hip: [98, 72], T: -88, foot2: [84, 104], d: 0.4 },
    { hip: [90, 96], T: -86, foot2: [66, 116], d: 0.6, h: 0.3 },
    { hip: [98, 72], T: -88, foot2: [84, 104], d: 0.6 },
    { hip: [100, 68], T: -90, foot2: [100, 118], d: 0.4 }] },
  bulgarian: { props: [{ box: [18, 90, 34, 28] }], poses: [
    { hip: [92, 72], T: -86, U: 95, F: 90, foot: [108, 118], foot2: [48, 88] },
    { hip: [86, 95], T: -80, U: 95, F: 90, foot: [108, 118], foot2: [48, 88] }] },
  shrimp: { poses: [
    { hip: [100, 68], T: -86, U: 0, F: 0, foot: [102, 118], H2: 110, S2: 200 },
    { hip: [84, 94], T: -55, U: 0, F: -5, foot: [102, 118], H2: 100, S2: 182 }] },
  // --- pinggul ---
  bridge: { poses: [
    { hip: [88, 113], T: 180, N: 180, U: 5, F: 0, foot: [118, 117] },
    { hip: [90, 92], T: 146.3, N: 175, U: 10, F: 0, foot: [118, 117] }] },
  slBridge: { poses: [
    { hip: [88, 113], T: 180, N: 180, U: 5, F: 0, foot: [118, 117], foot2: null, H2: -25, S2: -25 },
    { hip: [90, 92], T: 146.3, N: 175, U: 10, F: 0, foot: [118, 117], foot2: null, H2: -33.7, S2: -33.7 }] },
  hipThrust: { props: [{ box: [16, 86, 44, 32] }], poses: [
    { hip: [70, 110], T: -114.8, N: -140, U: 60, F: -80, foot: [112, 118] },
    { hip: [88, 84], T: 180, N: 190, U: 60, F: -80, foot: [112, 118] }] },
  slHipThrust: { props: [{ box: [16, 86, 44, 32] }], poses: [
    { hip: [70, 110], T: -114.8, N: -140, U: 60, F: -80, foot: [112, 118], foot2: null, H2: -10, S2: -10 },
    { hip: [88, 84], T: 180, N: 190, U: 60, F: -80, foot: [112, 118], foot2: null, H2: 0, S2: 0 }] },
  // --- punggung (tampak atas, tengkurap) ---
  proneYT: { seq: [
    { ...PRONE_TOP, h: 0.3 },
    { U: -60, F: -60, d: 0.8, h: 0.5 },
    { U: 100, F: 96, d: 0.6, h: 0.2 },
    { U: 0, F: 0, d: 0.8, h: 0.5 },
    { U: 100, F: 96, d: 0.6 }] },
  proneYTW: { seq: [
    { ...PRONE_TOP, h: 0.3 },
    { U: -60, F: -60, d: 0.8, h: 0.4 },
    { U: 0, F: 0, d: 0.7, h: 0.4 },
    { U: 40, F: -50, d: 0.7, h: 0.4 },
    { U: 100, F: 96, d: 0.7 }] },
  proneYTWslow: { seq: [
    { ...PRONE_TOP, h: 0.3 },
    { U: -60, F: -60, d: 0.8, h: 3 },
    { U: 0, F: 0, d: 0.7, h: 3 },
    { U: 40, F: -50, d: 0.7, h: 3 },
    { U: 100, F: 96, d: 0.7 }] },
  snowAngel: { seq: [
    { ...PRONE_TOP, U: -80, F: -80, h: 0.3 },
    { U: 0, F: 0, d: 1 },
    { U: 80, F: 80, d: 1, h: 0.3 },
    { U: 0, F: 0, d: 1 },
    { U: -80, F: -80, d: 1 }] },
  supermanPull: { seq: [
    { ...PRONE_TOP, U: -80, F: -80, h: 0.4 },
    { U: 50, F: -70, d: 1, h: 2 },
    { U: -80, F: -80, d: 1 }] },
  // --- core depan ---
  deadBug: { seq: [
    { hip: [92, 112], T: 180, N: 180, U: -90, F: -90, U2: -90, F2: -90, H: -90, S: 0, H2: -90, S2: 0, h: 0.3 },
    { U: -160, F: -165, H: -12, S: -12, d: 1.2, h: 0.3 },
    { U: -90, F: -90, H: -90, S: 0, d: 1, h: 0.3 },
    { U2: -160, F2: -165, H2: -12, S2: -12, d: 1.2, h: 0.3 },
    { U2: -90, F2: -90, H2: -90, S2: 0, d: 1 }] },
  plank: { poses: [
    { hip: [85.2, 106.3], T: -10.1, N: -14, U: 90, F: 0, foot: [36, 115] },
    { hip: [85.2, 105.6], T: -10.6, N: -14, U: 90, F: 0, foot: [36, 115] }], tempo: [1.6, 0.4, 1.6, 0.4] },
  shoulderTap: { seq: [
    { ...PUSH_TOP, hand2: [108, 118], h: 0.3 },
    { hand: [104, 90], d: 0.4, h: 0.2 },
    { hand: [108, 118], d: 0.4, h: 0.3 },
    { hand2: [104, 90], d: 0.4, h: 0.2 },
    { hand2: [108, 118], d: 0.4 }] },
  hollow: { poses: [
    { hip: [98, 110], T: 188, N: 195, U: 195, F: 195, H: -12, S: -12 },
    { hip: [98, 110], T: 189, N: 196, U: 196, F: 196, H: -13, S: -13 }], tempo: [1.6, 0.4, 1.6, 0.4] },
  // --- core samping (tampak depan) ---
  sidePlankKnee: { poses: [
    { view: 'front', hip: [86, 109.2], T: -15.8, U: 90, F: 0, U2: -90, F2: -90, H: 164.2, S: 225 },
    { view: 'front', hip: [86, 108.6], T: -16.3, U: 90, F: 0, U2: -90, F2: -90, H: 164.2, S: 225 }], tempo: [1.6, 0.4, 1.6, 0.4] },
  sidePlank: { poses: [SIDE_PLANK, { ...SIDE_PLANK, hip: [85, 106] }], tempo: [1.6, 0.4, 1.6, 0.4] },
  sidePlankLift: { poses: [
    { ...SIDE_PLANK, foot2: null, H2: 190, S2: 190 },
    { ...SIDE_PLANK, foot2: null, H2: 197, S2: 197 }], tempo: [1.2, 0.6, 1.2, 0.4] },
  sidePlankReach: { poses: [SIDE_PLANK, { ...SIDE_PLANK, hip: [87, 108], T: -6, U2: 140, F2: 165 }], tempo: [1.2, 0.3, 1.2, 0.4] },
  // --- program dumbbell (db = jumlah dumbbell digambar di tangan) ---
  dbSquat: { db: 2, poses: [
    { hip: [100, 68], T: -90, U: 60, F: -100, foot: [104, 118], foot2: [100, 118] },
    { hip: [82, 93], T: -62, U: 50, F: -105 }], tempo: [1.6, 0.3, 1.1, 0.4] },
  rdl: { db: 2, poses: [
    { hip: [100, 68], T: -90, U: 90, F: 90, foot: [104, 118], foot2: [100, 118] },
    { hip: [83, 73], T: -25, N: -20, U: 90, F: 90 }], tempo: [1.8, 0.3, 1.2, 0.4] },
  dbRow: { db: 2, poses: [
    { hip: [86, 74], T: -35, N: -30, U: 90, F: 90, foot: [104, 118], foot2: [100, 118] },
    { U: 160, F: 95 }], tempo: [1, 1, 1.4, 0.3] },
  dbPress: { db: 2, poses: [
    { view: 'front', hip: [100, 68], T: -90, U: 0, F: -95, U2: 180, F2: -85, H: 95, S: 92, H2: 85, S2: 88 },
    { U: -70, F: -85, U2: -110, F2: -95 }], tempo: [1.1, 0.3, 1.6, 0.4] },
  dbCurl: { db: 2, poses: [
    { hip: [100, 68], T: -90, U: 92, F: 90, foot: [103, 118], foot2: [99, 118] },
    { F: -55 }], tempo: [1, 0.3, 2, 0.3] },
  dbTri: { db: 1, poses: [
    { hip: [100, 68], T: -90, N: -82, U: -105, F: -95, foot: [103, 118], foot2: [99, 118] },
    { F: 120 }], tempo: [2, 0.3, 1.1, 0.4] },
  dbRaise: { db: 1, props: [{ wall: 60 }], poses: [
    { view: 'front', hip: [100, 68], T: -84, U: 88, F: 85, hand2: [68, 50], H: 95, S: 92, H2: 85, S2: 88 },
    { U: -5, F: -12 }], tempo: [1.1, 0.4, 2, 0.4] },
  dbBulgarian: { db: 2, props: [{ box: [18, 90, 34, 28] }], poses: [
    { hip: [92, 72], T: -86, U: 92, F: 90, foot: [108, 118], foot2: [48, 88] },
    { hip: [86, 95], T: -80 }] },
  dbSlRdl: { db: 2, poses: [
    { hip: [100, 68], T: -90, U: 90, F: 90, foot: [104, 118], foot2: null, H2: 100, S2: 100 },
    { hip: [92, 74], T: -12, N: -5, H2: 172, S2: 172 }], tempo: [1.8, 0.3, 1.2, 0.4] },
  dbRaiseBent: { db: 2, poses: [
    { view: 'front', hip: [100, 68], T: -90, U: 85, F: 92, U2: 95, F2: 88, H: 95, S: 92, H2: 85, S2: 88 },
    { U: -5, F: 70, U2: 185, F2: 110 }], tempo: [1.1, 0.4, 2, 0.4] },
  // --- pemanasan & finisher ---
  march: { seq: [
    { ...MARCH_BASE, h: 0.1 },
    { foot: [120, 94], U: 120, F: 110, U2: 60, F2: 20, d: 0.45 },
    { foot: [100, 118], U: 90, F: 90, U2: 90, F2: 90, d: 0.45 },
    { foot2: [120, 94], U2: 120, F2: 110, U: 60, F: 20, d: 0.45 },
    { foot2: [100, 118], U: 90, F: 90, U2: 90, F2: 90, d: 0.45 }] },
  fastMarch: { seq: [
    { ...MARCH_BASE, h: 0 },
    { foot: [124, 88], U: 125, F: 110, U2: 50, F2: 10, d: 0.28 },
    { foot: [100, 118], U: 90, F: 90, U2: 90, F2: 90, d: 0.28 },
    { foot2: [124, 88], U2: 125, F2: 110, U: 50, F: 10, d: 0.28 },
    { foot2: [100, 118], U: 90, F: 90, U2: 90, F2: 90, d: 0.28 }] },
  armCircle: { seq: [
    { ...STAND, U: -90, F: -90, h: 0 },
    { U: 0, F: 0, d: 0.45 },
    { U: 90, F: 90, d: 0.45 },
    { U: 180, F: 180, d: 0.45 },
    { U: 270, F: 270, d: 0.45 }] },
  catCow: { seq: [
    { hip: [72, 92], T: -15, N: -50, U: 90, F: 90, H: 90, S: 180, h: 0.8 },
    { hip: [72, 89], T: -20, N: 60, d: 1.4, h: 0.8 },
    { hip: [72, 92], T: -15, N: -50, d: 1.4 }] },
  squatKnee: { seq: [
    { ...MARCH_BASE, U: 5, F: 0, U2: 5, F2: 0, foot: [104, 118], foot2: [100, 118], h: 0 },
    { hip: [80, 94], T: -55, d: 0.55 },
    { hip: [100, 68], T: -90, d: 0.45 },
    { foot: [122, 92], U: 100, F: 60, U2: 100, F2: 60, d: 0.3, h: 0.1 },
    { foot: [104, 118], U: 5, F: 0, U2: 5, F2: 0, d: 0.3 },
    { hip: [80, 94], T: -55, d: 0.55 },
    { hip: [100, 68], T: -90, d: 0.45 },
    { foot2: [122, 92], U: 100, F: 60, U2: 100, F2: 60, d: 0.3, h: 0.1 },
    { foot2: [100, 118], U: 5, F: 0, U2: 5, F2: 0, d: 0.3 }] },
};

// ---------- kinematika ----------
const rad = (a) => (a * Math.PI) / 180;
const dirv = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];
const add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s];

function ik(root, target, l1, l2, sign) {
  let dx = target[0] - root[0], dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const ux = dx / d, uy = dy / d;
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const nx = -uy, ny = ux;
  const joint = [root[0] + ux * a + nx * h * sign, root[1] + uy * a + ny * h * sign];
  return [joint, [root[0] + ux * d, root[1] + uy * d]];
}

function limb(root, p, tKey, aKey, bKey, l1, l2, sign) {
  if (p[tKey]) return ik(root, p[tKey], l1, l2, sign);
  const j = add(root, dirv(p[aKey]), l1);
  return [j, add(j, dirv(p[bKey]), l2)];
}

const mirror = (a) => (a === undefined ? undefined : 180 - a);

export function solve(p) {
  const hip = p.hip;
  const sh = add(hip, dirv(p.T), L.torso);
  const head = add(sh, dirv(p.N ?? p.T), L.neck);
  const q = { ...p };
  if (p.sym) { // tampak atas: sisi kedua = cermin sisi pertama
    q.U2 = mirror(p.U); q.F2 = mirror(p.F); q.H2 = mirror(p.H); q.S2 = mirror(p.S);
  }
  const arm = limb(sh, q, 'hand', 'U', 'F', L.uarm, L.farm, q.eb ?? 1);
  const arm2 = limb(sh, {
    hand: q.hand2 ?? (q.U2 === undefined ? q.hand : null),
    U: q.U2 ?? q.U, F: q.F2 ?? q.F,
  }, 'hand', 'U', 'F', L.uarm, L.farm, q.eb ?? 1);
  const leg = limb(hip, q, 'foot', 'H', 'S', L.thigh, L.shin, q.kb ?? -1);
  const useFoot2 = q.foot2 !== null && (q.foot2 || (q.H2 === undefined && q.foot));
  const leg2 = limb(hip, useFoot2 ? { foot: q.foot2 ?? q.foot } : { H: q.H2 ?? q.H, S: q.S2 ?? q.S },
    'foot', 'H', 'S', L.thigh, L.shin, q.kb2 ?? q.kb ?? -1);
  return { hip, sh, head, arm, arm2, leg, leg2, view: p.view };
}

// ---------- interpolasi ----------
const lerp = (a, b, t) => a + (b - a) * t;
function lerpAngle(a, b, t) {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
}
const ANGLE_KEYS = new Set(['T', 'N', 'U', 'F', 'U2', 'F2', 'H', 'S', 'H2', 'S2']);
function lerpPose(a, b, t) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k], vb = b[k];
    if (va === undefined || va === null || vb === undefined || vb === null || typeof va !== typeof vb) {
      out[k] = t < 0.5 ? (va === undefined ? vb : va) : (vb === undefined ? va : vb);
    } else if (Array.isArray(va)) out[k] = [lerp(va[0], vb[0], t), lerp(va[1], vb[1], t)];
    else if (typeof va === 'number') out[k] = ANGLE_KEYS.has(k) ? lerpAngle(va, vb, t) : lerp(va, vb, t);
    else out[k] = t < 0.5 ? va : vb;
  }
  return out;
}
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Timeline: daftar keyframe {pose, d, h}. Frame pertama = pose awal.
export function timeline(animId, tempo) {
  const anim = ANIMS[animId] || ANIMS.squat;
  let frames;
  if (anim.poses) {
    const [go, holdPeak, back, holdStart] = tempo || anim.tempo || DEFAULT_TEMPO;
    const a = anim.poses[0], b = { ...a, ...anim.poses[1] };
    frames = [{ pose: a, d: 0, h: holdStart }, { pose: b, d: go, h: holdPeak }, { pose: a, d: back, h: 0 }];
  } else {
    let prev = {};
    frames = anim.seq.map((f) => {
      const { d = 0, h = 0, ...rest } = f;
      prev = { ...prev, ...rest };
      return { pose: prev, d, h };
    });
  }
  const total = frames.reduce((s, f) => s + f.d + f.h, 0) || 1;
  return { frames, total, props: anim.props || [], db: anim.db || 0 };
}

export function poseAt(tl, sec) {
  let t = sec % tl.total;
  const fr = tl.frames;
  for (let i = 0; i < fr.length; i++) {
    const f = fr[i];
    if (i > 0 && t < f.d) return lerpPose(fr[i - 1].pose, f.pose, ease(t / f.d));
    if (i > 0) t -= f.d;
    if (t < f.h) return f.pose;
    t -= f.h;
  }
  return fr[fr.length - 1].pose;
}

// ---------- render ----------
const NS = 'http://www.w3.org/2000/svg';
function el(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

// viewBox dipotong ke area gerak (semua frame + properti), rasio tetap 200:130.
function fitBox(tl) {
  const xs = [], ys = [];
  const push = (p) => { xs.push(p[0]); ys.push(p[1]); };
  for (const f of tl.frames) {
    const s = solve(f.pose);
    [s.hip, s.sh, ...s.arm, ...s.arm2, ...s.leg, ...s.leg2].forEach(push);
    push([s.head[0] - L.head, s.head[1] - L.head]); push([s.head[0] + L.head, s.head[1] + L.head]);
  }
  const view = tl.frames[0].pose.view;
  if (view !== 'top') ys.push(GROUND + 2);
  for (const pr of tl.props) {
    if (pr.box) { xs.push(pr.box[0], pr.box[0] + pr.box[2]); ys.push(pr.box[1]); }
    if (pr.wall) xs.push(pr.wall + 8);
  }
  const pad = 9, R = 200 / 130;
  let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + 4;
  let w = x1 - x0, h = y1 - y0;
  if (w / h < R) { const nw = h * R; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / R; y0 -= nh - h; h = nh; }
  return [x0, y0, w, h].map((v) => v.toFixed(1)).join(' ');
}

function buildSvg(tl) {
  const view = tl.frames[0].pose.view;
  const svg = el('svg', { viewBox: fitBox(tl), class: view ? 'fig fig-flat' : 'fig', role: 'img', 'aria-hidden': 'true' });
  if (view === 'top') el('rect', { x: 70, y: 0, width: 60, height: 130, rx: 6, class: 'fig-mat' }, svg);
  else el('rect', { x: -200, y: GROUND, width: 600, height: 200, class: 'fig-floor' }, svg);
  for (const pr of tl.props) {
    if (pr.box) el('rect', { x: pr.box[0], y: pr.box[1], width: pr.box[2], height: pr.box[3], rx: 3, class: 'fig-prop' }, svg);
    if (pr.wall) el('rect', { x: pr.wall, y: 6, width: 8, height: GROUND - 6, class: 'fig-prop' }, svg);
  }
  const back = el('g', { class: 'fig-far' }, svg);
  const front = el('g', { class: 'fig-near' }, svg);
  const mk = (g) => el('polyline', { points: '' }, g);
  const parts = {
    arm2: mk(back), leg2: mk(back),
    leg: mk(front), torso: mk(front), arm: mk(front),
    head: el('circle', { r: L.head, class: 'fig-head' }, front),
  };
  // Dumbbell: db=2 → di kedua tangan, db=1 → tangan depan saja.
  if (tl.db >= 2) parts.db2 = el('rect', { width: 11, height: 7, rx: 2, class: 'fig-db' }, back);
  if (tl.db >= 1) parts.db = el('rect', { width: 11, height: 7, rx: 2, class: 'fig-db' }, front);
  return { svg, parts };
}

const pts = (...ps) => ps.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

function draw(parts, s) {
  parts.torso.setAttribute('points', pts(s.hip, s.sh, add(s.sh, norm(s.head, s.sh), L.neck - L.head)));
  parts.arm.setAttribute('points', pts(s.sh, s.arm[0], s.arm[1]));
  parts.arm2.setAttribute('points', pts(s.sh, s.arm2[0], s.arm2[1]));
  parts.leg.setAttribute('points', pts(s.hip, s.leg[0], s.leg[1]));
  parts.leg2.setAttribute('points', pts(s.hip, s.leg2[0], s.leg2[1]));
  parts.head.setAttribute('cx', s.head[0].toFixed(1));
  parts.head.setAttribute('cy', s.head[1].toFixed(1));
  const put = (r, p) => { r.setAttribute('x', (p[0] - 5.5).toFixed(1)); r.setAttribute('y', (p[1] - 3.5).toFixed(1)); };
  if (parts.db) put(parts.db, s.arm[1]);
  if (parts.db2) put(parts.db2, s.arm2[1]);
}
function norm(a, b) {
  const dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
}

// Satu loop rAF buat semua figure yang aktif.
const active = new Set();
let raf = 0;
function loop(now) {
  for (const f of active) {
    if (!f.svg.isConnected) { active.delete(f); continue; }
    if (f.paused) continue;
    draw(f.parts, solve(poseAt(f.tl, (now - f.t0) / 1000)));
  }
  raf = active.size ? requestAnimationFrame(loop) : 0;
}

// Pasang animasi ke container. Return {svg, stop()}.
export function mountFigure(container, animId, tempo, { still = false } = {}) {
  const tl = timeline(animId, tempo);
  const { svg, parts } = buildSvg(tl);
  container.replaceChildren(svg);
  // Pose diam: frame puncak (frame ke-2) biar kelihatan gerakannya.
  draw(parts, solve(tl.frames[Math.min(1, tl.frames.length - 1)].pose));
  const f = { svg, parts, tl, t0: performance.now(), paused: false };
  if (!still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    active.add(f);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  return { svg, stop: () => active.delete(f), pause: (v) => (f.paused = v) };
}
