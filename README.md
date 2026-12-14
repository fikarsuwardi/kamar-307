# Kamar 307

Game horor investigasi psikologis di browser. Detektif Nara Prameswari menyelidiki hilangnya tujuh tamu Hotel Aruna, semuanya setelah check-in di Kamar 307 dan selalu pada pukul 03.13. Adiknya, Bima, ikut hilang di kamar yang sama.

Bukti tidak selalu bisa dipercaya: Nara harus menilai, membandingkan, dan menyusun kebenaran sendiri. Horor dibangun dari suara, ruang kosong, dan perubahan halus. Tidak ada jumpscare visual, tidak ada pertarungan.

**Status**: versi 0.8.0. Bab 1 sampai Bab 6 bisa dimainkan dari layar judul sampai salah satu dari empat ending: Kebenaran Terbuka, Keadilan Pahit, Hotel Menang, dan Ending Rahasia (keputusan akhir di lobi pada Bab 6 Tahap B). Isi Tahap B adalah usulan yang menunggu persetujuan Fikar (`docs/story-bible.md`, keputusan 57 sampai 69). Enam standar rilis Ciptasa sudah terpasang (pencatat kunjungan, nama panggilan wajib, isi Pengaturan, Trakteer dan Ko-fi berdua, kartu lokasi opsional, form review), dan game live sejak 14 Des 2026 di https://kamar-307.pages.dev/ (Cloudflare Pages, proyek `kamar-307`), terdaftar di laporan-game 1.12.0. Sejak hari yang sama juga di https://fikarsuwardi.itch.io/kamar-307 (aset dan teks halaman di `itch/`) dan di https://ciptasa.com/game/. Lihat `docs/roadmap.md`.

Bermain pakai headphone. Audio dibuat langsung di browser dengan Web Audio API, tanpa berkas audio.

## Menjalankan

Tidak perlu build dan tidak perlu `npm install`. Cukup server statis, karena modul ES tidak berjalan bila `index.html` dibuka langsung dari berkas.

```sh
python3 -m http.server 8307
```

Lalu buka http://localhost:8307. Boleh juga lewat `npm run serve`.

Audio baru hidup setelah klik atau tombol pertama (aturan browser).

## Menjalankan uji

Butuh Node 20 atau lebih baru (dikembangkan di Node 22).

```sh
node --test                 # semua uji unit dan alur (tanpa browser)
node tools/smoke.mjs        # uji end-to-end di Chrome headless
node tools/smoke.mjs --solo-rilis   # hanya pemeriksaan standar rilis Ciptasa (sekitar 100 detik)
node tools/smoke.mjs --dari bab3   # lewati Bab 1 dan 2: mulai dari simpanan akhir Bab 2 (tambah --biarkan atau --serahkan untuk jalur lain)
node tools/smoke.mjs --dari bab4   # lewati Bab 1 sampai 3: mulai dari simpanan akhir Bab 3 (tambah --serahkan, --ancam, dan --percaya-dimas untuk jalur lain)
node tools/smoke.mjs --dari bab5   # lewati Bab 1 sampai 4: mulai dari simpanan akhir Bab 4 (tambah --ancam, --percaya-dimas untuk jalur kunci lain, dan --cari-rekaman untuk keputusan Bab 5 yang lain)
node tools/smoke.mjs --dari bab6   # lewati Bab 1 sampai 5: mulai dari simpanan akhir Bab 5 (tambah --cari-rekaman dan --serahkan untuk tiga kombinasi jalur lain)
node tools/smoke.mjs --dari bab6b --ending hapus_rekaman   # mulai dari simpanan akhir Bab 6 Tahap A dan ambil satu keputusan akhir (selamatkan_bima, sebar_bukti, hapus_rekaman, ungkap_masa_lalu). Pilihan: --cari-rekaman, --serahkan, --lima-bukti, --bukti-lemah, --lewati (pakai tombol lewati), --ulang <keputusan> (coba keputusan lain), --lebar 360
```

