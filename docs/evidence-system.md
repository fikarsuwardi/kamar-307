# Kamar 307: Sistem Bukti

Kode: `src/core/evidence.js` (murni, tanpa DOM). Data bukti: `story/bab1/evidence.js` sampai `story/bab6/evidence.js`. Uji: `test/evidence.test.js`, `test/chapter1.flow.test.js`, `test/bab2.flow.test.js`, `test/bab3.flow.test.js`, `test/bab4.flow.test.js`, `test/bab5.flow.test.js`, `test/bab6.flow.test.js`, `test/bab6.compat.test.js`.

## Prinsip

Brief mensyaratkan tingkat reliabilitas ini:

| Status | Arti untuk pemain | Cara kerja di kode |
|---|---|---|
| Terverifikasi | Didukung dua bukti atau lebih | Paling sedikit **dua sumber independen** yang sudah dibandingkan pemain dan saling mendukung |
| Tidak stabil | Hanya berasal dari satu rekaman | Kurang dari dua sumber pendukung. Ini status awal bukti biasa |
| Terkontaminasi | Dipengaruhi ingatan, ketakutan, atau manipulasi | Bawaan (`taint`). Bisa dibersihkan bila bukti tertentu (`clearedBy`) sudah dimiliki |
| Palsu | Sengaja dibuat menyesatkan | Bawaan tersembunyi (`nature: 'fake'`), tetapi **baru tampil Palsu setelah terbongkar** |

Status bukan label tetap. Setiap kali pemain menemukan atau membandingkan bukti, semua status dihitung ulang (`refreshStatuses`) dan perubahannya diumumkan: toast "Status berubah: ..." dan entri otomatis di Catatan Kasus. Pemain bisa melihat satu bukti naik dari Tidak stabil ke Terverifikasi, atau runtuh ke Palsu.

## Jebakan inti: bukti palsu belum terbongkar tampak biasa

Kebenaran tersembunyi (`nature`, `fakeReason`) tidak pernah dikirim ke UI sebelum terbongkar. `describe()` hanya memberi status dan alasan yang boleh diketahui pemain. Akibatnya:

- Bukti palsu yang belum diperiksa tampil sebagai Tidak stabil, seperti bukti lain.
- Bukti palsu yang belum terbongkar **masih bisa ikut menjadi pendukung** bukti lain. Pemain yang buru-buru memverifikasi lewat bukti itu akan salah.
- Bukti palsu baru berubah menjadi **Palsu** setelah pemain membandingkannya dengan bukti kredibel yang bertentangan. "Kredibel" artinya bukan palsu dan tidak terkontaminasi.
- Begitu satu bukti palsu terbongkar, bukti yang tadinya terverifikasi hanya karena bukti palsu itu turun statusnya.

## Aturan hitung

Urutan penentuan status (`statusOf`):

1. Bukti palsu yang terbongkar → **Palsu**.
2. Bukti terkontaminasi yang belum dibersihkan → **Terkontaminasi**.
3. Jumlah sumber independen yang mendukung >= 2 (`VERIFY_THRESHOLD`) → **Terverifikasi**.
4. Selain itu → **Tidak stabil**.

Pendukung yang dihitung (`supportersOf`) harus:

- Dimiliki pemain.
- Hubungannya **sudah dibandingkan** pemain (hubungan yang belum diperiksa tidak dihitung).
- Bukan palsu terbongkar dan bukan terkontaminasi.

Independen (`independentSources`): dua bukti dari kelompok `source` yang sama dihitung satu. Contoh: dua halaman dari register hotel yang sama tidak membuat sesuatu terverifikasi.

Hubungan antarbukti ditulis sekali di data (`links` pada salah satu bukti), arah ke dua sisi dibentuk otomatis oleh registry. Tiap hubungan punya `type` (`supports` atau `contradicts`) dan `note` (penjelasan yang tampil saat pemain membandingkan). Pasangan tanpa hubungan menghasilkan hasil "tidak berkaitan" dengan kalimat penjelasan netral.

## Yang bisa dilakukan pemain (sudah ada)

