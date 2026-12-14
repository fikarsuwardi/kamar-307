# Kamar 307: Roadmap

Rencana bertahap. Tiap fase punya tujuan, isi, dan kriteria selesai yang bisa dicek. Kerjakan berurutan dan jangan menyelesaikan semuanya sekaligus.

## Status saat ini (14 Des 2026)

**Fase 0 (fondasi), Fase 2 (Bab 2), Fase 3 (Bab 3), Fase 4 (Bab 4), Fase 5 (Bab 5), dan Fase 6 (Bab 6, Tahap A dan Tahap B) selesai: game bisa dimainkan dari layar judul sampai salah satu dari empat ending. Fase 1 (Bab 1 matang) sebagian: potongan Bab 1 sudah bisa dimainkan, polesannya belum.** Versi 0.8.0: enam standar rilis Ciptasa sudah terpasang, tetapi tidak ada deploy: menunggu Fikar.

Yang sudah ada:

- Layar judul (Mulai, Lanjutkan bila ada simpanan, Pengaturan).
- Layar permainan dengan panggung, titik periksa, narasi, dialog bercabang, panel Bukti dan Catatan Kasus.
- Sistem adegan (ruangan, hotspot, varian menurut progres), dialog, bukti, reliabilitas, perbandingan, Catatan Kasus dengan kesimpulan yang bisa diubah dan riwayat revisi.
- Linimasa: struktur data, API, dan UI (tab Linimasa di Catatan Kasus, tombol Tambahkan, Naik, Turun, Lepas, jalan dengan sentuh dan keyboard sampai 360 piksel). Tuduhan: UI ada di Catatan Kasus mulai Bab 6 (radio tersangka, kotak centang bukti, kekuatan tuduhan, riwayat), tanpa membocorkan benar atau salah.
- Sistem audio: bus peristiwa, 35 resep sintesis Web Audio (termasuk enam suara rekaman berfilter pita tua), ambience per bab, suara acak bervariasi, suara arah, keheningan mendadak, teks suara.
- Kerangka enam bab. Bab 1 dimainkan penuh (tiga ruangan, lima bukti, satu keputusan, adegan malam pertama, akhir potongan).
- Bab 2, Tiga Belas Menit, dimainkan penuh: ruang arsip (ruangan keempat), buku tamu dengan tujuh nama dan nama kedelapan Bima, rekaman pertama 30 detik di mana suara Maya berubah menjadi suara yang terdengar seperti suara Nara, satu keputusan (hentikan pita atau biarkan sampai habis), lorong yang memanjang, Dimas yang menghindar, enam bukti baru (satu jebakan transkrip palsu), dan linimasa tujuh peristiwa. Kartu "Akhir potongan Bab 1" kini mengarah ke "Lanjut ke Bab 2", dan kartu akhir Bab 2 kini mengarah ke "Lanjut ke Bab 3".
- Bab 3, Dinding yang Berbicara, dimainkan penuh: pelat tujuh nama dengan teka-teki urutan paku (petunjuk bertingkat, bisa dengan sentuh dan keyboard), dinding Kamar 307 terbuka permanen, ruang rekam (ruangan kelima dan keenam: pelat di dinding dan ruang rekam), Twist 1 terungkap (ruang bukti buatan Maya, bukan kutukan), kaset yang sengaja dihapus ("Jangan biarkan Nara tahu."), suara mesin ketik dari dalam dinding, Bu Ratna, satu keputusan (menyerahkan atau menyimpan dan menyalin sendiri), delapan bukti baru (satu jebakan berita acara), kaset master yang membersihkan kontaminasi "Suara yang Berganti", peristiwa linimasa kedelapan. Kartu akhir Bab 2 kini mengarah ke "Lanjut ke Bab 3", dan kartu akhir Bab 3 ke "Lanjut ke Bab 4".
- Bab 4, Tamu yang Tidak Pernah Keluar, dimainkan penuh: lift berhenti total dan tangga utama gelap (jalan lewat tangga servis), Pak Hadi, wawancara Dimas dan Bu Ratna dengan dua versi malam kematian Maya (rute terbalik menurut keputusan Bab 1), surat ancaman Dimas, panggilan Bu Ratna ke polisi yang diputus (cetakan log PABX dan pita jalur 1), gembok sandi ruang utilitas (teka-teki dengan petunjuk bertingkat, sentuh dan keyboard), empat ruangan baru (tangga servis, kantor Bu Ratna, gembok sandi, ruang utilitas), delapan bukti baru dalam lima jenis (satu jebakan laporan polisi 2004), satu keputusan (percaya Bu Ratna atau Dimas, sekaligus siapa yang diberi tahu soal rekaman), dan tiga peristiwa linimasa baru (sebelas total). Kartu akhir Bab 4 kini mengarah ke "Lanjut ke Bab 5".
- Bab 5, Malam Ketujuh, dimainkan penuh: lobi gelap dan pintu depan terkunci dari luar, pintu besi di dasar tangga servis dengan dua gembok (kunci cadangan Bima dan kunci dari orang yang dipercaya di Bab 4, jalur Bu Ratna lewat dialog dan jalur Dimas lewat tiga percobaan), keheningan tiga detik dan napas berat di belakang, lorong bawah dengan enam ceruk dan papan daftar SELESAI, teka-teki pelat sel (tujuh pelat nama, petunjuk bertingkat, sentuh dan keyboard, aman disimpan di tengah), sel Bima dan telepon yang berdering satu kali, Bima hidup yang menolak menjelaskan mengapa ia di hotel ("Aku datang karena kamu yang memintaku.", pesan yang bukan dari Nara, Twist 2), arsip bawah opsional (buku besar Pak Arya, catatan perawat, foto Ratna 2003, telepon dinding bertanda 3), satu keputusan (`bawa_naik` atau `cari_rekaman`), delapan bukti baru (satu jebakan pesan palsu), tiga atau empat peristiwa linimasa baru (empat belas wajib, lima belas bila buku besar dibaca), lima ruangan baru, dan empat peristiwa audio baru yang hanya memakai resep lama (tetap 28 resep). Bab 5 berakhir di kartu "Akhir potongan Bab 5", yang kini mengarah ke "Lanjut ke Bab 6".
- Bab 6, Check-out, **Tahap A** bisa dimainkan (bagian pertama): lobi pukul 07.05 tanpa Dimas dan dengan jam dinding yang masih berhenti, Bima di sofa lobi (`bawa_naik`) atau hidup di balik palka lantai ruang rekam yang digembok dari atas (`cari_rekaman`), pesan terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu."), rekaman terakhir Maya (M.W. 5) di dua dek yang masih jalan, dengan keheningan 2,8 detik, bisikan Pak Hadi, kunci, pintu, dan dua bacaan Twist 3 (kaset asli bersambung "Bukan salahmu. Pulanglah ke ibumu.", salinan rusak terpotong dan disambung suara anak "Kamu yang membuka pintu."), keputusan ingatan (cerita atau simpan), pengakuan Pak Hadi dan gerendel pintu servis, modem jalur 3 dan pengakuan Bu Ratna, kaset sapaan malam (bukti suara) dan salah sebut "Nona" (bukti ucapan, jadi lima bukti Ratna-Maya lengkap), delapan bukti baru (satu jebakan salinan rusak), tujuh belas peristiwa linimasa, antarmuka tuduhan, dan kartu "Akhir potongan Bab 6 (bagian pertama)". Tiga resep baru (`suara_hadi_rekaman`, `suara_ratna_sekarang`, `jam_tik`), sembilan peristiwa audio baru, tidak ada ruangan baru (palka, jam lobi, dan meja resepsi hanya berganti keadaan), data murni `data/ending.js` untuk Tahap B.
- Simpanan versi 1 dari sebelum Bab 2, sebelum Bab 3, sebelum Bab 4, dan sebelum Bab 5 (tengah Bab 1, Bab 1 selesai, tengah Bab 2, akhir Bab 2 jalur hentikan dan biarkan, tengah Bab 3, akhir Bab 3 empat kombinasi, tengah Bab 4, akhir Bab 4 lima kombinasi) tetap bisa dimuat dan diteruskan tanpa migrasi (`SAVE_VERSION` tetap 1, keadaan teka-teki disimpan di flag). Diuji dengan dua puluh simpanan nyata di `test/fixtures/` (termasuk empat simpanan akhir Bab 5 dan satu di tengah Bab 5, direkam dari HEAD sebelum Bab 6 ada).
- Bab 6, Tahap B, dimainkan penuh: tombol "Temui Bu Ratna di lobi" sesudah Tahap A, Bu Ratna menunggu di lobi pukul 07.52 dengan kunci induk dan satu tawaran (hapus semua rekaman, pintu depan dan Bima keluar), empat keputusan akhir (`selamatkan_bima`, `sebar_bukti`, `hapus_rekaman`, `ungkap_masa_lalu`) di dua jalur Bima, tuduhan terkunci sesudah menjawab, sepuluh adegan pintu depan (hening total 6,5 detik lalu suara Maya "Sekarang kamu tahu."), empat ending dengan layar ending sendiri (gambar lobi, epilog, ringkasan, daftar ending, "Coba keputusan lain", "Kembali ke judul"), Pak Hadi membuka palka, Dimas dan polisi di luar, dan Pengakuan Maya di Ending Rahasia. Lihat `docs/story-bible.md` (keputusan 57 sampai 69).
- Simpan dan muat (`k307:` di localStorage, berversi), Pengaturan (volume, teks suara, kurangi gerakan, dan lainnya).
- Enam standar rilis Ciptasa (versi 0.8.0): pencatat kunjungan, nama panggilan wajib (kartu sebelum Mulai dan Lanjutkan, bisa diubah di Pengaturan), isi Pengaturan, Trakteer dan Ko-fi berdua, kartu lokasi opsional 15 detik setelah main, dan form review sesudah pernah main. Hanya host live dan itch.io yang boleh mengirim, tidak pernah dengan `?debug`. Lihat "Syarat sebelum rilis".
- Uji: `node --test` (398 tes, termasuk enam berkas `test/release.*.test.js` untuk standar rilis dan `test/bab6b.flow.test.js` dan `test/bab6b.compat.test.js`) dan `node tools/smoke.mjs` (559 pemeriksaan di Chrome headless dari layar judul sampai satu ending dengan klik dan tombol nyata, sekitar 7 menit; mode `--dari bab6b` 93 pemeriksaan; mode `--dari bab5` 347 pemeriksaan sampai satu ending; tiap mode diawali 47 pemeriksaan standar rilis; semuanya termasuk simpan lalu muat ulang di tengah teka-teki pelat, linimasa, rekaman 30 detik dan pita jalur 1 real-time, teks "null" atau "undefined" yang bocor ke layar, dan tata letak 360 piksel untuk semua ruangan).

