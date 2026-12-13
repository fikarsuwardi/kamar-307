# Kamar 307: Story Bible

Dokumen ini memisahkan dua hal dengan tegas:

- **Dari brief Fikar**: premis, empat misteri, tokoh, enam bab, tiga twist wajib, tiga twist opsional, jejak Bima, empat ending. Tidak boleh diubah tanpa izin Fikar.
- **Usulan, bisa diubah**: semua jawaban yang tidak dijawab brief (siapa pembunuh Maya, siapa yang dipercaya Nara kecil, siapa pengirim pesan palsu, dan seterusnya). Setiap usulan ditandai "usulan, bisa diubah" dan dikumpulkan di bagian terakhir, **Keputusan yang menunggu Fikar**.

Kode permainan membaca kebenaran dari `data/mysteries.js` (`truth`). Kalau Fikar mengubah salah satu keputusan, cukup ubah data itu dan dokumen ini.

## 1. Premis

Detektif Nara Prameswari menyelidiki hilangnya tujuh tamu di Hotel Aruna. Semuanya check-in di Kamar 307 dan menghilang pukul 03.13. Adiknya, Bima, ikut hilang setelah menginap di kamar itu.

Kamar 307 menyimpan rekaman 13 menit terakhir seseorang. Rekaman itu bukan rekaman objektif. Ia adalah persepsi terakhir orang yang sekarat: apa yang ia lihat, dengar, takuti, dan sembunyikan. Karena itu rekaman bisa menipu: ingatan yang salah, suara yang dimanipulasi, wajah yang sengaja diganti.

Nara harus menyusun kebenaran dari bukti yang tidak selalu bisa dipercaya. Itulah sebabnya sistem bukti (lihat `docs/evidence-system.md`) adalah jantung permainan.

Nada: sunyi, gelap, emosional, penuh kecurigaan. Horor dibangun dari suara, ruang kosong, dan perubahan halus. Tanpa monster, tanpa jumpscare visual, tanpa pertarungan.

## 2. Aturan cerita

1. Semua bab mengarah ke salah satu dari empat misteri.
2. Tidak ada subplot di luar empat misteri.
3. Setiap bab punya satu penemuan besar, satu event audio khas, satu keputusan pemain, dan satu perubahan nyata pada hotel atau hubungan karakter.
4. Twist opsional tidak boleh menggantikan atau mengaburkan tiga twist wajib.
5. Judul bab memakai titik dua: "Bab 1: Check-in".
6. Bima Prameswari berasal dari brief Fikar. Tidak ada yang dipinjam dari plot folder `rumah-terakhir`.

## 3. Empat misteri

| No | Pertanyaan | Jawaban kebenaran (usulan, bisa diubah) | Terbuka penuh di |
|---|---|---|---|
| 1 | Siapa yang membunuh Maya Wijayakusuma? | Pak Arya Wijayakusuma, ayahnya sendiri, dibantu Pak Hadi yang dipaksa. Ada empat lapis versi (bagian 10). | Bab 6 |
| 2 | Mengapa tujuh tamu menghilang? | Mereka orang yang terlalu dekat dengan rahasia jaringan Arya. Dibius lewat teh selamat datang, dipindahkan pukul 03.13 lewat poros servis ke ruang bawah tanah. | Bab 5 |
| 3 | Apa yang sebenarnya terjadi pada Bima? | Bima dipancing ke hotel lewat pesan palsu atas nama Nara. Pak Hadi menukar tehnya dan menyembunyikannya di ruang bawah tanah, hidup tetapi lemah. | Bab 5 |
| 4 | Apa peran Nara di masa lalu Hotel Aruna? | Nara kecil (9 tahun) membukakan pintu servis lorong lantai 3 untuk orang yang ia percaya, tanpa tahu apa yang menunggu di baliknya. Ia bukan pembunuh. | Bab 6 |

Pilihan hipotesis yang bisa dipilih pemain di Catatan Kasus ada di `data/mysteries.js`. Beberapa hipotesis baru muncul di bab tertentu (`from`), supaya pemain tidak diberi jawaban sejak awal.

## 4. Tokoh

Bagian "dari brief" adalah ketentuan Fikar. Bagian "usulan" menambah detail yang diperlukan supaya cerita konsisten.

### Nara Prameswari
- **Dari brief**: detektif, tegas dan observatif, menyimpan rasa bersalah. Pernah tinggal di hotel sebagai anak. Ingatannya tentang hotel tidak lengkap. Adiknya Bima hilang di hotel.
- **Usulan, bisa diubah**: umur 31 tahun. Pada malam kematian Maya ia berumur 9, Bima 4. Ibunya bekerja di bagian linen hotel dan tinggal di paviliun staf. Setelah malam itu ibunya membawa mereka pergi dengan uang tutup mulut. Ingatan Nara terputus karena trauma, dan karena seseorang berkata kepadanya berulang kali bahwa ia tidak pernah ada di sana.

### Bima Prameswari
- **Dari brief**: adik Nara, masuk hotel untuk membongkar jaringan, aktif meninggalkan jejak dan pesan, mungkin masih hidup, mungkin menyembunyikan sebagian kebenaran.
- **Usulan, bisa diubah**: umur 26. Wartawan lepas. Ia tidak mau menjelaskan mengapa ia di hotel pada Bab 5 karena menyembunyikan satu hal: ia sudah tahu ia dipancing, dan tetap datang karena ingin tahu apakah Nara masih menyembunyikan sesuatu dari masa kecil mereka.