| Aksi | Cara | API |
|---|---|---|
| Mengumpulkan | Memeriksa titik di ruangan | `game.addEvidence(id)` |
| Melihat | Panel Bukti (tombol B) | `game.evidenceView(id)` |
| Menandai penting | Tombol bintang di detail bukti | `game.toggleImportant(id)` |
| Membandingkan dua bukti | Pilih dua di daftar lalu tekan Bandingkan | `game.compareEvidence(a, b)` |
| Mengubah kesimpulan | Catatan Kasus, bukti yang diandalkan | `game.setConclusion(...)` |
| Menyusun linimasa | Catatan Kasus (tombol C), tab Linimasa: Tambahkan, Naik, Turun, Lepas | `game.placeOnTimeline`, `moveOnTimeline`, `removeFromTimeline`, `timelineView` |
| Menuduh | Catatan Kasus, tab Pembunuh Maya (mulai Bab 6): pilih tersangka dan sedikitnya tiga bukti | `game.accuse` |

Menuduh tersangka (`game.accuse`, aturan di `MYSTERIES[].accusation`, `game.casebookView().mysteries[].accusation`): UI di Catatan Kasus mulai Bab 6 (lihat bagian Bab 6 di bawah). Penilaian `correct` disimpan tanpa ditampilkan.

## Catatan Kasus dan bukti

`src/core/casebook.js` menyimpan entri otomatis (dari bukti, perubahan status, dan keputusan) dan kesimpulan pemain per misteri. Kekuatan kesimpulan dihitung dari status bukti yang diandalkan:

| Tingkat | Arti |
|---|---|
| kosong | Belum menyimpulkan |
| tanpa_bukti | Menyimpulkan tanpa mengutip bukti |
| rapuh | Salah satu bukti yang diandalkan Palsu |
| lemah | Belum ada bukti Terverifikasi di antara yang diandalkan |
| cukup | Ada satu bukti Terverifikasi, atau ada dua tetapi masih ada yang Terkontaminasi |
| kuat | Dua bukti Terverifikasi atau lebih dan tidak ada yang bermasalah |

Bila status satu bukti yang diandalkan memburuk setelah pemain menyimpulkan (jadi Palsu, Terkontaminasi, atau turun dari Terverifikasi), kesimpulan itu otomatis ditandai **perlu ditinjau** (`needsReview`) dengan penjelasan kenapa. Pemain bisa mengubah kesimpulan kapan saja, dan riwayat revisinya tersimpan.

## Bab 1: lima bukti, empat tingkat sekaligus

Brief koordinator menyarankan dua sampai empat bukti. Bab 1 memakai **lima**, sebagai satu-satunya jumlah yang memungkinkan keempat tingkat reliabilitas tampil bersamaan dan setiap tingkat punya satu contoh jelas:

| Bukti | Status akhir Bab 1 | Alasan |
|---|---|---|
| Berkas Kasus: Tujuh Tamu Hilang | Terverifikasi | Didukung jam tangan Bima dan kunci 307, dua sumber berbeda |
| Jam Tangan Bima | Tidak stabil | Satu benda, belum ada yang mendukung |
| Register: Check-out Bima | Palsu | Bertentangan dengan jam tangan yang berhenti 03.13; kolom "keluar" ditulis ulang |
| Daftar Tamu Lama (Tulisan Pudar) | Terkontaminasi | Tulisan pudar dan dibaca setelah namanya sudah dibacakan, mata mudah mengisi huruf |
| Kunci 307 di Papan | Tidak stabil | Mungkin hanya kunci duplikat |

Alur pemain yang membuktikan keempat tingkat (juga diuji di `test/chapter1.flow.test.js`): bandingkan Register dengan Jam Tangan (Register terbongkar Palsu), bandingkan Berkas dengan Jam Tangan, lalu Berkas dengan Kunci 307 (Berkas Terverifikasi).

## Bab 2: enam bukti, jebakan kedua, dan satu kelompok sumber yang sengaja dibagi