Yang belum: izin lokasi sungguhan (Boleh) dan uji di HP fisik, penilaian suara oleh telinga manusia (termasuk tiga suara rekaman Bab 2, suara pita jalur 1 Bab 4, napas berat serta telepon sekali di Bab 5, suara Pak Hadi, sapaan malam, serta suara anak di Bab 6 Tahap A, dan `suara_maya_hidup`, rantai, sirene, nada modem, serta takaran hening total di Tahap B), polesan visual, tata letak HP mendatar, dan jawaban Fikar atas keputusan cerita (`docs/story-bible.md` bagian 11).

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

## Fase 4: Bab 4, Tamu yang Tidak Pernah Keluar (SELESAI, 13 Des 2026)

Tujuan: dua versi malam kematian Maya, surat ancaman Dimas, dan panggilan Bu Ratna ke polisi yang diputus.

- Lift berhenti total dan tangga utama gelap. Naik dan turun lewat tangga servis (gerendelnya dikenali tangan Nara tanpa penjelasan, benih Bab 6). Pak Hadi dikenalkan singkat dan netral (kunci berbenang merah, pintu bawah berantai yang tidak dibuka).
- Wawancara Dimas di meja resepsi dan Bu Ratna di kantornya, dua rute yang berlawanan menurut keputusan Bab 1 (`sabar` atau `ancam`, keputusan cerita 9 diwujudkan sebagai usulan). Dua versi malam yang sama, tidak ada yang menyebut pembunuhnya.
- Teka-teki gembok sandi pintu utilitas (kode 0313, tombol mengilap, petunjuk bertingkat, bisa dengan sentuh dan keyboard). Di baliknya: papan PABX, cetakan log, pita jalur 1 (suara perempuan muda yang terpotong), kunci cadangan Bima.
- Delapan bukti baru dalam lima jenis (surat, dokumen, kesaksian, rekaman, kunci), satu jebakan (laporan polisi 2004 palsu), surat Dimas Terverifikasi lewat dua sumber, kesaksian Dimas Terkontaminasi, satu bukti opsional (tulisan tangan Bu Ratna, petunjuk twist opsional 3). Tiga peristiwa linimasa baru (sebelas total).
- Keputusan: percaya Bu Ratna atau Dimas, sekaligus siapa yang diberi tahu tentang rekaman (flag `keputusan_percaya`). Perubahan nyata: lift mati, dan Dimas serta Bu Ratna memperlakukan Nara berbeda.
- Empat ruangan baru (tangga servis, kantor Bu Ratna, gembok sandi, ruang utilitas), lobi dan lorong berganti keadaan. Satu resep suara baru (`suara_ratna_rekaman`), empat peristiwa audio baru, dan empat campuran ruangan baru.