### Pak Arya Wijayakusuma
- **Dari brief**: pemilik lama, membangun hotel dari kekayaan hasil kejahatan, terkenal sebagai filantropis, mungkin sudah meninggal tetapi pengaruhnya hidup.
- **Usulan, bisa diubah**: secara resmi meninggal dua tahun lalu. Kebenarannya: ia benar-benar meninggal, tetapi jaringannya hidup lewat prosedur tertulis ("Prosedur 03.13") yang tidak pernah dihentikan siapa pun. Ia hadir di cerita sebagai suara di rekaman dan sebagai tulisan tangan di buku besar.

### Maya Wijayakusuma
- **Dari brief**: putri Pak Arya, merekam kejahatan ayahnya, suaranya petunjuk utama, kebenaran kematiannya berlapis dan tidak pernah utuh.
- **Usulan, bisa diubah**: berumur 19 saat "meninggal". Mengubah Kamar 307 menjadi ruang bukti: mikrofon di dalam dinding, kaset yang menyimpan kejahatan ayahnya. Jam kematian resmi 03.13.

### Bu Ratna
- **Dari brief**: manajer hotel, tahu tentang rekaman, pernah mencoba menyelamatkan Maya, punya alasan pribadi melindungi hotel.
- **Usulan, bisa diubah**: dulu resepsionis muda. Ia sempat menjadi informan Arya, lalu berbalik dan mencoba menolong Maya. Sekarang ia menjaga hotel dan semua yang ada di dalamnya. Alasan pribadinya: bila hotel terbuka, kebenaran tentang malam itu ikut terbuka, termasuk bagian yang ia sembunyikan. Rahasia terdalamnya hanya ada di ending rahasia (bagian 9).

### Dimas
- **Dari brief**: resepsionis malam, cucu salah satu korban, bekerja di hotel untuk mencari kebenaran, tidak tahu kakeknya terlibat jaringan.
- **Usulan, bisa diubah**: umur 25. Kakeknya kurir kecil jaringan yang ingin keluar, lalu menghilang. Dimas pernah menulis surat ancaman kepada Arya (Bab 4) sebelum Arya meninggal. Di Bab 1 ia menolak Nara karena diperintah Bu Ratna, bukan karena ia jahat.

### Pak Hadi
- **Dari brief**: tukang kebun tua, satu-satunya yang masih mendengar suara kamar, menyimpan kunci cadangan ke ruang bawah tanah, tahu lebih banyak tentang masa lalu Nara.
- **Usulan, bisa diubah**: orang yang dipercaya Nara kecil. Ia memberi permen dan mengajari Nara nama-nama tanaman. Ia dipaksa Arya (anaknya dijadikan sandera) untuk meminta Nara membukakan pintu servis. Sepanjang hidupnya ia menebus kesalahan itu. Ia mendengar suara kamar karena kabel mikrofon Maya masih terhubung ke speaker lama di dinding kebun.

Tokoh dan pembicara dalam kode ada di `data/characters.js`.

## 5. Enam bab

Ringkasan di tabel mengikuti `story/chapters.js`. Hanya Bab 1 sampai Bab 3 yang bisa dimainkan di tahap ini.

| Bab | Judul | Misteri utama | Penemuan besar | Event audio khas | Keputusan pemain | Perubahan nyata |
|---|---|---|---|---|---|---|
| 1 | Bab 1: Check-in | Nara, tamu | Nama Nara sendiri di daftar tamu lama | Kunci berputar perlahan (`nara_masuk_307`) | Membujuk atau menekan Dimas | Dimas hilang dari meja, jam lobi berhenti 03.13, kunci 307 kembali ke papan |
| 2 | Bab 2: Tiga Belas Menit | Tamu, Bima, Maya | Buku tamu, tujuh nama hilang, nama kedelapan Bima, rekaman pertama | Bisikan Maya: "Jangan percaya resepsionis." | Memutar rekaman sampai habis atau menghentikannya | Lorong terasa lebih panjang, Dimas menghindari Nara |
| 3 | Bab 3: Dinding yang Berbicara | Maya, Nara | Ruang rekam di balik panel, kaset terhapus berlabel "Jangan biarkan Nara tahu." | Mesin ketik dari dalam dinding | Menyalin isi ruang rekam sendiri atau menyerahkannya ke Bu Ratna | Dinding Kamar 307 terbuka permanen, lampu lorong berkedip |
| 4 | Bab 4: Tamu yang Tidak Pernah Keluar | Tamu, Maya | Surat ancaman Dimas dan panggilan Bu Ratna ke polisi yang diputus | Telepon terputus (`panggilan_terputus`) | Percaya Bu Ratna atau Dimas, dan siapa yang diberi tahu soal rekaman | Lift berhenti total, dua orang itu memperlakukan Nara berbeda |
| 5 | Bab 5: Malam Ketujuh | Bima, tamu | Ruang bawah tanah dan Bima hidup, pesan "dari Nara" yang bukan dari Nara | Napas berat di belakang, telepon berdering satu kali | Membawa Bima naik sekarang atau mencari rekaman terakhir dulu | Lobi gelap, pintu depan terkunci dari luar, Kamar 307 terasa kosong |
| 6 | Bab 6: Check-out | Maya, Nara, Bima | Rekaman terakhir Maya: Nara kecil di luar pintu | Suara anak: "Kamu yang membuka pintu." Semua suara berhenti. Ending: "Sekarang kamu tahu." | Empat pilihan akhir | Hotel kosong menjelang subuh, wujudnya mengikuti ending |

Setiap bab juga punya satu ambience utama, satu suara acak khas, satu momen keheningan mendadak, dan satu suara yang tidak pernah dijelaskan. Petanya ada di `docs/audio-design.md`.