| Bukti | Status akhir Bab 2 | Alasan |
|---|---|---|
| Buku Tamu Hotel Aruna | Terverifikasi | Didukung berkas polisi dan kertas dari balik lukisan (dua kelompok sumber yang tidak saling mengenal). Bertentangan dengan register: kolom "keluar" Bima kosong di buku tamu |
| Kertas Sobek dari Balik Lukisan | Tidak stabil | Tulisan mirip Bima, satu kertas, tanpa tanggal. Tepi sobekannya pas dengan halaman buku tamu |
| Rekaman Pertama: "M.W. 1" | Tidak stabil | Aturan bab: **satu rekaman tunggal tetap Tidak stabil** dan alasan itu tertulis (`unstableReason`). Karena kredibel, dialah yang membongkar transkrip |
| Suara yang Berganti di Tengah Kalimat | Terkontaminasi | Hanya telinga Nara yang mengenali suara itu sebagai suaranya. `clearedBy: ['ev_kaset_master']` (Bab 3): bersih begitu pemain **memegang** kaset master hasil salinannya (hanya bila memilih menyalin). Bila kaset diserahkan ke Bu Ratna, status tetap Terkontaminasi |
| Transkrip Rekaman "M.W. 1" | Palsu (setelah dibandingkan) | **Jebakan.** Tampak biasa saat ditemukan di rak. Menulis kalimat Maya selesai dengan "tidak akan bertanya lagi", padahal di pita kalimat itu diselesaikan suara lain |
| Ujung Pita yang Terpotong | Tidak stabil | Hanya ada bila pemain membiarkan pita berputar sampai habis |

Tiga bukti dari kaset (rekaman, suara berubah, ujung pita) sengaja memakai `source: 'kaset_arsip'`, satu kelompok. Mereka tidak boleh saling memverifikasi: tiga bagian dari satu pita tetap satu sumber. Uji `test/content.test.js` mengunci kelompok sumber yang sengaja dibagi: `kaset_arsip` (tiga bukti, Bab 2) dan `salinan_jaringan` (dua bukti, Bab 5 dan Bab 6).

Alur yang diuji di `test/bab2.flow.test.js`: memiliki transkrip dan rekaman saja belum membongkar apa pun. Bandingkan transkrip dengan rekaman (transkrip Palsu, rekaman asli tidak ikut jatuh). Bandingkan buku tamu dengan berkas polisi (masih Tidak stabil, satu pendukung), lalu dengan kertas dari lukisan (Terverifikasi). Buku tamu dengan register menghasilkan pertentangan.

Motif penulis transkrip sengaja belum dijawab. Ia terhubung ke keputusan 8 di `docs/story-bible.md`.

## Bab 3: delapan bukti, jebakan berita acara, dan pembersih kontaminasi

Sumber setiap bukti Bab 3 unik (tidak ada kelompok sumber yang dibagi), jadi dua bukti hanya saling memverifikasi bila memang dua sumber berbeda.

| Bukti | Status akhir (alur uji) | Alasan |
|---|---|---|
| Pelat Tujuh Nama di Dinding | Tidak stabil | Satu benda. Mendukung buku tamu (sumber ketiga untuk tujuh nama), tetapi dirinya sendiri belum didukung apa pun |
| Ruang Rekam di Balik Dinding Kamar 307 | **Terverifikasi** (Twist 1) | Didukung buku catatan Maya dan foto, dua sumber terpisah. Berita acara palsu juga tampak mendukung, tetapi tidak dihitung setelah dibongkar |
| Buku Catatan Maya | Tidak stabil | Tulisan tangan satu orang. Mendukung rekaman pertama dan bertentangan dengan berita acara 1998 (jebakan terbongkar lewat dia) |
| Foto: Maya dan Anak Berkepang Dua | Tidak stabil | Satu foto lama. Mendukung buku catatan |
| Kaset yang Sengaja Dihapus | Tidak stabil | Hanya labelnya yang terbaca ("Jangan biarkan Nara tahu."), pitanya kosong. Mendukung "Suara yang Berganti" |
| Potongan Pita dan Penyambung | Tidak stabil | Goresan panah dan huruf B sama dengan ujung pita Bab 2 (bila ada). Satu benda |
| Berita Acara Pemasangan Peralatan Keamanan, 1998 | **Palsu** (setelah dibandingkan) | **Jebakan.** Berkop hotel dan tampak resmi, menyebut manajemen yang memasang peralatan. Bertentangan dengan buku catatan Maya (Januari 2004, Maya sendiri yang memasangnya) |
| Kaset Master M.W. 1 (Salinanmu) | Tidak stabil | Hanya ada bila memilih menyalin. Mendukung rekaman pertama dan "Suara yang Berganti". Master berbeda dari rekaman arsip: Maya menutup kalimatnya dengan suaranya sendiri, tanpa menjawab siapa penyunting arsip |