Kriteria selesai (terpenuhi): aturan bab terpenuhi (penemuan besar: surat Dimas dan panggilan yang diputus; event audio: `panggilan_terputus`; keputusan: percaya Bu Ratna atau Dimas; perubahan hotel: lift berhenti total), uji alur penuh Bab 4 untuk kedua keputusan dan kedua rute wawancara lulus, simpanan nyata dari sebelum Bab 4 (sepuluh simpanan) tetap bisa dilanjutkan, dan smoke test memainkan Bab 4 sampai akhir.

Yang sengaja tidak dijawab (menunggu Fikar): keputusan 1, 2, 3, 8, 12, 13. Keputusan baru dari bab ini ada di `docs/story-bible.md` bagian 11 (nomor 24 sampai 33, semuanya usulan), termasuk rencana lima bukti Ratna adalah Maya (nomor 32).

Yang disiapkan untuk Bab 5 dan 6: flag `keputusan_percaya`, `ratna_beri_akses`, `dimas_beri_kunci`, `tahu_pintu_bawah`, `hadi_ditanya_kunci`, kunci cadangan Bima (pintunya belum diketahui Nara, pintu bawah tanah berantai adalah calon utama), gerendel tangga servis yang dikenali tangan Nara (benih Bab 6), tulisan tangan Bu Ratna (bukti pertama dari lima). Kaset M.W. 5 tetap tidak diputar, pesan terakhir Bima tidak disentuh.