### Bab 2 yang bisa dimainkan (13 Des 2026)

Isi yang dimainkan di `story/bab2/` dan cabang `chapter >= 2` di `story/bab1/rooms.js`. Kecuali yang tertulis "dari brief", semuanya **usulan, bisa diubah**.

**Alur (urutan bebas dalam batas gating):** Nara turun lagi ke lobi pukul 03.14 sambil menggenggam kertas kuning dari Bab 1. Dimas masih tidak ada, tetapi laci mejanya tidak dikunci: ada kunci arsip (tag ARSIP) dan papan nama cadangan "D. KUSNADI". Pintu kecil ARSIP di dinding sebelah papan kunci terbuka dengan kunci itu. Di ruang arsip: buku tamu, pemutar kaset (kaset "M.W. 1, 13 menit"), dan rak dengan laci bawah (transkrip). Lukisan di lorong ternyata menyimpan kertas sobek Bima. Setelah buku tamu dibaca, Dimas kembali ke mejanya dan menghindar.

- **Penemuan besar:** buku tamu. Tujuh nama dilingkari merah, kolom keluar kosong, tahun 2006 sampai 2023. Nama kedelapan, Bima, ada di halaman paling baru, tanggal 9 bulan ini, baris keempat, belum dilingkari. Satu halaman sesudahnya dirobek belum lama ini.
- **Event audio khas:** "Nara membaca buku tamu: halaman dibalik di belakangnya" dan "Nara memutar rekaman: Maya berbisik 'Jangan percaya resepsionis.'" (lihat `docs/audio-design.md`). Keheningan 2,5 detik tepat sebelum suara Maya berubah menjadi suara yang terdengar seperti suara Nara.
- **Keputusan pemain:** `keputusan_rekaman` = `hentikan` (tekan STOP) atau `biarkan` (biarkan pita sampai habis). Hentikan: kaset macet di pemutar (flag `pita_macet`, sisa pita masih di dalam, bisa dipulihkan di Bab 3). Biarkan: pita terputus rapi, tiga belas menit hilang dari ingatan Nara (jam loncat 03.31 ke 03.44), flag `nara_goyah` dan `pita_terpotong`, bukti ujung pita dengan goresan pensil "panah dan huruf B".
- **Perubahan nyata:** lorong lantai 3 memanjang (pintu 305, 303, 301 di kiri, 304 dan 302 di kanan muncul, flag `lorong_memanjang`) dan Dimas menghindari Nara (`dimas_menghindar`, jawabannya berbeda menurut `keputusan_dimas` dari Bab 1: yang diancam tidak berani menatap, yang dibujuk mengangguk terlalu cepat).
- **Jejak Bima (bagian 8):** satu kertas sobek di balik lukisan memuat dua jejak sekaligus: pesan "Jangan jawab ketukannya." dan nomor "307 > 300" (300 = pintu utilitas tanpa nomor, yang sudah ditanam di Bab 1). Pita yang terpotong (hanya cabang "biarkan") menanam jejak Bima yang memotong rekaman, untuk Bab 3.
- **Bukti:** enam bukti dengan reliabilitas berbeda-beda, termasuk satu jebakan (transkrip palsu). Lihat `docs/evidence-system.md`.
- **Linimasa:** tujuh peristiwa (2004, 2006, 2014, 2023, 21.10, 02.40, 03.13). Bab 2 tuntas bila bukti penting sudah dibandingkan dan linimasa tersusun benar.

**Yang sengaja tidak dijawab di Bab 2** (keputusan 1, 2, 3, dan 8 tetap terbuka): suara yang menyelesaikan kalimat Maya hanya "terdengar seperti suaramu", tidak ada yang menyebut siapa penyunting atau mengapa; transkrip palsu hanya terbongkar sebagai palsu, tanpa penulis atau motif; "resepsionis" di bisikan Maya tidak ditunjuk (bukan Dimas dua puluh dua tahun lalu; catatan Nara sendiri menyebut itu).

**Flag untuk bab berikutnya:** `keputusan_rekaman`, `pita_macet`, `pita_terpotong`, `nara_goyah`, `dimas_menghindar`, `dimas_kusnadi_ditanya`, `lihat_papan_nama_dimas`, `lorong_memanjang`, `utilitas_300_dilihat`.

### Bab 3 yang bisa dimainkan (13 Des 2026)

Isi yang dimainkan di `story/bab3/` dan cabang `chapter >= 3` di `story/bab1/rooms.js`. Kecuali yang tertulis "dari brief", semuanya **usulan, bisa diubah**.

**Alur:** Bab 3 dimulai di Kamar 307 pukul 04.02. Tiga belas ketukan lambat terdengar dari dalam dinding (bunyi yang tidak dijelaskan bab ini). Menekan dinding di belakang ranjang menemukan pelat kuningan dengan tujuh paku dan tujuh nama (satu paku satu nama). Teka-tekinya: tekan paku sesuai urutan orang-orang itu hilang, dari yang paling lama ke yang paling baru. Urutannya ada di buku tamu (panel Bukti), di suara dinding Bab 1 yang membacakan enam nama pertama, dan di petunjuk bertingkat bila meraba tepi pelat. Salah menekan mengembalikan semuanya ke awal. Urutan benar membuka panel: keheningan 2 sampai 3 detik, lalu dinding bergeser (04.12). Di baliknya ada ruang rekam yang sempit: mikrofon di lubang dinding, rak kaset M.W., papan foto, meja kerja dengan alat sambung pita, buku catatan, dan lemari berkas. Saat Nara keluar membawa temuannya, Bu Ratna sudah menunggu di ambang pintu (04.35) dan menawarkan menyimpan semuanya.

