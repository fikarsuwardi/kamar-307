# Kamar 307: Roadmap

Rencana bertahap. Tiap fase punya tujuan, isi, dan kriteria selesai yang bisa dicek. Kerjakan berurutan dan jangan menyelesaikan semuanya sekaligus.

## Status saat ini (13 Des 2026)

**Fase 0 (fondasi), Fase 2 (Bab 2), dan Fase 3 (Bab 3) selesai. Fase 1 (Bab 1 matang) sebagian: potongan Bab 1 sudah bisa dimainkan, polesannya belum.** Versi 0.3.0.

Yang sudah ada:

- Layar judul (Mulai, Lanjutkan bila ada simpanan, Pengaturan).
- Layar permainan dengan panggung, titik periksa, narasi, dialog bercabang, panel Bukti dan Catatan Kasus.
- Sistem adegan (ruangan, hotspot, varian menurut progres), dialog, bukti, reliabilitas, perbandingan, Catatan Kasus dengan kesimpulan yang bisa diubah dan riwayat revisi.
- Linimasa: struktur data, API, dan UI (tab Linimasa di Catatan Kasus, tombol Tambahkan, Naik, Turun, Lepas, jalan dengan sentuh dan keyboard sampai 360 piksel). Tuduhan: API siap, UI belum.
- Sistem audio: bus peristiwa, 27 resep sintesis Web Audio (termasuk tiga suara rekaman berfilter pita tua), ambience per bab, suara acak bervariasi, suara arah, keheningan mendadak, teks suara.
- Kerangka enam bab. Bab 1 dimainkan penuh (tiga ruangan, lima bukti, satu keputusan, adegan malam pertama, akhir potongan).
- Bab 2, Tiga Belas Menit, dimainkan penuh: ruang arsip (ruangan keempat), buku tamu dengan tujuh nama dan nama kedelapan Bima, rekaman pertama 30 detik di mana suara Maya berubah menjadi suara yang terdengar seperti suara Nara, satu keputusan (hentikan pita atau biarkan sampai habis), lorong yang memanjang, Dimas yang menghindar, enam bukti baru (satu jebakan transkrip palsu), dan linimasa tujuh peristiwa. Kartu "Akhir potongan Bab 1" kini mengarah ke "Lanjut ke Bab 2", dan Bab 2 berakhir di kartu "Akhir potongan Bab 2" (Bab 3 belum bisa dimainkan).
- Bab 3, Dinding yang Berbicara, dimainkan penuh: pelat tujuh nama dengan teka-teki urutan paku (petunjuk bertingkat, bisa dengan sentuh dan keyboard), dinding Kamar 307 terbuka permanen, ruang rekam (ruangan kelima dan keenam: pelat di dinding dan ruang rekam), Twist 1 terungkap (ruang bukti buatan Maya, bukan kutukan), kaset yang sengaja dihapus ("Jangan biarkan Nara tahu."), suara mesin ketik dari dalam dinding, Bu Ratna, satu keputusan (menyerahkan atau menyimpan dan menyalin sendiri), delapan bukti baru (satu jebakan berita acara), kaset master yang membersihkan kontaminasi "Suara yang Berganti", peristiwa linimasa kedelapan. Kartu akhir Bab 2 kini mengarah ke "Lanjut ke Bab 3", dan Bab 3 berakhir di kartu "Akhir potongan Bab 3" (Bab 4 belum bisa dimainkan).
- Simpanan versi 1 dari sebelum Bab 2 dan sebelum Bab 3 (tengah Bab 1, Bab 1 selesai, tengah Bab 2, akhir Bab 2 jalur hentikan dan biarkan) tetap bisa dimuat dan diteruskan tanpa migrasi (`SAVE_VERSION` tetap 1, keadaan teka-teki disimpan di flag). Diuji dengan lima simpanan nyata di `test/fixtures/`.
- Simpan dan muat (`k307:` di localStorage, berversi), Pengaturan (volume, teks suara, kurangi gerakan, dan lainnya).
- Uji: `node --test` (133 tes) dan `node tools/smoke.mjs` (187 pemeriksaan di Chrome headless sampai akhir Bab 3 dengan klik dan tombol nyata, mode `--dari bab3` 88 pemeriksaan, termasuk linimasa, rekaman 30 detik real-time, teks "null" atau "undefined" yang bocor ke layar, dan tata letak 360 piksel).

