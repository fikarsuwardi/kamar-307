# Kamar 307: Desain Game dan Keputusan Teknis

## Identitas

- **Judul**: Kamar 307
- **Genre**: horor psikologis, detektif investigasi, eksplorasi naratif, puzzle investigasi
- **Platform**: browser web (desktop dan HP)
- **Perspektif**: pemandangan samping atmosferik (satu ruangan per layar, titik yang bisa diperiksa)
- **Durasi target**: 3 sampai 4 jam setelah enam bab selesai
- **Nada**: sunyi, gelap, emosional, penuh kecurigaan
- **Cerita**: lihat `docs/story-bible.md`

## Pilar desain

1. **Bukti tidak selalu bisa dipercaya.** Pemain tidak hanya mengumpulkan petunjuk, tetapi menilai kualitasnya. Lihat `docs/evidence-system.md`.
2. **Suara adalah horor.** Tanpa jumpscare visual, tanpa monster. Lihat `docs/audio-design.md`.
3. **Kesimpulan bisa berubah.** Catatan Kasus adalah dokumen hidup, bukan checklist.
4. **Tanpa pertarungan.** Eksplorasi, observasi, keputusan.
5. **Setiap bab dewasa lewat konsekuensi.** Satu penemuan besar, satu event audio khas, satu keputusan, satu perubahan nyata pada hotel atau hubungan karakter.

## Loop permainan

1. Pemain memeriksa titik di sebuah ruangan (hotspot).
2. Pemeriksaan menghasilkan narasi, dialog, bukti, atau perubahan ruangan.
3. Bukti masuk ke panel Bukti dan memicu entri otomatis di Catatan Kasus.
4. Pemain membandingkan bukti. Status berubah (Terverifikasi, Tidak stabil, Terkontaminasi, Palsu).
5. Pemain menulis atau mengubah kesimpulan per misteri.
6. Tujuan bab terpenuhi, hotel berubah, bab berikutnya terbuka.

## Layar dan kontrol

| Layar | Isi |
|---|---|
| Judul | Mulai, Lanjutkan (bila ada simpanan), Pengaturan |
| Permainan | Bilah atas (judul bab, jam, tombol Bukti, Catatan, Pengaturan, Judul), tujuan, panggung dengan titik periksa, narasi dan dialog |
| Panel Bukti | Daftar bukti dengan status, detail, tanda penting (bintang), perbandingan dua bukti |
| Panel Catatan Kasus | Tab per misteri: entri otomatis, kesimpulan (pilihan hipotesis dan bukti yang diandalkan), riwayat revisi |
| Panel Pengaturan | Volume, teks suara, kurangi gerakan, tunjukkan titik periksa, teks lebih besar, pintasan keyboard, hapus simpanan |

| Masukan | Fungsi |
|---|---|
| Ketuk atau klik titik | Periksa |
| Tab dan Enter atau Spasi | Berpindah dan memeriksa titik lewat keyboard |
| Angka 1 sampai 9 | Memilih opsi dialog |
| B | Buka panel Bukti |
| C | Buka Catatan Kasus |
| Esc | Tutup panel |

Panel adalah elemen `<dialog>` asli, jadi fokus terkunci dengan benar, Esc berfungsi, dan fokus kembali ke tombol pemicunya. Semua target sentuh minimal 44 piksel. Lebar minimal yang didukung 360 piksel.

## Teknologi yang dipilih dan alasannya

**Vanilla JavaScript (ES modules), tanpa build, tanpa paket npm, tanpa unduhan.**

- Aturan pemilik: gratis dan tanpa aset luar. Tidak ada yang perlu diunduh atau dilisensikan.
- Proyek lain Ciptasa (warung-gosip, the-last-shift) juga vanilla. Bisa dibuka dengan server statis apa pun dan bisa dideploy ke Cloudflare Pages tanpa langkah build.
- Inti game perlu bisa diuji dengan `node --test`. ES modules murni berjalan sama di Node dan browser.
- Phaser tidak dipilih karena permainan ini investigasi berbasis teks, bukti, dan suara, bukan gerak real-time. Kanvas akan menambah beban tanpa memberi apa pun.
- Pemandangan adalah **SVG inline** yang digambar kode (`src/ui/art.js`). Tidak ada berkas gambar, jadi aset gratis, ringan, tajam di layar apa pun, dan bisa dianimasikan dengan CSS (lampu berkedip, hujan).