- **Penemuan besar (Twist 1, dari brief):** Kamar 307 bukan kamar kutukan. Ia ruang bukti yang dibangun Maya untuk merekam, bukan membunuh. Terungkap saat Nara masuk ruang rekam, lalu dikuatkan buku catatan Maya dan fotonya.
- **Kaset yang sengaja dihapus (dari brief):** kaset tanpa isi dengan label tulisan tangan "Jangan biarkan Nara tahu." Siapa yang menulis label dan siapa yang menghapus pita tidak dijawab.
- **Event audio khas (dari brief):** menemukan rak kaset memicu suara mesin ketik dari dalam dinding (`nara_temukan_kaset`). Tidak dijelaskan siapa yang mengetik.
- **Keputusan pemain (dari brief):** `keputusan_salinan` = `serahkan` (semua kaset, foto, dan berkas diserahkan ke Bu Ratna, Nara hanya menyimpan foto label sebagai bukti) atau `salin` (Nara menyimpan semuanya, dan menyalin kaset master M.W. 1 malam itu juga, flag `punya_salinan`). Keputusan ini menentukan bacaan "Kamu yang membuka pintu itu" di Bab 6 (bagian 9). Dengan `salin`, kaset master membersihkan kontaminasi bukti "Suara yang Berganti" dari Bab 2 dan memuat suara Maya yang menutup kalimatnya dengan "Aku tidak akan menyentuhnya lagi", berbeda dari transkrip palsu ("tidak akan bertanya lagi") dan dari rekaman arsip ("pernah ada di sini"). Kaset M.W. 5 (rekaman terakhir) sengaja tidak diputar, disimpan untuk Bab 6.
- **Perubahan nyata (dari brief):** dinding Kamar 307 terbuka permanen (`dinding_terbuka`, lubang di belakang ranjang tampil di semua kunjungan berikutnya) dan lampu lorong berkedip tidak teratur (varian `flickerHard`, paling banyak tiga redup per detik dan hampir diam bila "Kurangi gerakan" aktif).
- **Bu Ratna:** kardigan abu-abu, ikatan rendah, kunci di sabuk, tas kain kosong. Ia tidak menyebut siapa pun sebagai pelaku, tidak menyebut Maya, dan hanya berkata "Saya tidak menulis itu." tentang label. Bekas luka tipis di pelipis sampai rahang disebut sekilas di narasi (petunjuk halus, bukan jawaban). Dua twist opsional yang menyangkut Ratna (Maya menyamar, Ratna pernah mencoba menyelamatkan Maya) **tidak dibuka**.
- **Jejak Bima:** potongan pita di meja kerja berujung goresan yang sama dengan ujung pita Bab 2 (bila Nara membiarkan pita habis), dengan huruf "B". Rekaman yang sengaja dipotong. Kunci cadangan di ruang utilitas dan pesan terakhir Bima tidak disentuh di bab ini (untuk Bab 4 sampai 6).
- **Bukti baru:** delapan, dengan reliabilitas berbeda-beda, termasuk satu jebakan (berita acara pemasangan peralatan keamanan 1998, palsu) dan satu yang Terverifikasi lewat dua sumber terpisah (ruang rekam, lewat buku catatan Maya dan foto). Lihat `docs/evidence-system.md`.
- **Linimasa:** peristiwa kedelapan, Maya mulai membangun ruang rekam (Januari 2004), harus ditaruh paling awal. Bab 3 tuntas bila dinding terbuka, keputusan diambil, ruang rekam Terverifikasi, berita acara terbongkar palsu, dan linimasa tersusun benar.

**Yang sengaja tidak dijawab di Bab 3** (keputusan 1, 2, 3, 8, 12, 13 tetap terbuka): siapa yang menyunting kaset pertama (hanya diketahui bahwa master berbeda dari rekaman arsip), siapa yang mengetik di dalam dinding, siapa yang menulis label dan menghapus kaset, siapa yang memahat tujuh nama di pelat, siapa yang meletakkan berita acara palsu, suara Nara dewasa atau kecil.

**Flag untuk bab berikutnya:** `keputusan_salinan`, `punya_salinan`, `dinding_terbuka`, `pelat_ditemukan`, `masuk_ruang_rekam`, `ratna_datang`, `ratna_pergi`, serta flag Bab 2 yang tetap dibawa (`keputusan_rekaman`, `pita_macet`, `pita_terpotong`, `nara_goyah`).

## 6. Tiga twist wajib

Ketiganya dari brief. Penempatan di bab adalah usulan.

**Twist 1: Kamar 307 bukan kamar kutukan, melainkan ruang bukti buatan Maya.** Dipasang dari Bab 1 (suara dari dinding, kamar yang terlalu rapi), dibuka di Bab 3 lewat panel dinding dan kaset. Pemain mendapat petunjuk bahwa kutukan hanyalah cerita yang dipakai jaringan untuk menakut-nakuti tamu.

**Twist 2: Bima masuk hotel karena pesan dari Nara, tetapi Nara tidak pernah mengirimnya.** Dipasang dari Bab 2 (nama kedelapan, Bima), dibuka di Bab 5 saat Bima berkata: "Aku datang karena kamu yang memintaku." Bukti pesan itu bisa berstatus Tidak stabil, Terkontaminasi, atau Palsu tergantung bagaimana pemain membandingkannya.