Yang belum: Bab 4 sampai 6, UI tuduhan, standar rilis Ciptasa, penilaian suara oleh telinga manusia (termasuk tiga suara rekaman Bab 2 yang baru), polesan visual, tata letak HP mendatar, dan jawaban Fikar atas keputusan cerita (`docs/story-bible.md` bagian 11).

## Fase 0: Fondasi (SELESAI)

Tujuan: arsitektur yang kuat dan teruji sebelum konten.

- Struktur proyek, dokumentasi, uji.
- Inti murni (adegan, dialog, bukti, catatan kasus, simpan, progres).
- Mesin audio dan peta peristiwa.
- UI dasar yang aksesibel.
- Bab 1 sebagai potongan vertikal yang membuktikan semuanya bekerja bersama.

Kriteria selesai (terpenuhi): potongan Bab 1 bisa dimainkan dari judul sampai akhir potongan dengan mouse, sentuh, dan keyboard. Tidak ada galat konsol. Seluruh uji lulus.

## Fase 1: Bab 1 matang

Tujuan: Bab 1 menjadi bab yang bisa dipamerkan.

- Tanam benih jejak Bima (lukisan miring, ruang utilitas sudah ada sebagai titik periksa) dan buat teksnya mengarah ke Bab 2.
- Perluas pilihan Dimas (membujuk atau menekan) supaya terasa di Bab 4 (flag sudah disimpan).
- Polesan visual tiga ruangan dan layar judul.
- Telinga manusia: Fikar mendengarkan semua resep dengan headphone dan menandai yang perlu diubah.
- Perbaiki tata letak HP mendatar.

Kriteria selesai: tiga orang yang belum pernah melihat game ini menyelesaikan Bab 1 tanpa bantuan, dan tidak ada yang tersangkut.

## Fase 2: Bab 2, Tiga Belas Menit (SELESAI, 13 Des 2026)

Tujuan: buku tamu, tujuh nama, nama kedelapan Bima, rekaman pertama.

- Ruangan baru: ruang arsip di balik pintu ARSIP di lobi (terkunci sampai kunci diambil dari laci meja resepsionis).
- Bukti baru: buku tamu, kertas dari balik lukisan (jejak Bima, 307 > 300), rekaman pertama, suara yang berganti, transkrip rekaman (jebakan), ujung pita (hanya bila pita dibiarkan habis).
- Bukti yang saling bertentangan: transkrip palsu terbongkar dengan membandingkannya dengan rekaman. Buku tamu Terverifikasi lewat dua sumber (berkas polisi dan kertas lukisan) dan bertentangan dengan register. Rekaman tunggal tetap Tidak stabil.
- Rekaman pertama: suara Maya berubah menjadi suara yang terdengar seperti suara Nara, disintesis Web Audio (tanpa berkas audio).
- **Antarmuka linimasa** (tab di Catatan Kasus, tanpa seret).
- Event audio khas: halaman dibalik di belakang pemain, bisikan Maya, keheningan 2,5 detik sebelum suara berubah, suara pita berputar mundur yang tidak dijelaskan.

Kriteria selesai (terpenuhi): aturan bab terpenuhi (penemuan besar: buku tamu; event audio; keputusan: hentikan atau biarkan; perubahan hotel: lorong memanjang dan Dimas menghindar), uji alur penuh Bab 2 lulus, dan smoke test memainkan Bab 2 sampai akhir.

Yang sengaja ditunda ke Bab 3: kaset bersih yang akan membersihkan status Terkontaminasi pada "Suara yang Berganti"; kelanjutan flag `pita_macet`, `pita_terpotong`, `nara_goyah`; jawaban keputusan cerita 8 (siapa penyunting kaset) dan 13 (suara Nara dewasa atau anak).

## Fase 3: Bab 3, Dinding yang Berbicara (SELESAI, 13 Des 2026)

Tujuan: panel dinding terbuka, ruang rekam, Twist 1.

