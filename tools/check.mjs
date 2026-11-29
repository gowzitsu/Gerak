// Laporan cepat: posisi kaki/tangan vs lantai buat tiap frame animasi.
globalThis.matchMedia = () => ({ matches: false });
const { ANIMS, timeline, solve } = await import('../js/figure.js');
const only = process.argv[2]?.split(',');
for (const id of Object.keys(ANIMS)) {
  if (only && !only.includes(id)) continue;
  timeline(id).frames.forEach((f, i) => {
    const s = solve(f.pose);
    const r = (p) => p.map((v) => v.toFixed(1)).join(',');
    console.log(id, i, 'hip', r(s.hip), 'knee', r(s.leg[0]), 'ank', r(s.leg[1]), 'sh', r(s.sh), 'wr', r(s.arm[1]), 'head', r(s.head));
  });
}
