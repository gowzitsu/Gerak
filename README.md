# Gerak

Web app latihan **tanpa alat** buat jadwal yang nggak menentu: Sesi Penuh (20–25 menit) atau Sesi Kilat (8–10 menit), di mana aja, pagi atau malam. Level dan target naik otomatis (progressive overload). Data cuma tersimpan di device.

## Pakai
1. Buka link app di **Safari** (iPhone) atau browser apa pun.
2. iPhone: Share → **Add to Home Screen**. Setelah dibuka sekali, app bisa jalan tanpa internet.
3. Tab **Hari ini** → pilih Sesi Penuh/Kilat → **Mulai**. Ikuti animasi dan timer. Tiap set, isi jumlah rep atau detik lalu tap **Gampang / Pas / Mentok**.
4. Minggu 1 = kalibrasi: set pertama tiap gerakan jadi tes, dan level otomatis digeser sampai pas.
5. Backup rutin di **Setelan → Export**. Buat pindah device, Import file atau kode `GERAK1:…`.

## Program singkat
- Target **3 poin/minggu**. Sesi Penuh = 1 poin, Sesi Kilat = ½ poin. Tenis, lari, dan jalan dicatat sebagai kardio (0 poin).
- Sesi A: Dorong · Squat · Punggung · Pinggul · Core depan. Sesi B: Dorong atas · Satu kaki · Punggung · Pinggul · Core samping. A dan B gantian otomatis.
- 8 pola gerak, masing-masing punya 4–7 level (lihat tab Gerakan).
- Roadmap 12 minggu: Kalibrasi → Fondasi → Cek-in → Bangun → Cek-in → Pertajam → Evaluasi.

## Aturan progresi
1. Target tercapai → +1–2 rep (hold +5 detik).
2. Semua set tembus batas atas tanpa Mentok → naik level, rep balik ke batas bawah.
3. Semua set Gampang di tengah rentang → langsung ke batas atas.
4. Set pertama di bawah batas bawah, atau Mentok 2 sesi berturut-turut → turun level.

## Dev
HTML/CSS/JS biasa tanpa build step, jadi tinggal di-host statis (GitHub Pages).

```
python -m http.server 8765        # jalanin lokal
node --test tests/*.test.mjs      # unit test aturan progresi & program
```

- `js/exercises.js`: data gerakan & tangga level
- `js/progression.js`: aturan progressive overload (fungsi murni)
- `js/program.js`: roadmap, template sesi, poin
- `js/player.js`: alur sesi, timer, beep, aba-aba suara, wake lock, draft
- `js/figure.js`: animasi stick figure SVG (IK 2 tulang)
- `js/views.js`: layar Hari ini / Roadmap / Progres / Gerakan / Setelan
- `sw.js`: cache offline. **Naikkan `VERSION` tiap rilis** biar HP ambil file baru.
- `tools/`: alat cek visual (contact sheet animasi, driver Chrome headless)