- Pelat kuningan di balik kertas dinding Kamar 307 dengan tujuh paku dan tujuh nama. **Teka-teki yang adil**: urutannya bisa disimpulkan dari buku tamu (panel Bukti) dan suara dinding Bab 1, ada petunjuk bertingkat (meraba tepi pelat), salah menekan mengembalikan semuanya ke awal tanpa hukuman lain, bisa dengan sentuh dan keyboard.
- Panel dinding Kamar 307 terbuka permanen. Lampu lorong berkedip tidak teratur (tidak lebih dari tiga redup per detik, hampir diam bila "Kurangi gerakan" aktif).
- Ruang rekam: mikrofon, rak kaset M.W., foto, meja kerja, buku catatan Maya, lemari berkas. Twist 1 terungkap: Kamar 307 ruang bukti buatan Maya, bukan kutukan.
- Satu kaset sengaja dihapus ("Jangan biarkan Nara tahu."). Event audio khas: mesin ketik dari dalam dinding.
- Bu Ratna muncul di ambang pintu setelah semua diperiksa. Keputusan: menyerahkan semuanya ke Bu Ratna atau menyimpan dan menyalin sendiri (flag `keputusan_salinan`, menentukan bacaan "Kamu yang membuka pintu itu" di Bab 6).
- Delapan bukti baru, satu jebakan (berita acara 1998), satu Terverifikasi lewat dua sumber (ruang rekam). Kaset master (hanya bila menyalin) membersihkan kontaminasi "Suara yang Berganti" lewat `clearedBy`. Peristiwa linimasa kedelapan.

Kriteria selesai (terpenuhi): aturan bab terpenuhi (penemuan besar: ruang rekam; event audio: mesin ketik; keputusan: serahkan atau salin; perubahan hotel: dinding terbuka dan lorong berkedip), uji alur penuh Bab 3 untuk kedua keputusan lulus, simpanan nyata dari sebelum Bab 3 tetap bisa dilanjutkan, dan smoke test memainkan Bab 3 sampai akhir.

Yang sengaja tidak dijawab (menunggu Fikar): keputusan 1, 2, 3, 8, 12, 13. Keputusan baru dari bab ini ada di `docs/story-bible.md` bagian 11 (nomor 14 sampai 23, semuanya usulan).

Yang sengaja dibiarkan untuk Bab 4 sampai 6: kunci cadangan di ruang utilitas dan pesan terakhir Bima, kaset M.W. 2 sampai 5 yang tidak diputar (M.W. 5 = rekaman terakhir, untuk Bab 6), dua twist opsional yang menyangkut Bu Ratna.

## Fase 4: Bab 4, Tamu yang Tidak Pernah Keluar

- Dialog wawancara Bu Ratna dan Dimas dengan dua versi malam kematian Maya.
- Surat ancaman Dimas, catatan panggilan Bu Ratna yang diputus.
- Sistem membandingkan kesaksian (kesaksian sebagai jenis bukti yang gampang terkontaminasi).
- Perubahan: lift berhenti, hubungan dengan Dimas dan Bu Ratna mengikuti pilihan.

## Fase 5: Bab 5, Malam Ketujuh

- Ruang bawah tanah, Bima hidup, Pak Hadi.
- Twist 2: pesan palsu.
- **Antarmuka tuduhan** (data dan API sudah ada).
- Keputusan: membawa Bima naik sekarang atau mencari rekaman terakhir dulu.

## Fase 6: Bab 6, Check-out dan empat ending

- Rekaman terakhir Maya, Nara kecil di luar pintu.
- Twist 3 dengan dua bacaan.
- Empat pilihan akhir dan empat ending, termasuk ending rahasia.
- Layar akhir yang merangkum bukti, kesimpulan, dan seberapa benar kesimpulan pemain dibanding kebenaran.

## Fase 7: Polesan

- Visual: ilustrasi untuk setiap ruangan baru, animasi halus (tanpa jumpscare).
- Audio: penilaian dengan telinga, perbaikan resep, keseimbangan volume antarsuara.
- Aksesibilitas: uji pembaca layar, kontras, mode teks besar di semua panel.
- Pengujian bermain (playtest) oleh orang lain, penyeimbangan kesulitan bukti.
- Performa di HP kelas bawah.

## Fase 8: Rilis (HANYA setelah Fikar memintanya)

Tidak ada deploy ke Cloudflare Pages, itch.io, Firebase, atau lainnya sebelum Fikar sendiri memintanya. Sebelum deploy pertama, seluruh bagian "Syarat sebelum rilis" di bawah wajib selesai.

## Syarat sebelum rilis

Enam standar game baru Ciptasa. Wajib ada **sebelum deploy pertama**. Di tahap fondasi hanya tempatnya yang disiapkan, dan tidak ada tombol palsu yang tampil. Contoh implementasi bisa dibaca (jangan diubah) di folder `the-last-shift` dan `warung-gosip`.