Mekanisme jebakan yang diuji di `test/bab3.flow.test.js`: berita acara ikut menjadi pendukung ruang rekam sebelum dibongkar, jadi ruang rekam bisa tampak Terverifikasi dengan dukungan palsu. Setelah berita acara dibandingkan dengan buku catatan dan terbongkar Palsu, dukungannya tidak dihitung lagi dan ruang rekam turun menjadi Tidak stabil sampai foto ikut dibandingkan (dua sumber nyata).

Pembersih kontaminasi: `ev_suara_berubah` (Terkontaminasi sejak Bab 2) memiliki `clearedBy: ['ev_kaset_master']`. Aturan mesin: kontaminasi hilang segera setelah bukti pembersih **dipegang**, bukan setelah dibandingkan. Setelah bersih, bukti itu bisa Terverifikasi lewat dua sumber (kaset master dan kaset terhapus). Bab 3 tidak menjawab siapa yang menyunting kaset arsip (keputusan 8) dan tidak menjawab suara Nara dewasa atau kecil (keputusan 13).

## Bab 4: delapan bukti, lima jenis, jebakan laporan polisi, dan dua cara menjadi Terverifikasi

Jenis bukti Bab 4: surat (`kind: 'surat'`, baru, label "Surat" di panel), dokumen (cetakan log PABX, laporan polisi), kesaksian (Dimas, Bu Ratna), rekaman (pita jalur 1), dan kunci (kunci cadangan). Setiap bukti punya sumber unik, jadi dua bukti hanya saling memverifikasi bila memang dua sumber yang berbeda.

| Bukti | Status akhir (alur uji) | Alasan |
|---|---|---|
| Kesaksian Dimas: Malam Maya Meninggal | **Terkontaminasi** (permanen) | Versi dari buku kecil kakeknya yang hilang, diceritakan dari ingatan. Bertentangan dengan log PABX dan kesaksian Bu Ratna. Tidak punya pembersih |
| Kesaksian Bu Ratna: Malam Maya Meninggal | **Terverifikasi** | Tidak stabil saat diambil (`unstableReason`: satu mulut). Didukung log PABX dan pita jalur 1, dua sumber yang tidak saling mengenal |
| Surat Dimas kepada Pak Arya, Oktober 2024 | **Terverifikasi** | Didukung buku tamu (Wiryo Kusnadi tercatat di sana) dan pelat nama di dinding. Satu pendukung belum cukup |
| Cetakan Catatan Sambungan PABX, 13 sampai 14 Maret 2004 | **Terverifikasi** | Didukung pita jalur 1 dan kesaksian Bu Ratna. Menjadi pembongkar laporan polisi 2004 |
| Pita Perekam Jalur 1: Panggilan ke Polisi | **Terverifikasi** | Didukung log dan kesaksian Bu Ratna. Hanya ada setelah pita diputar sampai selesai |
| Ringkasan Laporan Polisi 2004 | **Palsu** (setelah dibandingkan) | **Jebakan.** Ada di map merah di rak kantor Bu Ratna, tampak resmi, menyebut hotel tidak menelepon polisi. Bertentangan dengan log PABX. Sebelum dibongkar ia tampak mendukung kesaksian Dimas |
| Kunci Cadangan dengan Tag Benang Merah | Terverifikasi lewat dua pembanding | Mendukung kertas lukisan (Bab 2) dan potongan pita (Bab 3), dua sumber lama yang berdiri sendiri. Satu pembanding belum cukup |
| Tulisan Tangan Bu Ratna di Meja Kantornya (opsional) | Tidak stabil | Mendukung buku catatan Maya saja (huruf g berekor panjang). Sumber kedua baru datang di Bab 5 (buku besar), lihat rencana lima bukti Ratna-Maya di `docs/story-bible.md`, keputusan 32 |