**Twist 3: Nara pernah ada di hotel pada malam Maya dibunuh. Ia anak yang membuka pintu, tetapi ia tidak membunuh Maya. Ia hanya membuka pintu untuk seseorang yang ia percaya.** Dipasang dari Bab 1 (nama di daftar), dibuka di Bab 6. Rekaman terakhir bisa dibaca dua cara tergantung bukti pemain (bagian 9, "Kamu yang membuka pintu itu").

## 7. Tiga twist opsional

Ditemukan atau tidak, tidak mengubah tiga twist wajib.

1. **Bu Ratna pernah mencoba menyelamatkan Maya, tetapi gagal.** Dalam usulan: Ratna meneleponi polisi malam itu, panggilannya diputus, dan ia sempat berlari ke lantai 3 setelah semuanya terlambat. Petunjuk di Bab 4 dan Bab 5.
2. **Dimas adalah cucu korban yang kakeknya terlibat dalam jaringan.** Petunjuk di Bab 2 (nama keluarga di buku tamu), Bab 4 (surat ancaman), dibuka di Bab 5.
3. **Maya masih hidup dan menyamar sebagai Bu Ratna selama bertahun-tahun.** Hanya terbuka lewat ending rahasia. Petunjuk halus tersebar dari Bab 1 (suara yang Bu Ratna sembunyikan di telepon), Bab 3 sampai Bab 6.

## 8. Jejak Bima

Bima aktif meninggalkan jejak sehingga ia terasa hadir sepanjang game. Penempatan di bab adalah usulan.

| Jejak | Penemuan | Dipasang | Isi |
|---|---|---|---|
| Pesan singkat di balik lukisan | Bab 2 (dimainkan) | Bab 1: Lukisan kabut di lorong sudah miring | Pesan singkat dengan tulisan tangan Bima: "Jangan jawab ketukannya." |
| Nomor kamar di kertas sobek | Bab 2 (dimainkan, digabung dengan jejak di atas) | Bab 2: buku tamu | Kertas yang sama bertuliskan "307 > 300": nomor yang mengarah ke ruang utilitas. Tepinya pas dengan halaman yang dirobek dari buku tamu |
| Rekaman yang sengaja dipotong | Bab 2 (benih, hanya bila pita dibiarkan habis) dan Bab 3 | Bab 2: rekaman pertama | Bima memotong rekaman agar bagian paling berbahaya tidak jatuh ke tangan jaringan, dan meninggalkan petunjuk di titik potongnya (di Bab 2: panah dan huruf B dengan pensil) |
| Kunci cadangan di ruang utilitas | Bab 4 atau 5 | Bab 1: Pintu ruang utilitas dengan gembok baru | Kunci menuju ruang bawah tanah (pasangan kunci cadangan milik Pak Hadi) |
| Pesan terakhir | Bab 5 atau 6 | Seluruh game | "Jangan percaya yang mengaku menyelamatkanmu." (usulan: menunjuk Bu Ratna, bukan Pak Hadi) |

Bagian "dipasang" memastikan Bab 1 sudah menanam benih kecil: Lukisan kabut dan Pintu ruang utilitas sudah bisa diperiksa dan mencatat flag (`lukisan_miring_dilihat`, `utilitas_dilihat`) untuk dipakai bab berikutnya. Bab 2 memanen dua benih pertama (lukisan dan utilitas) dan menanam benih ketiga (ujung pita).

## 9. Empat ending

Syarat tiap ending adalah usulan, bisa diubah. Bukti yang dihitung adalah bukti dengan status Terverifikasi di akhir Bab 6.

| Ending | Isi (dari brief) | Syarat (usulan) |
|---|---|---|
| 1. Kebenaran Terbuka | Nara menyelamatkan Bima dan menyerahkan bukti. Hotel ditutup, tetapi jaringan Pak Arya belum sepenuhnya hilang. | Bima dibawa naik di Bab 5, atau Nara memilih "menyelamatkan Bima" di Bab 6, dan paling sedikit tiga bukti inti Terverifikasi. |
| 2. Keadilan Pahit | Nara menyebarkan bukti, tetapi Bima tidak selamat. Nara kehilangan adiknya untuk kedua kalinya. | Nara memilih "menyebarkan bukti" saat Bima belum dibawa keluar (Bab 5: mencari rekaman terakhir dulu). |
| 3. Hotel Menang | Nara memilih diam demi menyelamatkan Bima. Kamar 307 tetap beroperasi. Tamu berikutnya check-in. | Nara memilih "menghapus rekaman", atau bukti inti masih Tidak stabil, Terkontaminasi, atau Palsu sehingga tidak ada yang bisa diserahkan. |
| 4. Ending Rahasia | Nara menemukan bahwa Maya masih hidup. Maya telah menyamar sebagai Bu Ratna dan menjaga hotel agar tidak ada anak lain mengalami nasibnya. | Nara memilih "mengungkap masa lalunya" dan lima bukti petunjuk Ratna-adalah-Maya semuanya Terverifikasi (suara, bekas luka, tulisan tangan, buku besar, dan ucapan Pak Hadi). |

Penjelasan rahasia (usulan, bisa diubah): perempuan yang meninggal di Kamar 307 malam itu adalah Ratna asli, resepsionis muda yang berbalik menolong Maya dan mengenakan mantel Maya untuk mengelabui Arya. Maya selamat dengan wajah terluka, lalu mengambil identitas Ratna. Selama bertahun-tahun ia tetap berada di dalam hotel supaya mikrofon di dinding terus merekam dan jaringan tidak memindahkan korban baru ke tempat yang tidak terjangkau. Konsekuensinya berat: ia membiarkan tujuh orang hilang demi bukti yang cukup kuat. Ini sengaja dibuat abu-abu.

