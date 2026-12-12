# Kamar 307

Game horor investigasi psikologis di browser. Detektif Nara Prameswari menyelidiki hilangnya tujuh tamu Hotel Aruna, semuanya setelah check-in di Kamar 307 dan selalu pada pukul 03.13. Adiknya, Bima, ikut hilang di kamar yang sama.

Bukti tidak selalu bisa dipercaya: Nara harus menilai, membandingkan, dan menyusun kebenaran sendiri. Horor dibangun dari suara, ruang kosong, dan perubahan halus. Tidak ada jumpscare visual, tidak ada pertarungan.

**Status**: tahap fondasi. Bab 1 (potongan) bisa dimainkan. Bab 2 sampai 6 baru kerangka. Lihat `docs/roadmap.md`.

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
```

`tools/smoke.mjs` butuh Google Chrome. Ia memakai profil sementara sendiri dan port acak, lalu menjalankan server statis kecil. Lokasi Chrome lain: `CHROME=/path/ke/chrome node tools/smoke.mjs`. Tangkapan layar tersimpan di `.scratch/smoke/` (tidak masuk git).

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
| C | Catatan Kasus |
| Esc | Tutup panel |

## Struktur folder

```
index.html            pintu masuk (CSP ketat, tanpa jaringan keluar)
package.json          skrip test dan serve, tanpa dependensi
src/
  main.js             merangkai semuanya
  core/               logika murni (adegan, dialog, bukti, catatan kasus, simpan, progres)
  ui/                 layar, panel, gambar SVG
  styles/main.css
audio/                peta event, ambience, resep sintesis, mesin dan direktur Web Audio
story/                kerangka 6 bab dan isi tiap bab (bab1/ sudah lengkap)
data/                 empat misteri, tokoh, linimasa, tempat standar rilis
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
- Folder game lain tidak disentuh.