## Fase 5: Bab 5, Malam Ketujuh (SELESAI, 13 Des 2026)

Tujuan: ruang bawah tanah, Bima hidup, dan Twist 2 (pesan "dari Nara" yang bukan dari Nara).

- Pembuka di lobi pukul 05.52: lift berhenti di lantai yang tidak ada, lampu padam, pintu depan dikunci dari luar. Satu-satunya jalan adalah pintu besi di dasar tangga servis.
- Dua gembok: kunci cadangan Bima (Bab 4) dan kunci dari orang yang dipercaya di Bab 4 (jalur Bu Ratna: dialog, ia ikut dan menunggu di lorong; jalur Dimas: salinan kunci kakeknya, kaku, tiga percobaan, tanpa pengawasan, empat belas menit lebih lambat). Dua jalur sama-sama sampai ke Bab 5 yang sama.
- Turun: keheningan tiga detik, napas berat di belakang (`nara_dekati_bawah_tanah`), lorong bawah dengan enam ceruk barang enam tamu, papan nama SELESAI, pintu arsip, dan pintu sel ketujuh.
- Teka-teki pelat sel: tujuh pelat nama kuningan, jawabannya Gunawan (satu-satunya nama tanpa cap SELESAI di papan), tiga petunjuk bertingkat, sentuh dan keyboard, keadaan di flag sehingga simpan dan muat di tengah aman.
- Bima di sel, telepon berdering sekali (`nara_temukan_bima`). Ia menolak menjelaskan mengapa ia ada di hotel, lalu berkata "Aku datang karena kamu yang memintaku." dan menunjukkan pesan dari nomor lama Nara. Nara tidak pernah mengirimnya: riwayat ponselnya membuktikan itu (hanya "bukan dari Nara", pengirim tidak dijawab).
- Keputusan: `bawa_naik` (Bima ke lobi sekarang, kunci laci kelima tetap di lehernya) atau `cari_rekaman` (Nara menerima kunci laci, mengambil kaset M.W. 5 salinan rusak dari arsip bawah, dan menemukan sel kosong: Bima dibawa pergi lewat poros di balik sel, nasibnya tidak dipastikan).
- Arsip bawah (opsional): buku besar Pak Arya (Wiryo kurir kecil, twist opsional 2 dibuka; pemakaman "Ratna" dan gaji "Ratna", benang twist opsional 3 tidak dibuka), catatan perawat, foto Ratna 2003, telepon dinding bertanda 3 (petunjuk pengirim pesan, bukan jawaban).
- Delapan bukti baru (satu jebakan pesan palsu, satu Terkontaminasi permanen, beberapa Terverifikasi lewat dua sumber), tulisan tangan Bu Ratna dari Bab 4 naik ke Terverifikasi lewat buku besar. Linimasa menjadi empat belas peristiwa wajib dan satu opsional (lima belas).
- Lima ruangan baru (pintu bawah, lorong bawah, pintu sel, sel Bima, arsip bawah), lobi gelap dengan pintu depan berantai, Kamar 307 dingin, Dimas dan Pak Hadi dengan dialog Bab 5, Bu Ratna di lorong atau di kantornya. Empat peristiwa audio baru tanpa resep baru (tetap 28), lima campuran ruangan baru.
- Antarmuka tuduhan **belum**: data dan API sudah ada, tetapi tidak dibuka di Bab 5 (keputusan 1, 8, dan 13 sengaja tetap terbuka, jadi belum ada yang layak dituduhkan). Pindah ke Fase 6.