`tools/smoke.mjs` butuh Google Chrome. Ia memakai profil sementara sendiri dan port acak, lalu menjalankan server statis kecil. Ia memainkan Bab 1 sampai Bab 6 (Tahap A dan Tahap B, sampai satu ending) dengan klik dan tombol sungguhan (rekaman Bab 2 dan pita Bab 4 diputar real-time, jadi satu putaran penuh memakan sekitar 7 menit dan menghasilkan 559 pemeriksaan sampai satu ending; mode `--dari bab6b` sekitar 2 menit dan 93 pemeriksaan per ending; mode `--dari bab5` sekitar 6 menit dan 347 pemeriksaan sampai satu ending). Tiap mode diawali bagian standar rilis Ciptasa (47 pemeriksaan, sekitar 100 detik) di profil bersih: kartu nama wajib, isi Pengaturan, form review, kartu lokasi (dipaksa tampil lewat `?debug&rilis`), tata letak 360 piksel, dan tidak ada permintaan keluar. Jalankan satu Chrome headless saja dalam satu waktu. Lokasi Chrome lain: `CHROME=/path/ke/chrome node tools/smoke.mjs`. Tangkapan layar tersimpan di `.scratch/smoke/` (tidak masuk git).

Uji kompatibilitas simpanan memakai dua puluh tujuh simpanan nyata di `test/fixtures/` (direkam dari versi sebelum Bab 2, sebelum Bab 3, sebelum Bab 4, sebelum Bab 5, sebelum Bab 6, dan sebelum keputusan akhir Bab 6 Tahap B, ditambah satu simpanan turunan dengan perbandingan bukti dikosongkan). Simpanan baru dari versi mana pun harus tetap bisa dimuat dan diteruskan. Nama panggilan memakai kunci sendiri (`k307:nickname`), jadi menyimpannya tidak mengubah satu byte pun dari simpanan (`test/release.nickname.test.js` memeriksanya untuk ke-27 simpanan itu).

Memeriksa sintaks semua berkas:

```sh
find . \( -name '*.js' -o -name '*.mjs' \) -not -path './.git/*' -not -path './.scratch/*' -not -path './node_modules/*' -exec node --check {} \;
```

## Kontrol

| Masukan | Fungsi |
|---|---|
| Ketuk atau klik | Periksa titik di ruangan |
| Tab, Enter, Spasi | Berpindah dan memeriksa lewat keyboard |
| 1 sampai 9 | Memilih opsi dialog |
| B | Panel Bukti |
| C | Catatan Kasus (tab Linimasa ada di dalamnya) |
| Esc | Tutup panel |

## Struktur folder

```
index.html            pintu masuk (CSP ketat, satu-satunya jaringan keluar: laporan-game.pages.dev untuk standar rilis)
package.json          skrip test dan serve, tanpa dependensi
src/
  main.js             merangkai semuanya
  core/               logika murni (adegan, dialog, bukti, catatan kasus, simpan, progres)
  ui/                 layar, panel, gambar SVG
  release/            logika murni standar rilis Ciptasa (lingkungan, kunjungan, nama, lokasi, review)
  styles/main.css
audio/                peta event, ambience, resep sintesis, mesin dan direktur Web Audio
story/                kerangka 6 bab dan isi tiap bab (bab1/ sampai bab6/ sudah bisa dimainkan)
data/                 empat misteri, tokoh, linimasa, pelat, ending dan epilog, saklar dan tautan standar rilis
test/                 uji node --test
tools/smoke.mjs       uji end-to-end Chrome headless
docs/                 dokumentasi
assets/               kosong, untuk aset yang kelak disetujui
```

## Dokumentasi

| Berkas | Isi |
|---|---|
| `docs/game-design.md` | Desain game, struktur kode, keputusan teknis |
| `docs/story-bible.md` | Cerita lengkap, tokoh, twist, ending, kronologi, dan keputusan yang menunggu Fikar |
| `docs/audio-design.md` | Sistem audio, event, peta per bab |
| `docs/evidence-system.md` | Sistem bukti dan reliabilitas |
| `docs/roadmap.md` | Rencana bertahap, status, aturan pemilik, syarat sebelum rilis |

## Aturan proyek

- Tanpa em dash dan en dash di mana pun (ada uji otomatis).
- Gratis saja: tanpa aset luar dan tanpa paket npm tanpa persetujuan.
- Tidak ada deploy sebelum pemilik meminta.
- Standar rilis hanya mengirim dari host live dan itch.io (`data/release.js`), tidak pernah dari localhost atau dengan `?debug`.
- Folder game lain tidak disentuh.