### "Kamu yang membuka pintu itu" (usulan, bisa diubah)

Kalimat Maya dalam rekaman terakhir bisa dibaca dua cara. Mekanisme dua bacaan ini sepenuhnya usulan:

- Salinan yang sudah dirusak (versi yang pertama kali ditemukan): kalimatnya berhenti di sana. Terdengar seperti tuduhan, dan suara itu berubah menjadi suara Nara.
- Kaset bersih (hanya bisa dikumpulkan bila pemain menyimpan salinan di Bab 3 dan membandingkannya): kalimat sambungannya terdengar, "Bukan salahmu. Pulanglah ke ibumu."

Pemain yang tidak membandingkan keduanya tetap mendapat ending, tetapi hanya pemain yang membandingkan yang melihat Twist 3 sebagai pembebasan, bukan penghukuman.

## 10. Kronologi kebenaran

Semua isi bagian ini adalah **usulan, bisa diubah**, kecuali yang tertulis di brief (premis, empat misteri, tokoh, tiga twist wajib).

Urutan peristiwa sebenarnya, dari yang paling lama:

1. **Puluhan tahun lalu.** Pak Arya membangun Hotel Aruna dari uang jaringan pemerasan dan penyelundupan. Hotel dipakai sebagai tempat bertemu dan, kemudian, sebagai tempat menghilangkan orang yang dianggap berbahaya. Di depan umum ia dermawan.
2. **Dua puluh dua tahun lalu, beberapa bulan sebelum malam itu.** Maya, 19 tahun, menemukan buku besar ayahnya. Ia mengubah Kamar 307 menjadi ruang rekam: mikrofon dan kabel di dalam dinding, panel yang menyimpan kaset. Tujuannya mengumpulkan bukti, bukan menjebak siapa pun. Ratna muda, resepsionis, masih informan Arya, mulai berpihak pada Maya.
3. **Malam kematian Maya, pukul 03.00 sampai 03.13.** Maya merekam 13 menit terakhirnya. Pintu servis di ujung lorong lantai 3 terkunci dari dalam. Pak Hadi, yang anaknya disandera Arya, meminta Nara (9 tahun, tinggal di paviliun staf karena ibunya bekerja di hotel) membukakan pintu itu dengan alasan "bapak lupa bawa kuncinya, tolong dari dalam". Nara membukanya. Arya dan Hadi lewat. Maya membuka pintu 307, melihat Nara di lorong, dan berkata: "Kamu yang membuka pintu itu."
4. **Setelahnya.** Arya menyingkirkan Maya. Versi resmi: Maya jatuh dari tangga. Ratna mencoba menolong dan gagal (panggilannya ke polisi diputus Arya dari saluran lain). Nara dibawa pergi ibunya dengan uang tutup mulut. Kasetnya disalin, salinan pertama diedit (suara Maya diganti suara Nara kecil) agar siapa pun yang menemukannya mengira Nara terlibat.
5. **Tahun-tahun berikutnya.** Jaringan memakai teh selamat datang yang dicampur obat. Obat bekerja tepat 13 menit. Pukul 03.13, tim bergerak lewat poros servis di belakang dinding Kamar 307 ke ruang bawah tanah. Tujuh orang hilang dalam dua puluh dua tahun terakhir: wartawan, auditor, notaris, polisi, kurir (kakek Dimas), perawat, bekas sopir. Nama, umur, dan tahunnya ada di tabel "Tujuh korban" di bawah. Mikrofon di dinding tetap menyala dan merekam persepsi terakhir mereka, bercampur halusinasi akibat obat. Itulah "rekaman yang bisa menipu".
6. **Dua tahun lalu.** Arya meninggal. Jaringan terus bergerak lewat prosedur tertulis.
7. **Tiga tahun lalu.** Dimas menulis surat ancaman kepada Arya setelah menemukan nama kakeknya di catatan hotel. Ia melamar kerja sebagai resepsionis malam.
8. **Dua minggu sebelum cerita.** Bima mendapat pesan dari nomor lama Nara (usulan: dikirim Bu Ratna), memintanya datang ke Hotel Aruna. Ia check-in di Kamar 307 pada tanggal 9, pukul 21.10. Teh selamat datangnya ditukar Pak Hadi. Bima dipindahkan ke ruang bawah tanah dalam keadaan hidup, dan register hotel ditulis ulang supaya ia tampak check-out pukul 02.40.
9. **Hari cerita.** Nara tiba, memaksa Dimas memberikan Kamar 307, dan mendengar daftar nama dibacakan oleh mikrofon dinding yang masih hidup.

### Tujuh korban (usulan, bisa diubah)

Ditulis saat Bab 2 dikerjakan (13 Des 2026), tahun sekarang 2026. Urutan sama dengan buku tamu dan dengan suara yang membacakan daftar di Bab 1, kecuali yang ketujuh. Perannya mengikuti keputusan 10 (wartawan, auditor, notaris, polisi, kurir, perawat, bekas sopir).

| No | Nama | Umur saat hilang | Pekerjaan | Tahun hilang |
|---|---|---|---|---|
| 1 | Hendra Pratama | 41 | wartawan | 2006 |
| 2 | Sulastri | 38 | perawat | 2009 |
| 3 | Surya Atmadja | 52 | notaris | 2012 |
| 4 | Wiryo Kusnadi | 61 | kurir (kakek Dimas, Dimas bernama belakang Kusnadi) | 2014 |
| 5 | Lestari Anggraini | 44 | auditor | 2017 |
| 6 | Bambang Harun | 58 | bekas sopir | 2020 |
| 7 | Gunawan Setiadi | 49 | polisi | 2023 |
| 8 (bukan korban jaringan lama) | Bima Prameswari | 26 | wartawan lepas | tanggal 9 bulan ini, masuk 21.10 |