Dua rute ke surat (rute sabar dan ancam, keputusan 27) memberi bukti yang sama persis dengan `source: 'surat_dimas'`, sehingga status akhir tidak bergantung pada siapa yang menyerahkan.

Dua cara membongkar jebakan diuji di `test/bab4.flow.test.js`: bandingkan laporan polisi dengan log PABX (Palsu, log tidak ikut jatuh), lalu bandingkan log, pita, dan kesaksian Bu Ratna satu sama lain (ketiganya naik ke Terverifikasi karena tiga kelompok sumber yang berbeda). Bab 4 tuntas bila surat Terverifikasi dan laporan 2004 Palsu, selain keputusan dan linimasa.

## Bab 5: delapan bukti, jebakan pesan "dari Nara", dan benang Ratna-Maya

Jenis bukti Bab 5: dokumen (pesan, riwayat ponsel, papan, buku besar, catatan perawat, foto), kesaksian (Bima), dan kaset (salinan M.W. 5). Setiap bukti punya sumber unik, jadi dua bukti hanya saling memverifikasi bila memang dua sumber yang berbeda. Lima bukti selalu ada di jalur utama, tiga lain opsional (arsip bawah) atau hanya di satu jalur.

| Bukti | Ada di | Status akhir (alur uji) | Alasan |
|---|---|---|---|
| Pesan di Ponsel Bima: "Dari Nara" | Selalu | **Palsu** (setelah dibandingkan) | **Jebakan.** Tampak sebagai bukti kuat bahwa Nara yang mengundang Bima, dan sebelum dibongkar ia tampak mendukung kesaksian Bima. Bertentangan dengan riwayat ponsel Nara sendiri. Hanya terbukti bukan dari Nara, pengirimnya tidak dijawab (keputusan 38) |
| Riwayat Pesan dan Panggilan di Ponselmu | Selalu | Tidak stabil | Satu ponsel, milik pemain sendiri. Kredibel, jadi dialah pembongkar pesan palsu. Bukan jebakan, tetapi satu sumber |
| Kesaksian Bima: Dari Check-in sampai Sel | Selalu | **Terkontaminasi** (permanen) | Dua minggu sendirian di sel dan teh yang mungkin dibius: ingatannya tentang urutan kejadian tidak bisa dipakai penuh. Tidak punya pembersih. Kunci syarat bab (harus dipegang) |
| Papan Daftar Rekaman Selesai | Selalu | **Terverifikasi** | Enam nama bercap SELESAI, satu tidak (Gunawan). Didukung buku tamu (Bab 2) dan pelat nama di dinding Kamar 307 (Bab 3), dua sumber yang berdiri sendiri. Satu pendukung belum cukup |
| Buku Besar Pak Arya | Opsional, arsip bawah | **Terverifikasi** | Tujuh nama dan uangnya. Didukung buku tamu dan pelat nama (dua sumber). Juga mendukung surat Dimas (Wiryo ingin keluar), daftar SELESAI, dan tulisan Bu Ratna. Membuka peristiwa linimasa kelima belas dan twist opsional 2 (Wiryo kurir kecil) |
| Buku Catatan Sulastri, Perawat | Opsional, arsip bawah | **Terverifikasi** (buku besar dan buku tamu) | Perawat yang menjahit luka di wajah seorang perempuan muda Maret 2004. Tidak menyebut nama pasien |
| Foto Pegawai Ratna 2003 dan Bekas Luka Sekarang | Opsional, arsip bawah | **Terverifikasi** (perawat dan buku besar) | Foto Ratna muda tanpa luka dibandingkan dengan ingatan Nara tentang bekas luka Bu Ratna sekarang. Bukan pernyataan Ratna adalah Maya |
| Kaset M.W. 5, Salinan Jaringan (Rusak) | Hanya `cari_rekaman` | Tidak stabil | Satu salinan yang rusak, belum diputar (rekaman terakhir adalah Bab 6). Mendukung ruang rekam (rak Maya punya lima kaset) |