Kriteria selesai (terpenuhi): aturan bab terpenuhi (penemuan besar: ruang bawah tanah dan Bima hidup, pesan yang bukan dari Nara; event audio: napas berat dan telepon berdering sekali; keputusan: bawa naik atau cari rekaman; perubahan hotel: lobi gelap, pintu depan terkunci dari luar, Kamar 307 kosong), uji alur penuh Bab 5 untuk kedua jalur kunci dan kedua keputusan lulus (`test/bab5.flow.test.js`), simpanan nyata dari sebelum Bab 5 (lima simpanan akhir Bab 4 dan tengah Bab 4) tetap bisa dilanjutkan (`test/bab5.compat.test.js`), dan smoke test memainkan Bab 5 sampai akhir (kartu "Akhir potongan Bab 5").

Yang sengaja tidak dijawab (menunggu Fikar): keputusan 1, 2, 3, 8, 13 (12 dijawab sebagai usulan). Keputusan baru dari bab ini ada di `docs/story-bible.md` bagian 11 (nomor 34 sampai 43, semuanya usulan).

Yang disiapkan untuk Bab 6 (detail dan tabel jalur di `docs/story-bible.md`, bagian "Bab 5 yang bisa dimainkan"): `keputusan_bima`, `bima_naik`, `bima_hilang`, `punya_kunci_laci`, `m5_diambil`, `ratna_ikut`, `tahu_kusnadi_kurir`, `ev_buku_besar`, `ev_bekas_luka`, `ev_kaset_m5_rusak`. Rekaman terakhir ("Kamu yang membuka pintu itu"), suara anak, kaset M.W. 5, dan pesan terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu.") tidak dipakai di Bab 5. Dua benang Ratna-Maya yang masih kurang: suara (M.W. 5 melawan suara Bu Ratna) dan ucapan Pak Hadi.

## Fase 6: Bab 6, Check-out dan empat ending (Tahap A dan Tahap B SELESAI, 14 Des 2026)

**Tahap A (selesai):**

- Rekaman terakhir Maya, Nara kecil di luar pintu. Pintu masuknya mengikuti jalur Bab 5: `bawa_naik` (Bima di lobi, kunci laci kelima di lehernya, kembali ke arsip bawah bersama) atau `cari_rekaman` (salinan M.W. 5 yang rusak sudah di tangan Nara, nasib Bima diputuskan di sini).
- **Antarmuka tuduhan** di Catatan Kasus (selesai): radio untuk satu tersangka, kotak centang bukti, sedikitnya tiga bukti, kekuatan lemah, sedang, kuat, atau rapuh, bisa diubah kapan saja, tidak membocorkan benar atau salah. Penilaian `correct` disimpan untuk epilog Tahap B.
- Twist 3 dengan dua bacaan (selesai): kaset asli sebagai pembebasan, salinan rusak sebagai tuduhan, perbandingan membongkar salinan rusak sebagai Palsu. Jalur `serahkan` tidak punya pembanding (jebakan yang disengaja).
- Dua bukti Ratna-Maya yang tersisa (suara dan ucapan Pak Hadi) dan pesan terakhir Bima (selesai). Bima di kedua jalur (sofa lobi atau palka).
- Tahap A tidak mengungkap siapa Bu Ratna sebenarnya (dijaga tes). Keputusan 4, keputusan akhir, empat ending, dan "Sekarang kamu tahu." sengaja tidak ada.