## Struktur kode

```
index.html                 pintu masuk, CSP, pesan muat
src/
  main.js                  merangkai Game, pengaturan, mesin audio, direktur audio, UI
  core/                    logika murni, tanpa DOM, tanpa Web Audio (bisa diuji di Node)
    game.js                kelas Game: seluruh aksi pemain dan siklus cerita
    eventBus.js            bus peristiwa kecil (on/emit)
    conditions.js          kondisi cerita sebagai data
    effects.js             efek cerita sebagai data
    scene.js               ruangan, hotspot, varian menurut progres
    dialogue.js            mesin dialog bercabang
    evidence.js            bukti, status, perbandingan
    casebook.js            entri otomatis, kesimpulan, linimasa, tuduhan
    progress.js            bab, tujuan, penyelesaian bab
    state.js               bentuk state, normalisasi simpanan
    save.js                localStorage (prefiks k307:), versi simpanan
    settings.js            pengaturan pemain
    rng.js                 pengacak yang bisa disemai (untuk uji)
    validate.js            validasi seluruh konten saat uji
  ui/                      DOM, tidak ada logika cerita
    app.js, stage.js, narrative.js, evidencePanel.js, casebookPanel.js, settingsPanel.js,
    art.js (SVG), model.js (fungsi murni untuk UI), dom.js
    nicknameCard.js, locationCard.js, reviewForm.js, releaseSlot.js   standar rilis Ciptasa
  release/                 logika murni standar rilis (env, visit, nickname, location, review, index)
  styles/main.css
audio/                     data murni dan mesin Web Audio
  events.js, ambience.js, scheduler.js, phonemes.js   data dan logika murni
  engine.js, synth.js, director.js                    graf Web Audio, resep, direktur
data/                      mysteries, characters, timeline, pelat, pelat_sel, release (saklar dan tautan standar rilis), ending dan epilog (data murni Tahap B)
story/                     chapters.js (kerangka 6 bab), index.js, bab1/ sampai bab6/ (isi lengkap; bab6/keputusan.js adalah Tahap B)
test/                      node --test
tools/smoke.mjs            uji end-to-end memakai Chrome headless
docs/                      dokumentasi
assets/                    kosong (.gitkeep), disediakan bila nanti ada aset yang disetujui Fikar
```

## Keputusan teknis penting