Satu perubahan lintas bab: **Tulisan Tangan Bu Ratna** (Bab 4, opsional) naik ke Terverifikasi di Bab 5 lewat dua jalan: buku besar (tanda terima gaji bertulisan g berekor panjang) dan buku catatan Maya. Ini bukti ketiga dari lima benang Ratna-Maya (keputusan 32 dan 39 di `docs/story-bible.md`). Tidak ada teks Bab 5 yang menyatakan Ratna adalah Maya, dijaga `test/bab5.flow.test.js` dengan pola pencarian terhadap seluruh data bukti, dialog, dan catatan.

Dua cara membongkar jebakan diuji: bandingkan pesan dengan riwayat ponsel (pesan Palsu, riwayat tidak ikut jatuh, kesaksian Bima tidak ikut jatuh karena sudah Terkontaminasi), dan perhatikan bahwa pesan palsu yang belum dibongkar masih bisa ikut menjadi pendukung kesaksian Bima. Bab 5 tuntas bila `keputusan_bima` diambil, pesan terbongkar Palsu, kesaksian Bima dipegang, dan empat belas peristiwa linimasa tersusun benar (lihat di bawah).

## Bab 6, Tahap A: delapan bukti, jebakan salinan rusak, dan lima bukti Ratna-Maya lengkap

Jenis bukti Bab 6 Tahap A: kaset (kaset asli, salinan rusak, kaset sapaan malam), kesaksian (pengakuan dan ucapan Pak Hadi), benda (gerendel, modem), dan surat (pesan terakhir Bima). Satu-satunya kelompok sumber yang sengaja dibagi: **`salinan_jaringan`**, dipakai `ev_kaset_m5_rusak` (Bab 5, kaset fisik di laci kelima) dan `ev_rekaman_terakhir_rusak` (Bab 6, isi kaset yang sama setelah diputar). Dua bukti itu satu sumber, jadi tidak saling memverifikasi. Detail data di `story/bab6/evidence.js`.

| Bukti | Ada di | Status akhir (alur uji) | Alasan |
|---|---|---|---|
| Rekaman Terakhir Maya, Kaset Asli M.W. 5 | Jalur `salin` | **Terverifikasi** | Mendukung buku catatan Maya dan kaset master. Didukung pengakuan Pak Hadi dan ucapan Pak Hadi |
| Rekaman Terakhir Maya, Salinan Rusak M.W. 5 | Semua jalur yang memutar salinan | **Palsu** (setelah dibandingkan dengan yang asli) atau tampak **Terverifikasi** (jalur `serahkan`) | **Jebakan.** Kalimat Maya dipotong di "itu" dan disambung suara anak kecil. Bertentangan dengan kaset asli. Tanpa pembanding ia didukung pengakuan Pak Hadi dan kaset sapaan sehingga tampak kuat (keputusan 47) |
| Pengakuan Pak Hadi: Gerendel dan Kunci Linen | Semua jalur | **Terverifikasi** | Didukung rekaman terakhir (asli atau rusak) dan gerendel pintu servis, dua sumber yang berdiri sendiri |
| Gerendel Pintu Servis Lantai 3 | Semua jalur, hanya setelah Pak Hadi mengaku | Tidak stabil | Satu benda dengan satu pendukung (pengakuan Pak Hadi). Sengaja tidak naik: ia hanya memperkuat pengakuan |
| Modem di Balik Telepon Dinding Bertanda 3 | Semua jalur | **Terverifikasi** | Didukung riwayat ponsel Nara. Pengirim pesan palsu yang diakui Bu Ratna (keputusan 45) |
| Pesan Terakhir Bima: "Jangan Percaya" | Semua jalur | **Terverifikasi** | Didukung kertas dari balik lukisan (Bab 2) dan modem jalur 3. Bima menulisnya di sel |
| Kaset Sapaan Malam: Suara Bu Ratna | Semua jalur | **Terverifikasi** | Didukung rekaman pertama dan kaset master (suara Maya), dan rekaman terakhir. Bukti suara dari lima |
| Ucapan Pak Hadi: "Nona" | Semua jalur, hanya bila Nara menanyakannya | **Terverifikasi** | Didukung rekaman terakhir dan pengakuan Pak Hadi. Bukti ucapan dari lima |