Kriteria selesai Tahap A (terpenuhi): `test/bab6.flow.test.js` dan `test/bab6.compat.test.js` lulus (empat simpanan akhir Bab 5 sungguhan, simpanan di tengah Bab 5, dan simpanan lama dari Bab 4 sampai Bab 1 sampai akhir Tahap A), smoke `--dari bab6` lulus untuk keempat kombinasi, dan satu run penuh dari awal sampai kartu akhir bagian pertama Bab 6.

**Tahap B (selesai, 14 Des 2026):**

- Peristiwa audio `nara_hampir_keluar`: semua suara berhenti total 6,5 detik di adegan pintu depan, lalu `ending_maya` ("Sekarang kamu tahu.") sesudah hening. Hening total kini juga meredam ambience dan efek, dan `suara_maya_hidup` dipakai di Ending Rahasia.
- Keputusan akhir: empat pilihan (`selamatkan_bima`, `sebar_bukti`, `hapus_rekaman`, `ungkap_masa_lalu`), dengan jalan sesuai jalur Bima (sepuluh urutan). Pemetaan `endingFor` (keputusan 56) tidak berubah dan dipakai `Game.decide`. Tuduhan terkunci sesudah menjawab.
- Empat ending dengan epilog yang disusun dari keputusan, jalur Bima, ingatan, tuduhan terakhir, dan Twist 3 (`data/epilog.js`), termasuk Ending Rahasia (Maya hidup sebagai Bu Ratna, hanya terungkap di ending itu).
- Layar ending: gambar lobi per ending, epilog, ringkasan, daftar ending yang sudah ditemukan (`k307:endings`), "Coba keputusan lain" (`k307:rewind`), dan "Kembali ke judul". Aksesibel: dialog modal, fokus ke judul, Escape tidak menutup, gerak dikurangi, tombol 44 piksel di 360 piksel.
- Membuka palka Bima di jalur `cari_rekaman`: Pak Hadi memegang kuncinya (keputusan 59, usulan). Alasan terdalam Bu Ratna (keputusan 45) hanya diungkap di Ending Rahasia.

Kriteria selesai Tahap B (terpenuhi): `test/bab6b.flow.test.js` (empat keputusan di empat simpanan akhir Tahap A sungguhan, varian bukti lemah, Ending Rahasia dan kegagalannya, penjaga konsistensi) dan `test/bab6b.compat.test.js` (simpanan Tahap A, tengah Tahap A, dan akhir Bab 5 tetap berlanjut sampai ending) lulus, smoke `--dari bab6b` lulus untuk setiap ending, dan satu run penuh dari layar judul sampai ending lulus. Lihat bagian "Hasil uji Tahap B" di bawah.

**Hasil uji Tahap B (14 Des 2026).** `node --test` 320 tes lulus. Smoke `--dari bab6b` lulus untuk keempat keputusan di kedua jalur Bima, varian lima bukti, bukti lemah, dan `ungkap_masa_lalu` yang gagal (45 sampai 46 pemeriksaan per putaran), "Coba keputusan lain" dengan tombol lewati (69 pemeriksaan), dan `--dari bab6` sampai ending (232 pemeriksaan). Putaran penuh dari layar judul sampai Kebenaran Terbuka: 512 pemeriksaan, sekitar 63 menit (satu pemeriksaan gerak dikurangi sempat gagal karena alat uji, bukan game, lalu diperbaiki dan diuji ulang). Mode baru: `node tools/smoke.mjs --dari bab6b --ending <selamatkan_bima|sebar_bukti|hapus_rekaman|ungkap_masa_lalu>` dengan pilihan `--cari-rekaman`, `--serahkan`, `--lima-bukti`, `--bukti-lemah`, `--lewati`, `--ulang <keputusan>`, dan `--lebar 360`.