Catatan untuk penulisan bab berikutnya:

- Nama keluarga Dimas ("Kusnadi") hanya muncul sebagai papan nama cadangan di laci dan dibantah Dimas sebagai "nama yang sangat umum". Bab 2 menanamnya, Bab 4 (surat ancaman) dan Bab 5 membukanya (twist opsional 2).
- Suara dinding di Bab 1 membacakan enam nama lalu "Nara Prameswari", tidak menyebut Gunawan Setiadi (korban ketujuh). Bab 2 hanya mencatat bahwa nama itu tidak disebut. Alasannya belum diputuskan (keputusan 12).
- Nama keluarga semula "Santoso" dan "Hadiwijaya", diganti koordinator menjadi "Kusnadi" dan "Anggraini" (13 Des 2026): "Santoso" terlalu mirip keluarga Santosa di game lain Ciptasa (Rumah Terakhir), dan "Hadiwijaya" bisa disangka petunjuk bahwa korban kelima kerabat Pak Hadi, padahal tidak.
- Jarak antarkorban kira-kira tiga tahun. Korban pertama (2006) dua tahun setelah malam kematian Maya (2004).

## 11. Keputusan yang menunggu Fikar

Semua yang di bawah ini adalah **usulan, bisa diubah**. Tidak ada yang sudah final. Kode dan data saat ini mengikuti usulan, tetapi mengubahnya murah di tahap sekarang dan mahal di Bab 4 dan seterusnya.

1. **Siapa yang sebenarnya membunuh Maya?** Usulan: Pak Arya sendiri, dibantu Pak Hadi yang dipaksa. Empat lapis versi (resmi: kecelakaan di tangga; versi Dimas dari catatan kakeknya: Bu Ratna orang terakhir yang melihat Maya; versi Bu Ratna: Arya, tetapi ia gagal menolong; kaset yang diedit: Nara terlibat). Dengan usulan ini jawaban tuduhan di `data/mysteries.js` adalah `arya`.
2. **Siapa orang yang dipercaya Nara kecil?** Usulan: Pak Hadi. Alasan: brief menyebut ia tahu lebih banyak tentang masa lalu Nara dan menyimpan kunci ruang bawah tanah, jadi cocok sebagai orang yang memintanya membukakan pintu dan yang menebus kesalahan itu dengan menyelamatkan Bima.
3. **Siapa pengirim pesan palsu ke Bima?** Usulan: Bu Ratna, dengan nomor lama Nara, atas nama jaringan yang ingin Nara kembali. Ada kemungkinan lain yang membuka ending rahasia: Maya (dalam peran Ratna) yang mengirimnya karena membutuhkan Nara sebagai saksi untuk membuka kaset terakhir. Perlu diputuskan, karena kemungkinan kedua membuat Maya lebih abu-abu secara moral.
4. **Seperti apa kematian Maya sebenarnya, dan apakah Ratna asli yang meninggal?** Usulan: ya, perempuan yang meninggal adalah Ratna asli. Ini hanya terungkap di ending rahasia.
5. **Apakah ada dari tujuh orang itu yang masih hidup?** Usulan: tidak ada. Bima satu-satunya yang selamat karena Pak Hadi menukar tehnya. Alternatif: satu orang lagi hidup tetapi tidak bisa bicara.
6. **Apakah Pak Arya benar-benar sudah meninggal?** Usulan: ya, dua tahun lalu. Pengaruhnya hidup lewat Prosedur 03.13. Alternatif: ia masih hidup, tidak sadarkan diri, di ruang tertutup di paviliun.
7. **Bagaimana syarat tiap ending?** Usulan ada di bagian 9. Pembagian yang paling perlu diputuskan: apakah menghapus rekaman selalu berujung Hotel Menang, dan apakah "mengungkap masa lalunya" tanpa lima bukti petunjuk Ratna-Maya berujung Kebenaran Terbuka atau Hotel Menang.
8. **Siapa yang menyunting kaset pertama (suara Maya berubah menjadi suara Nara)?** Usulan: orang jaringan yang bekerja untuk Arya, dengan tujuan membuat Nara meragukan dirinya. Alternatif: Maya sendiri, sebagai jebakan untuk menguji apakah seseorang bisa dipercaya. **Bab 2 sudah memainkan rekamannya tetapi tidak menjawab ini**: suara itu hanya "terdengar seperti suaramu", dan transkrip palsu di rak (yang menutup kalimat Maya dengan "tidak akan bertanya lagi") hanya terbongkar sebagai palsu, tanpa penulis atau motif. Bila penyuntingnya orang jaringan, transkrip itu kemungkinan ditulis oleh pihak yang sama untuk menyembunyikan sambungan. Ini perlu diputuskan sebelum Bab 3.
9. **Bagaimana Dimas dan Bu Ratna diperlakukan di Bab 4 sesuai pilihan Bab 1?** Usulan: pemain yang menekan Dimas di Bab 1 akan mendapat Dimas yang tertutup di Bab 4, sedangkan pemain yang membujuk mendapat Dimas yang membuka surat ancamannya sendiri. Bu Ratna sebaliknya.
10. **Nama dan latar tujuh korban.** Usulan peran: wartawan, auditor, notaris, polisi, kurir (kakek Dimas), perawat, bekas sopir. **Sudah ditulis sebagai usulan saat Bab 2** (tabel "Tujuh korban" di bagian 10): nama, umur, dan tahun hilang. Tinggal disetujui atau diubah Fikar. Mengubahnya berarti mengubah `story/bab2/` (buku tamu, bukti, linimasa) dan `data/timeline.js`.
11. **Umur Nara dan Bima saat malam kematian Maya (usulan 9 dan 4 tahun).** Mengubahnya mengubah ingatan Nara dan jalan cerita Bab 6.
12. **Mengapa suara dinding di Bab 1 hanya membacakan enam dari tujuh nama korban, lalu Nara?** Usulan: Gunawan Setiadi (polisi, 2023) adalah korban yang paling baru dan paling dekat ke Bab 5 ("Malam Ketujuh"): ia dibawa ke ruang bawah tanah dan masih diperlakukan berbeda dari yang lain, sehingga namanya tidak masuk daftar "rekaman yang sudah selesai". Bab 2 hanya mencatat ketidakhadiran namanya sebagai kejanggalan. Alternatif: suara itu mengikuti daftar yang sudah disalin Bima.
13. **Seperti apa suara "Nara" di rekaman Bab 2: Nara dewasa atau Nara kecil?** Bab 2 sengaja ambigu, teks hanya menyebut "terdengar seperti suaramu". Bila Nara dewasa, rekaman 2004 itu pasti disunting baru-baru ini (petunjuk kuat penyuntingan oleh orang jaringan). Bila Nara kecil (usulan bagian 10, poin 4), penyuntingan terjadi dua puluh dua tahun lalu dan Nara mengenali suaranya sendiri sebagai anak. Perlu diputuskan sebelum Bab 3 menyajikan kaset bersih.