1. **Inti murni, UI tipis.** Semua aturan ada di `src/core` dan tidak menyentuh DOM. UI hanya mendengarkan bus dan memanggil metode `Game`. Akibatnya seluruh Bab 1 bisa dimainkan penuh di `test/chapter1.flow.test.js` tanpa browser.
2. **Cerita sebagai data.** Kondisi (`{ flag }`, `{ has }`, `{ status }`, `{ all }`, `{ any }`, `{ not }`, dan lainnya) dan efek (`set`, `evidence`, `note`, `goto`, `say`, `sequence`, `audio`, `narrate`, `time`, `chapter`) adalah objek biasa. Menambah bab berarti menambah data. `validateContent` menolak referensi yang rusak, jadi kesalahan ketik tertangkap di uji, bukan saat bermain.
3. **Bus peristiwa untuk audio.** Cerita hanya menyebut `{ audio: 'id' }`. Direktur audio menerjemahkannya. Cerita tidak tahu Web Audio ada.
4. **Penjadwal disuntikkan.** Adegan berwaktu (urutan dengan `at` dalam milidetik) memakai penjadwal yang bisa diganti. Uji memakai penjadwal palsu sehingga adegan 27 detik selesai seketika dan tidak ada tes yang menunggu.
5. **Adegan bisa dilewati dan ditinggalkan.** "Lewati adegan ini" menjalankan seluruh efek tersisa dengan hasil yang sama persis dengan menonton sampai habis (diuji: `skipSequence parity`). Meninggalkan layar di tengah adegan membersihkan keadaan sementara.
6. **Autosave ditahan saat adegan dan dialog.** Simpanan hanya ditulis di keadaan stabil, jadi memuat tidak pernah mendarat di tengah adegan.
7. **Simpanan berversi.** `k307:save` memuat `v` (SAVE_VERSION = 1). `normalizeState` memperbaiki simpanan lama atau rusak. Bila `localStorage` gagal (mode privat), penyimpanan jatuh ke memori tanpa galat.
8. **Status bukti dihitung ulang, bukan disimpan sebagai fakta.** Setiap perubahan memicu `refreshStatuses`. Hubungan antarbukti hanya dihitung setelah pemain membandingkannya.
9. **Kebenaran tersembunyi tidak pernah bocor ke UI.** `describe()` tidak mengirim `nature` atau `fakeReason` sebelum bukti terbongkar.
10. **Lima bukti di Bab 1, bukan dua sampai empat.** Hanya lima yang memungkinkan keempat tingkat reliabilitas muncul bersamaan dengan satu contoh yang jelas per tingkat, dan membiarkan pemain melihat satu bukti naik dan satu runtuh dalam satu bab. Ini menyimpang dari saran awal (dua sampai empat) dan disengaja.
11. **Gambar SVG tanpa atribut `style`.** CSP `style-src 'self'` menolak gaya inline. Semua animasi dan warna lewat kelas CSS. Posisi hotspot diatur lewat CSSOM (`el.style.left`, yang diizinkan CSP).
12. **CSP ketat.** `index.html` memuat `default-src 'self'`, `script-src 'self'`, `connect-src 'self' https://laporan-game.pages.dev`, `object-src 'none'`. Satu-satunya permintaan keluar adalah kiriman standar rilis Ciptasa ke laporan-game (kunjungan, nama panggilan, lokasi, review), dan itu hanya dari situs live dan itch.io (lihat nomor 16). `test/content.test.js` menjaga CSP persis dan menolak alamat luar lain di kode.
13. **Hotspot adalah `<button>` asli.** Fokus keyboard, pembaca layar, dan sentuh gratis. Posisi dari persen panggung (`hotspotBox`), label di bawah, kiri, atau kanan agar tidak keluar panggung.
14. **Gerakan dikurangi.** Kelas `.reduce-motion` pada `#app` mengikuti `prefers-reduced-motion` atau pilihan pemain. Tidak ada kilatan, tidak ada jumpscare visual. Keheningan mendadak ditandai dengan tirai gelap halus yang tidak berkedip.
15. **Teks suara untuk semua suara penting.** Suara bicara hasil sintesis tidak selalu terbaca, jadi setiap kalimat penting dan setiap peristiwa cerita bertuliskan di layar, termasuk peristiwa yang sengaja tidak dijelaskan.
16. **Standar rilis Ciptasa terpasang (versi 0.8.0), live sejak 14 Des 2026.** `data/release.js` memuat `RELEASE.enabled = true` dan lima flag fitur. Logika murni ada di `src/release/` (`env.js` aturan kapan boleh mengirim, `visit.js`, `nickname.js`, `location.js`, `review.js`, dan perakit `index.js`), dengan penyimpanan, fetch, waktu, dan geolokasi disuntikkan supaya bisa diuji di Node. UI-nya di `src/ui/` (`nicknameCard.js`, `locationCard.js`, `reviewForm.js`, `releaseSlot.js`). **Aturan kirim:** hanya host di `RELEASE.liveHosts` (`kamar-307.pages.dev`, sudah dipastikan saat deploy pertama) dan `RELEASE.itchHosts` (`html-classic.itch.zone`) yang boleh mengirim, dan lokasi hanya dari host live. Dari localhost, `file://`, alamat pratinjau Pages, saat offline, atau dengan `?debug` dalam bentuk apa pun tidak ada yang dikirim sama sekali. `?debug&rilis` hanya memaksa kartu lokasi tampil untuk diuji dan tetap tidak mengirim. Kunci penyimpanan terpisah dari simpanan permainan: `k307:device`, `k307:nickname` `{v, name, sent}`, `k307:location` (yes atau no), `k307:review`. Nama panggilan wajib sebelum Mulai dan Lanjutkan (kartu modal tanpa Batal, Esc dan klik latar tidak menutupnya), bisa diubah di Pengaturan, dan dikirim ulang tiap halaman dibuka sampai server menjawab 204. Trakteer dan Ko-fi hanya ada di Pengaturan, selalu berdua. Form review hanya di Pengaturan sesudah pemain pernah main, tidak di layar ending. Kartu lokasi tidak modal dan tidak mengambil fokus: muncul 15 detik setelah main dimulai, tersembunyi selama dialog cerita, adegan, panel, atau kartu nama terbuka, dan izin browser baru diminta setelah pemain menekan Boleh. Lihat `docs/roadmap.md`, bagian "Syarat sebelum rilis".
17. **Verifikasi tanpa alat browser.** Lingkungan pengembangan ini tidak punya akses ke alat browser, jadi `tools/smoke.mjs` mengendalikan Chrome headless lewat Chrome DevTools Protocol memakai Node 22 saja (tanpa paket). Ia memakai profil sementara sendiri, port acak, dan server statis sendiri, lalu mengirim klik dan tombol nyata, mengambil tangkapan layar ke `.scratch/smoke/` (tidak masuk git), dan memeriksa pemandangan, dialog, suara, panel, simpan dan muat, serta tata letak 360 piksel.