**Hasil uji standar rilis (14 Des 2026, versi 0.8.0).** `node --test` 398 tes lulus (77 tes baru untuk lingkungan kirim, kunjungan, nama panggilan, lokasi, review, dan perakit, termasuk 27 simpanan nyata yang tetap termuat sama persis sesudah nama disimpan). `node --check` semua berkas lulus. Smoke: `--solo-rilis` 51 lulus 0 gagal, `--dari bab6b` 93 lulus 0 gagal, `--dari bab5` 347 lulus 0 gagal, putaran penuh dari layar judul 559 lulus 0 gagal (6 menit 33 detik dari layar judul sampai Kebenaran Terbuka; dulu sekitar 63 menit karena tab uji berstatus hidden sehingga timer dibatasi, lihat perbaikan berikut). Perbaikan alat uji yang ikut: `key()` di smoke tidak lagi mengirim `nativeVirtualKeyCode`, karena di macOS kode 27 membuka tab `chrome://settings/help` yang membuat halaman uji berstatus hidden dan peristiwa `close` pada dialog tidak pernah dikirim. **Belum bisa diuji:** kiriman sungguhan ke laporan-game (kunjungan, nama, lokasi, review) dari host live, karena dari komputer pengembang tidak ada yang boleh keluar dan laporan-game tidak boleh disentuh. Alur kirim hanya diuji dengan fetch palsu (isi, titik akhir, status 204 dan 429 dan galat, batas waktu) dan dengan bukti bahwa di localhost, dengan `?debug`, dan saat offline tidak ada permintaan yang keluar. Juga belum: HP sungguhan (hanya emulasi 360 piksel), dan izin lokasi browser yang sungguhan (Boleh tidak dicoba, karena akan meminta izin dan mengirim).

**Sisa untuk Fikar:** setujui atau ubah keputusan 57 sampai 69 (urutan kepentingan ada di akhir `docs/story-bible.md`), dengarkan semua suara Tahap B memakai headphone, lalu minta deploy (Fase 8). Standar rilis Ciptasa sudah terpasang di 0.8.0.

## Fase 7: Polesan

- Visual: ilustrasi untuk setiap ruangan baru, animasi halus (tanpa jumpscare).
- Audio: penilaian dengan telinga, perbaikan resep, keseimbangan volume antarsuara.
- Aksesibilitas: uji pembaca layar, kontras, mode teks besar di semua panel.
- Pengujian bermain (playtest) oleh orang lain, penyeimbangan kesulitan bukti.
- Performa di HP kelas bawah.

## Fase 8: Rilis (HANYA setelah Fikar memintanya)