| No | Standar | Status | Rencana |
|---|---|---|---|
| 1 | Pencatat kunjungan ke laporan-game plus satu kalimat pemberitahuan di Pengaturan | Belum | Modul di `src/release/`, kirim kunjungan satu kali per sesi, kalimat pemberitahuan di slot Pengaturan |
| 2 | Nama panggilan wajib 2 sampai 20 karakter sebelum main, dikirim ke laporan-game, tanpa merusak progres | Belum | Kartu nama sebelum permainan baru. Pemain yang sudah punya simpanan tidak dihapus progresnya, hanya diminta nama saat lanjut. Kunci `k307:nickname` sudah dicadangkan |
| 3 | Menu Pengaturan yang bisa dibuka dari layar judul dan saat main | **Sudah ada** | Tombol Pengaturan di judul dan di bilah atas permainan |
| 4 | Tombol Trakteer (https://trakteer.id/fikarsuwardi/tip) dan Ko-fi (https://ko-fi.com/freebenchtools/tip/) selalu berdua | Belum | Tautan biasa (`<a>`) yang membuka tab baru, di slot Pengaturan dan di layar akhir. Tautan sudah ada di `data/release.js` |
| 5 | Kartu lokasi izin opsional, 15 detik setelah main dimulai, tidak tampil di itch.io | Belum | Kartu yang bisa ditolak, tidak mengganggu adegan. Deteksi itch.io lewat `RELEASE.itchHosts`. Kunci `k307:location` dicadangkan |
| 6 | Form review di Pengaturan setelah pernah main | Belum | Hanya tampil bila ada progres. Kunci `k307:review` dicadangkan |

### Cara mengaktifkan satu fitur rilis nanti

1. Tulis modul di `src/release/` (belum ada). Pola mengikuti `the-last-shift` dan `warung-gosip`.
2. Ubah `RELEASE.enabled` dan flag fiturnya di `data/release.js`.
3. **Ubah CSP di `index.html`**: `connect-src 'self'` perlu diperluas ke `https://laporan-game.pages.dev` untuk standar 1, 2, 5, dan 6. Tanpa ini browser akan menolak permintaannya. Uji `test/content.test.js` sengaja memeriksa bahwa CSP saat ini hanya `'self'` dan tidak ada tautan luar selain Trakteer dan Ko-fi, jadi ubah uji itu bersamaan.
4. Tambahkan komponen ke slot di panel Pengaturan (`src/ui/settingsPanel.js` memanggil `renderReleaseSlot`).
5. Isi `RELEASE.liveHosts` dengan host situs live setelah Fikar meminta deploy, supaya kunjungan lokal tidak ikut tercatat.
6. Jalankan ulang `node --test` dan `node tools/smoke.mjs`. Smoke test sebaiknya diperluas untuk memeriksa tombol Trakteer dan Ko-fi (selalu berdua, `target="_blank"`, `rel="noopener noreferrer"`).

### Syarat lain sebelum rilis

- Semua enam bab selesai dan lolos uji alur.
- Fikar sudah menjawab bagian "Keputusan yang menunggu Fikar" di `docs/story-bible.md`.
- Penilaian suara oleh telinga manusia dengan headphone sudah dilakukan.
- Seluruh `node --test`, `node --check` pada semua berkas `.js`, dan `node tools/smoke.mjs` lulus.
- Tidak ada em dash atau en dash di proyek (uji otomatis ada).
- Aset luar (bila ada) berlisensi CC0, dicatat lisensinya, dan sudah disetujui Fikar sebelum diunduh.

## Aturan tetap pemilik (Fikar, Cipta Asa Digital)

- Tidak pernah memakai em dash atau en dash (U+2014 dan U+2013) di mana pun: kode, komentar, dokumen, teks game, pesan commit. Pakai koma, titik dua, titik, atau kurung. Rentang ditulis dengan "sampai". Tanda hubung biasa di dalam kata tetap boleh. Judul bab memakai titik dua ("Bab 1: Check-in").
- Gratis saja. Audio disintesis dengan Web Audio, tanpa berkas audio unduhan. Aset luar (gambar, suara, font, paket npm): utamakan CC0, catat lisensi, minta persetujuan Fikar sebelum mengunduh.
- Tidak menyentuh folder game lain: rumah-terakhir, the-last-shift, tanah-sunyi, dont-spill-the-coffee, warung-gosip. Membaca untuk contoh boleh.
- Tidak menyalin cerita atau tokoh Rumah Terakhir. Bima Prameswari berasal dari brief Fikar.
- Tidak deploy ke mana pun sebelum Fikar meminta.
- Pesan commit Bahasa Indonesia, diakhiri baris `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Tidak menambah subplot di luar empat misteri inti.