### Keputusan baru dari Bab 3 (usulan, bisa diubah)

Dibuat saat membangun Bab 3 tanpa menunggu jawaban Fikar. Tidak mengunci jawaban 1, 2, 3, 8, 12, dan 13 di atas.

14. **Maya membangun ruang rekam sendirian pada Januari 2004.** Nara mengenal Maya: foto di papan bertanggal Februari 2004 berisi dua orang dan tulisan "Maya dan N.". Nara memang tinggal di hotel itu waktu kecil, tetapi ia tidak ingat pernah bertemu Maya. Mengubah ini mengubah `ev_foto_maya_nara`, `ev_catatan_maya`, dan `t_maya_bangun`.
15. **Pelat tujuh nama dipahat belakangan oleh tangan yang tidak disebut.** Nama-namanya dengan alat yang berbeda-beda (dalam dan tegas, tipis seperti jarum). Bab 3 tidak menyebut siapa pemahatnya atau mengapa nama Gunawan ada di pelat padahal suara dinding tidak membacakannya (keputusan 12 tetap terbuka).
16. **Master M.W. 1 berakhir dengan Maya berkata "Aku tidak akan menyentuhnya lagi."** Rekaman arsip Bab 2 ("pernah ada di sini") jadi hasil suntingan, tanpa penyunting. Keputusan 8 tetap terbuka: hanya terbukti bahwa kaset arsip bukan master.
17. **Label "Jangan biarkan Nara tahu." tidak ada penulisnya.** Bu Ratna hanya berkata "Saya tidak menulis itu." Kaset itu terhapus bersih. Isinya tidak diketahui.
18. **Bu Ratna tahu ruang rekam itu ada.** Ia datang tepat setelah semuanya ditemukan, tidak menyebut nama siapa pun, tidak menyebut Maya, dan membawa tas kain kosong. Bekas luka tipis di wajahnya hanya sekilas (petunjuk halus untuk twist opsional yang tidak dibuka).
19. **Huruf "B" di potongan pita adalah Bima atau "bawah"** (ruang bawah tanah). Bab 3 menampilkan panah ke bawah dan tidak memilih salah satu.
20. **Flag `keputusan_salinan` dan `punya_salinan` dipakai di Bab 6, mengikuti mekanisme dua bacaan di bagian 9.** `salin`: Nara memegang kaset M.W. 5 (rekaman terakhir) yang sengaja tidak diputar di Bab 3, jadi Bab 6 bisa menyajikan kaset bersih ("Bukan salahmu. Pulanglah ke ibumu.") bila pemain membandingkannya dengan salinan yang dirusak. `serahkan`: kaset ada di tangan Bu Ratna, Bab 6 hanya menyajikan salinan yang dirusak (terdengar seperti tuduhan), kecuali bab-bab sebelumnya memberi jalan lain. Kaset M.W. 2 sampai 4 tidak diputar di Bab 3.
21. **Suara mesin ketik dari dalam dinding tidak dijelaskan.** Ruang rekam kosong dan tidak ada mesin ketik di dalamnya.
22. **Penulis berita acara 1998 tidak ditunjuk.** Dokumen itu palsu karena bertentangan dengan buku catatan Maya, tanpa penulis atau motif.
23. **Kabel mikrofon ruang rekam juga tersambung ke telepon kamar.** Ini yang menjelaskan statis di telepon pada Bab 1 (tetap tanpa menjelaskan suara yang lewat di dalamnya).

Yang masih menunggu jawaban Fikar sebelum Bab 4 sampai 6: keputusan 1, 2, 3, 8, 12, dan 13 (siapa pembunuh Maya, siapa orang yang dipercaya Nara kecil, siapa pengirim pesan palsu, siapa penyunting kaset, mengapa Gunawan tidak dibacakan, suara Nara dewasa atau kecil). Bab 4 butuh 1 dan 9, Bab 5 butuh 2, 3, 5, dan 12, Bab 6 butuh 4, 6, 7, 11, dan 13.