Deploy hanya bila Fikar sendiri memintanya. Deploy pertama ke Cloudflare Pages 14 Des 2026 atas permintaan Fikar (versi 0.8.0, https://kamar-307.pages.dev/), setelah Kamar 307 didaftarkan di laporan-game 1.12.0 lebih dulu. Hari yang sama juga dipasang di https://fikarsuwardi.itch.io/kamar-307 (zip dari commit yang sama, lihat `itch/page.md`) dan sebagai kartu keenam di https://ciptasa.com/game/. Setiap rilis baru: deploy Pages, lalu ganti zip di itch.io. Yang diunggah hanya berkas yang dipakai game (`index.html`, `src`, `data`, `story`, `audio`) dari commit, tanpa `docs`, `test`, `tools`, dan `.claude`:

```bash
D=<folder kosong>; git archive HEAD index.html src data story audio | tar -x -C "$D"
cd /tmp && "$W" pages deploy "$D" --project-name kamar-307 --branch main --commit-dirty=true
```

`$W` adalah Wrangler di `reseller/worker/node_modules/.bin/wrangler` (lihat `CLAUDE.md` laporan-game). Proyek Pages sudah ada, jadi jangan pakai `--force`.

## Syarat sebelum rilis

Enam standar game baru Ciptasa. Wajib ada **sebelum deploy pertama**. Semuanya sudah terpasang di versi 0.8.0 (contoh implementasi yang diikuti, dan tidak diubah, ada di `the-last-shift` dan `warung-gosip`). Aturan kirim yang berlaku untuk semuanya: hanya host live dan itch.io yang boleh mengirim, tidak pernah dengan `?debug`, saat offline, atau dari localhost dan alamat pratinjau.

| No | Standar | Status | Keterangan |
|---|---|---|---|
| 1 | Pencatat kunjungan ke laporan-game plus satu kalimat pemberitahuan di Pengaturan | **Sudah** | `src/release/visit.js`: satu kunjungan tiap halaman dibuka lewat `sendBeacon` (cadangan `fetch` no-cors), id perangkat acak di `k307:device`. Kalimat pemberitahuan di Pengaturan |
| 2 | Nama panggilan wajib 2 sampai 20 karakter sebelum main, dikirim ke laporan-game, tanpa merusak progres | **Sudah** | `src/release/nickname.js`, `src/ui/nicknameCard.js`. Kartu wajib sebelum Mulai dan sebelum Lanjutkan bila belum ada nama, nama di kunci sendiri `k307:nickname` (semua simpanan di `test/fixtures` tetap termuat sama persis), bisa diubah di Pengaturan, dikirim ulang tiap halaman dibuka sampai 204 |
| 3 | Menu Pengaturan yang bisa dibuka dari layar judul dan saat main | **Sudah** | Isinya kini nama panggilan, dukungan, review, dan pencatatan (`src/ui/releaseSlot.js`) |
| 4 | Tombol Trakteer (https://trakteer.id/fikarsuwardi/tip) dan Ko-fi (https://ko-fi.com/freebenchtools/tip/) selalu berdua | **Sudah** | Satu kalimat dan dua tautan biasa (`target="_blank"`, `rel="noopener noreferrer"`), hanya di Pengaturan, tanpa pop-up dan tidak di layar ending |
| 5 | Kartu lokasi izin opsional, 15 detik setelah main dimulai, tidak tampil di itch.io | **Sudah** | `src/release/location.js`, `src/ui/locationCard.js`. Tidak modal, tidak mengambil fokus, tersembunyi selama dialog atau kartu nama terbuka, izin browser baru diminta setelah Boleh, koordinat dibulatkan 2 desimal, jawaban di `k307:location` |
| 6 | Form review di Pengaturan setelah pernah main | **Sudah** | `src/release/review.js`, `src/ui/reviewForm.js`. Skor 1 sampai 10 wajib, teks maksimal 1000, nama maksimal 30 (boleh anonim), kolom jebakan `website`, satu review per perangkat (kirim ulang mengganti), terakhir di `k307:review` |

**Dikerjakan saat deploy pertama (14 Des 2026, selesai):** (a) `kamar-307` terdaftar di `lib/games.ts` laporan-game 1.12.0, dan laporan-game dideploy lebih dulu. (b) Host live `kamar-307.pages.dev` sama dengan `RELEASE.liveHosts`. `RELEASE.itchHosts` tetap `html-classic.itch.zone` untuk nanti. (c) Dari host live, satu kunjungan, satu nama, dan satu review dengan perangkat uji `zztest...` masuk ke database laporan-game (baris uji tidak dihitung di laporan). Kartu lokasi tampil dan Tidak menutupnya; Boleh dengan izin sungguhan belum diuji.

### Cara kerja dan cara mematikan satu fitur rilis

1. Saklar ada di `data/release.js`: `RELEASE.enabled` mematikan semuanya (kartu, slot, dan pengiriman), dan tiap fitur punya flag sendiri di `RELEASE.features`. Perakitnya `src/release/index.js` dipakai `src/main.js` dan `src/ui/app.js`.
2. CSP di `index.html` sudah `connect-src 'self' https://laporan-game.pages.dev`. `test/content.test.js` memeriksanya persis dan menolak alamat luar lain selain laporan-game, Trakteer, dan Ko-fi.
3. Host yang boleh mengirim ada di `RELEASE.liveHosts` dan `RELEASE.itchHosts`. Untuk mencoba kartu lokasi tanpa deploy: buka `index.html?debug&rilis` di server lokal. Kartu muncul tetapi tidak ada yang dikirim.
4. `node tools/smoke.mjs --solo-rilis` menjalankan hanya pemeriksaan standar rilis di Chrome headless (sekitar 100 detik). Pemeriksaan yang sama juga jalan di awal tiap mode smoke lain.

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