**Lima bukti Ratna-Maya (syarat ending rahasia, keputusan 32, 39, dan 53)** Terverifikasi di keempat kombinasi jalur: tulisan tangan (`ev_tulisan_ratna`), bekas luka (`ev_bekas_luka`), buku besar (`ev_buku_besar`), suara (`ev_suara_ratna_sekarang`), dan ucapan Pak Hadi (`ev_ucapan_hadi`). Syaratnya pemain mengambil bukti opsional Bab 5 (ceruk lorong bawah, buku besar, kotak foto) dan membandingkan bukti yang saling terkait. Tidak ada teks Bab 6 yang menyatakan Ratna adalah Maya, dijaga `test/bab6.flow.test.js` dengan pola pencarian terhadap seluruh dialog, bukti, catatan, dan urutan.

**Delapan bukti inti** untuk ending (`BUKTI_INTI` di `data/ending.js`): buku tamu, papan daftar selesai, pelat nama, log panggilan, rekaman panggilan, catatan Maya, buku besar, pengakuan Pak Hadi. Semuanya Terverifikasi di keempat kombinasi jalur (`hitungBuktiInti`, minimal tiga untuk Kebenaran Terbuka).

**Antarmuka tuduhan** ada di Catatan Kasus, tab "Pembunuh Maya", mulai Bab 6 (`unlockChapter: 6`). Pemain memilih satu dari empat tersangka (radio), mengutip sedikitnya tiga bukti yang dipegang (kotak centang, dengan chip status tiap bukti), dan menekan "Catat tuduhan" (atau "Ubah tuduhan"). Kekuatan dihitung dari status bukti yang dikutip: lemah (tidak ada Terverifikasi), sedang (satu), kuat (dua atau lebih), rapuh (ada bukti Palsu yang sudah terbongkar). Hasil tampil sebagai "Tuduhanmu: nama. Kekuatan: X." beserta chip status tiap bukti, dan **tidak mengatakan benar atau salah** (`correct` disimpan di `casebook.accusations` untuk epilog Tahap B). Tuduhan ditolak dengan pesan bila tanpa tersangka atau kurang dari tiga bukti, dan pilihan tidak hilang saat ditolak. Riwayat tuduhan tampil bila lebih dari satu. Tahap A tuntas begitu satu tuduhan tercatat (`tuduhan_dibuat`). Di Tahap B tuduhan **terkunci** begitu pemain menjawab Bu Ratna (`keputusan_akhir` terpasang): `accuse()` mengembalikan `{ ok: false, reason: 'terkunci' }` dan form diganti penjelasan "Tuduhan ini terkunci karena kamu sudah mengambil keputusan terakhir." Sebelum itu tuduhan masih bisa diubah. Semua kontrol asli (bisa dengan keyboard dan sentuh sampai 360 piksel), dengan pesan aria-live.

## Bab 6, Tahap B: bukti di keputusan akhir dan ending

Tahap B tidak menambah bukti. Ia memakai status yang ada pada saat pemain menjawab Bu Ratna (`Game.decide`), lewat dua hitungan murni di `data/ending.js`:

- **Bukti inti Terverifikasi** (`hitungBuktiInti`, dari delapan bukti inti, `MIN_BUKTI_INTI` = 3). Hasilnya disimpan sebagai `ending_inti`, dan flag `ending_lemah` terpasang bila kurang dari tiga. Ia menentukan Kebenaran Terbuka lawan Hotel Menang pada `selamatkan_bima` dan `sebar_bukti` (dengan Bima aman), serta variasi teks epilog dan kalimat Nara di telepon ("belum bisa saya pastikan").
- **Lima bukti Ratna-Maya** (`kelimaBuktiTerverifikasi`). Semuanya harus Terverifikasi agar `ungkap_masa_lalu` menjadi Ending Rahasia. Bila tidak, `ungkap_gagal` terpasang dan adegan berlanjut seperti `sebar_bukti`.

