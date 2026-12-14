# Kamar 307: Roadmap

Rencana bertahap. Tiap fase punya tujuan, isi, dan kriteria selesai yang bisa dicek. Kerjakan berurutan dan jangan menyelesaikan semuanya sekaligus.

## Status saat ini (14 Des 2026)

**Fase 0 (fondasi), Fase 2 (Bab 2), Fase 3 (Bab 3), Fase 4 (Bab 4), Fase 5 (Bab 5), dan Fase 6 (Bab 6, Tahap A dan Tahap B) selesai: game bisa dimainkan dari layar judul sampai salah satu dari empat ending. Fase 1 (Bab 1 matang) sebagian: potongan Bab 1 sudah bisa dimainkan, polesannya belum.** Versi 0.7.0. Standar rilis Ciptasa belum dipasang dan tidak ada deploy: menunggu Fikar.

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
- Uji: `node --test` (320 tes, termasuk `test/bab6b.flow.test.js` dan `test/bab6b.compat.test.js`) dan `node tools/smoke.mjs` (512 pemeriksaan di Chrome headless dari layar judul sampai satu ending dengan klik dan tombol nyata, sekitar 63 menit; mode `--dari bab6` 174 sampai 181 pemeriksaan untuk keempat kombinasi `keputusan_bima` dan `keputusan_salinan`; mode `--dari bab5` sekitar 153 pemeriksaan untuk jalur Bu Ratna dan `bawa_naik`, 154 untuk jalur Dimas, ancam, dan `cari_rekaman`, termasuk simpan lalu muat ulang di tengah teka-teki pelat, linimasa, rekaman 30 detik dan pita jalur 1 real-time, teks "null" atau "undefined" yang bocor ke layar, dan tata letak 360 piksel untuk semua ruangan).

Yang belum: standar rilis Ciptasa, penilaian suara oleh telinga manusia (termasuk tiga suara rekaman Bab 2, suara pita jalur 1 Bab 4, napas berat serta telepon sekali di Bab 5, suara Pak Hadi, sapaan malam, serta suara anak di Bab 6 Tahap A, dan `suara_maya_hidup`, rantai, sirene, nada modem, serta takaran hening total di Tahap B), polesan visual, tata letak HP mendatar, dan jawaban Fikar atas keputusan cerita (`docs/story-bible.md` bagian 11).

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

**Sisa untuk Fikar:** setujui atau ubah keputusan 57 sampai 69 (urutan kepentingan ada di akhir `docs/story-bible.md`), dengarkan semua suara Tahap B memakai headphone, lalu pasang standar rilis Ciptasa (Fase 8) sebelum deploy.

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