## Batasan yang diketahui

- Bab 1 sampai Bab 6 bisa dimainkan penuh, dari layar judul sampai salah satu dari empat ending (Kebenaran Terbuka, Keadilan Pahit, Hotel Menang, Ending Rahasia). Bab 6 punya Tahap A (rekaman terakhir, Twist 3, pesan terakhir Bima, antarmuka tuduhan) dan Tahap B (keputusan akhir di lobi, adegan pintu depan, layar ending). Semua isi Tahap B adalah usulan (keputusan 57 sampai 69, `docs/story-bible.md`).
- Tata letak HP dalam posisi mendatar (landscape) masih menggulir halaman, karena panggung dan narasi tidak muat bersamaan. Belum diperbaiki.
- Gambar adalah ilustrasi SVG sederhana untuk lima belas ruangan (Bab 6 tidak menambah ruangan, hanya mengubah keadaan lobi, ruang rekam, dan arsip bawah; termasuk pelat di dinding dan ruang rekam Bab 3, tangga servis, kantor Bu Ratna, gembok sandi, dan ruang utilitas Bab 4, serta pintu bawah, lorong bawah, pintu sel dengan tujuh pelat, sel Bima, dan arsip bawah Bab 5). Lobi berganti keadaan di Bab 4 (lift mati, tangga utama ditutup) dan Bab 5 (lampu padam, pintu depan berantai dari luar), Kamar 307 terasa kosong dan dingin di Bab 5. Cukup untuk menguji fondasi, belum matang secara visual.
- Kualitas suara belum dinilai oleh telinga manusia (lihat `docs/audio-design.md`), termasuk resep baru `dinding_bergeser` dan suara Maya di master M.W. 1 (Bab 3) serta suara perempuan muda di pita jalur 1 (`suara_ratna_rekaman`, Bab 4). Napas berat di belakang dan telepon yang berdering satu kali (Bab 5), suara Pak Hadi, suara Bu Ratna di kaset sapaan, dan suara anak di salinan rusak (Bab 6 Tahap A), serta `suara_maya_hidup`, rantai, sirene, nada modem, dan takaran hening total 6,5 detik lawan suara Maya (Bab 6 Tahap B) juga belum dinilai telinga.
- Linimasa dan tuduhan sudah punya UI (tab Linimasa dan tab Pembunuh Maya di Catatan Kasus, tombol bukan seret). Tuduhan terbuka mulai Bab 6, hasilnya hanya menyebut kekuatan (lemah, sedang, kuat, rapuh) dan tidak mengatakan benar atau salah. Ia terkunci begitu pemain menjawab keputusan akhir.
- Kamar 307 terdaftar di `lib/games.ts` milik laporan-game (1.12.0) dan host live `kamar-307.pages.dev` sudah pasti. Kiriman sungguhan dari host live sudah diuji 14 Des 2026 dengan perangkat uji `zztest...` (kunjungan, nama, dan review masuk; kartu lokasi tampil dan Tidak menutupnya). Izin lokasi sungguhan (Boleh) dan HP fisik belum diuji.

## Aturan pemilik yang berlaku

Tidak ada em dash atau en dash di mana pun (ada uji otomatis yang memeriksanya). Hanya aset gratis. Tidak ada deploy sebelum Fikar meminta. Folder game lain tidak disentuh. Lihat `docs/roadmap.md`.
