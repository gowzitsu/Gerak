# Gerak

Web app latihan di rumah buat jadwal yang nggak menentu: Sesi Penuh atau Sesi Kilat (8–10 menit), pagi atau malam. Beban, level, dan target naik otomatis (progressive overload). Data cuma tersimpan di device.

Ada dua program (pilih di **Setelan → Program**):
- **Dumbbell** (default): sepasang dumbbell adjustable, ±30 menit, gerakan dikerjain berpasangan.
- **Tanpa alat (A/B)**: program lama, 8 pola bodyweight, buat kalau lagi jauh dari dumbbell.

## Pakai
1. Buka link app di **Safari** (iPhone) atau browser apa pun.
2. iPhone: Share → **Add to Home Screen**. Setelah dibuka sekali, app bisa jalan tanpa internet.
3. Tab **Hari ini** → pilih Sesi Penuh/Kilat → **Mulai**. Ikuti animasi dan timer. Tiap set, isi jumlah rep atau detik lalu tap **Gampang / Pas / Mentok**.
4. Minggu 1 = kalibrasi: set pertama tiap gerakan jadi tes, dan beban/level otomatis digeser sampai pas.
5. Backup rutin di **Setelan → Export**. Buat pindah device, Import file atau kode `GERAK1:…`.

## Program Dumbbell
| Grup | Gerakan | Set (Normal) | Rep | Beban awal |
|---|---|---|---|---|
| Pasangan 1 | Squat dumbbell di bahu + Bent-over row | 3 | 10–15 | 2×7,5 kg |
| Pasangan 2 | Romanian deadlift + Push-up | 3 | 10–15 / level | 2×7,5 kg |
| Pasangan 3 | Shoulder press + Biceps curl | 3 + 2 | 10–15 / 12–15 | 2×5 kg |
| Pasangan 4 | Triceps overhead + Side raise satu tangan | 2 | 12–15 | 1×5 kg / 1×3 kg |
| Penutup | Plank (tangga Core depan) | 1 | detik | – |

- Dalam pasangan: gerakan A → pindah 15 detik → gerakan B → istirahat (fase + 15 detik) → ulang sampai set habis.
- Layar istirahat ngasih tahu kalau perlu **ganti plat** (beban gerakan berikutnya beda sama yang lagi dipegang).
- Mode: Ringan = −1 set tiap gerakan, Normal, Plus = +1 set.
- Kilat: Squat · Row · Push-up, 2 set.

## Mode beban (Setelan → Beban)
- **Satu setelan** (default): semua gerakan dumbbell pakai satu beban (default 2×6 kg), plat nggak diganti selama latihan. Tiap gerakan punya tangga variasi, misalnya squat → tempo squat → Bulgarian → tempo Bulgarian, RDL → tempo → RDL satu kaki, curl: hammer → biceps → tempo, side raise: siku 90° → tempo → satu tangan. Progresinya ikut aturan level. Kalau ≥4 gerakan udah di level tertinggi, tab Hari ini nyaranin naik beban semua (tiap gerakan turun 1 level).
- **Per gerakan**: tiap gerakan punya kg sendiri dan naik lewat beban (aturan di bawah), level dikunci.

## Aturan progresi
**Dumbbell, mode per gerakan** (rep dulu, baru beban):
1. Target tercapai → +1 rep (semua Gampang +2).
2. Semua set tembus 15 tanpa Mentok → naik beban (Setelan: 0,5–2,5 kg per langkah), rep balik ke 10.
3. Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun beban.
4. Udah di beban max (default 10 kg) → rep terus naik, turunin pelan 3 detik.
5. Di tengah sesi bisa ±0,5 kg, di tab Gerakan bisa set kg manual.

**Bodyweight** (push-up, plank, program A/B):
1. Target tercapai → +1–2 rep (hold +5 detik).
2. Semua set tembus batas atas tanpa Mentok → naik level, rep balik ke batas bawah.
3. Semua set Gampang di tengah rentang → langsung ke batas atas.
4. Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun level.

Umum: target **3 poin/minggu** (Sesi Penuh 1, Kilat ½, kardio 0). Roadmap 12 minggu: Kalibrasi → Fondasi → Cek-in → Bangun → Cek-in → Pertajam → Evaluasi.

## Dev
HTML/CSS/JS biasa tanpa build step, jadi tinggal di-host statis (GitHub Pages).

```
python -m http.server 8765        # jalanin lokal
node --test tests/*.test.mjs      # unit test aturan progresi & program
```

- `js/exercises.js`: data gerakan, tangga level, program dumbbell
- `js/progression.js`: aturan progressive overload level & beban (fungsi murni)
- `js/program.js`: roadmap, template sesi (circuit A/B & pasangan dumbbell), poin
- `js/player.js`: alur sesi, timer, beep, aba-aba suara, wake lock, draft
- `js/figure.js`: animasi stick figure SVG (IK 2 tulang) + dumbbell
- `js/views.js`: layar Hari ini / Roadmap / Progres / Gerakan / Setelan
- `js/store.js`: localStorage + migrasi data (v1 → v2 nambah program & kg)
- `sw.js`: cache offline. **Naikkan `VERSION` tiap rilis** biar HP ambil file baru.
- `tools/`: alat cek visual (contact sheet animasi, driver Chrome headless)