Karena Bukti dan Catatan Kasus tetap bisa dibuka sebelum pemain menjawab, ia bisa memperbaiki status (membandingkan bukti yang belum dibandingkan) lebih dulu. Sesudah menjawab, ending dan tuduhan tidak berubah lagi. Layar ending menampilkan jumlah bukti inti yang kini Terverifikasi dan tuduhan terakhir tanpa mengubah apa pun.

Dalam permainan yang jujur, tiga bukti inti (buku tamu, log panggilan, rekaman panggilan) selalu bisa diverifikasi lewat Bab 2 dan Bab 4, jadi varian "bukti lemah" hanya terjadi dari simpanan buatan (keputusan 69). Uji: `test/bab6b.flow.test.js` memakai simpanan turunan `save-v1-bab6a-bukti-lemah.json` (perbandingan dikosongkan, inti 0) dan varian yang membuang bukti luka.

## Linimasa

Data: `data/timeline.js` (tujuh belas peristiwa, urutan kebenaran di `order`; peristiwa kedelapan, Maya mulai membangun ruang rekam, Januari 2004, dibuka oleh buku catatan Maya di Bab 3 dan ditaruh paling awal; tiga peristiwa Bab 4 dibuka oleh log PABX, surat Dimas, dan kesaksian Bu Ratna: Bu Ratna menelepon polisi Maret 2004, surat Dimas Oktober 2024, Pak Arya meninggal Desember 2024; empat peristiwa Bab 5: pesan ke Bima (dibuka oleh pesan di ponselnya, sumbernya meragukan setelah pesan itu Palsu), teh sambutan dan Bima dibawa turun (dibuka oleh kesaksian Bima, sumbernya meragukan karena Terkontaminasi), dan satu opsional yang dibuka buku besar: pemakaman "Ratna" Maret 2004, urutan 3,5, setelah Bu Ratna menelepon polisi dan sebelum yang hilang pertama; dua peristiwa Bab 6, keduanya dibuka oleh bukti pengakuan Pak Hadi: Pak Hadi dipaksa membuka jalan, urutan 2,5, dan Nara kecil membuka pintu Kamar 307, urutan 3,2). Tiap peristiwa terbuka bila bukti `requires`-nya sudah ditemukan dan punya bukti sumber (`source`); bila bukti sumber itu Palsu atau Terkontaminasi, peristiwanya tetap boleh disusun tetapi ditandai "sumbernya meragukan". UI: Catatan Kasus, tab Linimasa. Pemain menaruh peristiwa dengan tombol Tambahkan, lalu menggeser dengan Naik dan Turun, atau melepas dengan Lepas. Tidak ada seret, jadi jalan dengan sentuh, keyboard, dan pembaca layar. Status satu kalimat (aria-live) melaporkan "tersusun X dari Y" dan, bila keliru, satu pasangan yang salah urutan, tanpa membocorkan urutan benar. Bab 2 sampai Bab 6 tuntas bila linimasa lengkap (semua peristiwa yang sudah terbuka ditaruh), berurutan, dan berisi paling sedikit lima peristiwa (Bab 4: sebelas, Bab 5: empat belas, lima belas bila buku besar dibaca, Bab 6: enam belas, tujuh belas bila buku besar dibaca) (kondisi `{ timeline: { complete, ordered, min } }`).

## Menambah bukti baru

1. Tulis definisi di berkas bab (mis. `story/bab2/evidence.js`) dengan bentuk seperti Bab 1: `id`, `title`, `kind`, `source`, `summary`, `detail`, `mysteries`, `entry`, dan salah satu dari `nature: 'fake'` + `fakeReason`, `taint: { reason, clearedBy }`, atau `unstableReason`, plus `links`.
2. Daftarkan di `story/index.js`.
3. Jalankan `node --test`. `validateContent` akan menolak hubungan ke bukti yang tidak ada, bukti palsu tanpa hubungan `contradicts` (tidak akan pernah terbongkar), bukti ganda, atau hubungan tanpa catatan.
