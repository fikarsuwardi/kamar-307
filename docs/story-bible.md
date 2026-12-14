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

Ringkasan di tabel mengikuti `story/chapters.js`. Bab 1 sampai Bab 6 bisa dimainkan penuh. Bab 6 punya dua tahap: **Tahap A** (rekaman terakhir Maya, Twist 3, pesan terakhir Bima, dua bukti Ratna-Maya yang tersisa, dan antarmuka tuduhan) dan **Tahap B** (keputusan akhir di lobi dan empat ending). Permainan kini bisa dimainkan dari layar judul sampai salah satu dari empat ending.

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

### Bab 4 yang bisa dimainkan (13 Des 2026)

Isi yang dimainkan di `story/bab4/` dan cabang `chapter >= 4` di `story/bab1/rooms.js`. Kecuali yang tertulis "dari brief", semuanya **usulan, bisa diubah**.

**Alur:** Bab 4 dimulai di Kamar 307 pukul 05.06. Telepon di meja berdering lalu terputus (peristiwa khas bab), hening 2,2 detik, dan lift berhenti total. Tangga utama gelap (satu aliran dengan lift), jadi naik dan turun lewat tangga servis: pintu besi dengan gerendel yang tangan Nara kenali tanpa ia tahu mengapa. Di tangga servis ada Pak Hadi yang menyapu, pintu besi bergembok ke bawah (tidak bisa dibuka di Bab 4), dan pintu PENGELOLA ke kantor Bu Ratna. Nara mewawancarai Dimas di meja resepsi dan Bu Ratna di kantornya, memeriksa rak berkas dan meja Bu Ratna, membuka gembok sandi ruang utilitas di ujung lorong lantai 3 (teka-teki), mengambil cetakan catatan sambungan PABX, memutar pita jalur 1, lalu kembali ke meja resepsi untuk memutuskan siapa yang ia percaya.

- **Dua versi malam yang sama (dari brief, isinya usulan):** Dimas, dari buku kecil kakeknya Wiryo Kusnadi yang hilang, menyebut Bu Ratna naik ke 307 pukul 02.55, turun pukul 03.20 memakai mantel Maya, tidak ada telepon ke polisi, dan Maya ditemukan pukul 03.40 di dasar tangga servis. Bu Ratna menyebut ia di meja resepsi, mendengar teriakan dari lantai tiga sekitar pukul 03.00, menelepon polisi (teleponnya mati di tengah kalimat), berlari naik dan terlambat, dan Pak Arya yang harus bertanggung jawab. Tidak ada versi yang menyebut pembunuhnya secara pasti. Keputusan 1 tetap terbuka.
- **Penemuan besar (dari brief):** surat ancaman Dimas kepada Pak Arya (Oktober 2024) dan panggilan Bu Ratna ke polisi yang diputus. Log PABX mencatat panggilan dari jalur 1 (resepsi) ke 110 pukul 03.00 yang terputus setelah 38 detik, dengan satu sambungan lain masuk di detik yang sama dari "Kantor P_" (satu huruf hilang di cetakan). Pita jalur 1 memuat suara perempuan muda: "Halo, polisi? Saya Ratna, dari Hotel Aruna. Tolong, di lantai tiga ada yang" lalu satu klik tajam.
- **Event audio khas (dari brief):** `panggilan_terputus` di pembuka (dikunci oleh tes). Pita jalur 1 (`rekaman_telepon_2004`) memuat peristiwa serupa di dalam ruang utilitas. Suara yang tidak dijelaskan: tangis anak jauh di atas tangga servis (`tangis_jauh`). Keheningan 2,2 detik: `hening_sambungan`.
- **Keputusan pemain (dari brief):** `keputusan_percaya` = `ratna` atau `dimas`, sekaligus siapa yang diberi tahu tentang rekaman. Percaya Bu Ratna: Dimas dingin (`dimas_dingin`), Bu Ratna memberi akses (`ratna_beri_akses`). Percaya Dimas: Bu Ratna dingin (`ratna_dingin`, memunggungi Nara di kantornya), Dimas memberi kunci (`dimas_beri_kunci`). Kantor Bu Ratna tidak pernah dikunci mati, jadi jalan ke jebakan (laporan 2004) tetap terbuka setelah keputusan.
- **Perubahan nyata (dari brief):** lift berhenti total dan tangga utama gelap (lobi dan lorong berubah, hotspot berganti menjadi pintu servis), Dimas selalu di meja, dan setelah keputusan Dimas dan Bu Ratna memperlakukan Nara berbeda (dingin atau terbuka).
- **Rute wawancara (keputusan 9):** Dimas dan Bu Ratna selalu berlawanan. Bila Bab 1 dijalani dengan `sabar`, Dimas terbuka (bercerita, menyerahkan salinan suratnya, menunjuk PABX) dan Bu Ratna tertutup (versi pendek, tidak menyebut panggilan, lemari tidak dibuka). Bila `ancam`, Dimas tertutup (satu hal saja, menunjuk lemari Bu Ratna) dan Bu Ratna terbuka (versi lengkap, menyebut panggilan dan PABX, membuka laci kedua lemari arsip tempat surat). Dua rute sama-sama sampai ke surat dan log. Dialog keduanya juga bereaksi terhadap `keputusan_salinan` dan `nara_goyah`.
- **Teka-teki gembok sandi:** kode 0, 3, 1, 3. Tiga tombol (0, 1, 3) mengilap dan tujuh lainnya berdebu. Jam lobi dan jam tangan Bima sama-sama berhenti di 03.13, jadi satu angka dipakai dua kali. Empat angka dinilai sekaligus, salah mengembalikan semuanya (tanpa umpan balik per angka, tanpa hukuman lain), tiga petunjuk bertingkat dari "Periksa tombol-tombolnya" (samar, lebih jelas, jawaban). Semua tombol adalah hotspot asli, bisa disentuh dan diraih keyboard. Keadaan disimpan di flag (`gk_n`, `gk_d1` sampai `gk_d3`, `gk_salah`, `gk_petunjuk`), jadi simpan dan muat di tengah teka-teki aman.
- **Pak Hadi (dari brief, dikenalkan singkat):** tukang kebun tua, kunci di pinggang, satu kunci berekor benang merah yang sudah pudar. Ia menyapu tangga yang bersih dan menyebut dulu ada empat kunci ke pintu bawah (dua yang ia tahu). Siapa dia bagi Nara kecil (keputusan 2) **tidak dijawab**.
- **Jejak Bima:** kunci cadangan berbenang merah di kotak sekering ruang utilitas (benih sejak Bab 1, dipanen di sini) memakai model yang sama dengan kunci Pak Hadi dan cocok dengan pintu bawah berantai yang mengilap. Pintu bawah **tidak dibuka** dan pesan terakhir Bima **tidak disentuh** (untuk Bab 5 dan 6).
- **Bukti baru:** delapan, dengan lima jenis (surat, dokumen, kesaksian, rekaman, kunci), satu jebakan (laporan polisi 2004, Palsu setelah dibandingkan dengan log PABX), dan beberapa yang Terverifikasi lewat sumber terpisah (surat Dimas lewat buku tamu dan pelat nama; log, pita, dan kesaksian Bu Ratna saling menguatkan). Kesaksian Dimas langsung Terkontaminasi. Lihat `docs/evidence-system.md`.
- **Linimasa:** tiga peristiwa baru (total sebelas): Bu Ratna menelepon polisi (Maret 2004), surat Dimas (Oktober 2024), Pak Arya meninggal (Desember 2024). Bab 4 tuntas bila keputusan diambil, surat Dimas Terverifikasi, laporan 2004 terbongkar palsu, dan sebelas peristiwa tersusun benar.

**Yang sengaja tidak dijawab di Bab 4** (keputusan 1, 2, 3, 8, 12, 13 tetap terbuka): siapa pembunuh Maya, siapa yang memutus panggilan (hanya "Kantor P_": Pemilik atau Pengelola), siapa yang menaruh laporan 2004 (cap masih basah, tidak ada penulis), siapa Bu Ratna sebenarnya (tulisan tangan hanya petunjuk, bekas luka disebut sekilas), siapa Pak Hadi bagi Nara kecil, siapa pengirim pesan palsu, siapa penyunting kaset, suara Nara dewasa atau kecil. Kaset M.W. 5 tetap tidak diputar.

**Flag untuk bab berikutnya:** `keputusan_percaya`, `dimas_dingin`, `ratna_beri_akses`, `ratna_dingin`, `dimas_beri_kunci`, `surat_dari_dimas`, `lemari_dibuka`, `lead_lemari_dimas`, `tahu_pintu_bawah`, `hadi_bicara`, `hadi_ditanya_kunci`, `masuk_tangga_servis`, `gerendel_dikenal`, `masuk_utilitas`, `kabel_utilitas_dilihat`, `utilitas_terbuka`, serta semua flag lama yang tetap dibawa (`keputusan_dimas`, `keputusan_salinan`, `punya_salinan`, `keputusan_rekaman`, `pita_macet`, `pita_terpotong`, `nara_goyah`, `dinding_terbuka`).

### Bab 5 yang bisa dimainkan (13 Des 2026)

Isi yang dimainkan di `story/bab5/` dan cabang `chapter >= 5` di `story/bab1/rooms.js` (lobi, lift, Kamar 307) dan `story/bab4/rooms.js` (tangga servis, kantor Bu Ratna). Kecuali yang tertulis "dari brief", semuanya **usulan, bisa diubah** (keputusan 34 sampai 43 di bagian 11).

**Alur:** Bab 5 dimulai di lobi pukul 05.52. Lift berhenti di lantai yang tidak ada, lampu lobi padam, dan pintu depan dikunci dari sisi luar (rantai dan gembok di balik kaca). Satu-satunya jalan lain adalah pintu besi GUDANG di dasar tangga servis, yang punya **dua gembok**: yang tua di badan pintu (kunci cadangan berbenang merah dari Bab 4) dan yang baru berantai. Gembok baru dibuka dengan kunci dari orang yang dipercaya di Bab 4. Jalur Bu Ratna: ia membuka dengan kunci induknya lewat dialog, ikut turun, dan menunggu di lorong (`ratna_ikut`). Jalur Dimas: Nara sendiri memakai salinan kunci kakek Dimas, kaku, tiga percobaan, dan tiba empat belas menit lebih lambat (06.19, jalur Bu Ratna 06.05). Pintu dibuka: hening tiga detik, lalu napas berat di belakang Nara (peristiwa dari brief), tanpa ada siapa pun. Di bawah ada lorong beton yang panjangnya sama dengan lorong lantai 3, enam ceruk berisi barang enam tamu (kartu pers, tas perawat, stempel notaris, tas kurir W.K., kalkulator dan map audit, sarung tangan sopir), papan nama di ujung, pintu arsip, dan pintu sel ketujuh. Pintu sel tanpa lubang kunci: tujuh pelat nama kuningan, tata letak tidak berurutan. Papan di ujung lorong menunjukkan enam nama bercap SELESAI dan satu tidak (Gunawan Setiadi, 2023), dan itu pelat yang membuka sel. Di dalam sel, Bima duduk di ranjang lipat, kurus dan hidup. Telepon berdering satu kali (peristiwa dari brief).

- **Penemuan besar (dari brief):** ruang bawah tanah dan Bima hidup, dan pesan "dari Nara" di ponsel Bima yang bukan dari Nara (Twist 2). Bima berkata "Aku datang karena kamu yang memintaku." Nara tidak pernah menulis pesan itu: riwayat ponselnya sendiri tidak mencatat satu pun pesan ke Bima sejak nomor lama diputus dua tahun lalu. Pesan hanya terbukti **bukan dari Nara**, pengirimnya tidak dijawab.
- **Bima tidak mau menjelaskan mengapa ia ada di hotel (dari brief):** tiap kali ditanya ia berkata "Belum, Nara", "Aku akan menjelaskan sisanya di atas". Yang ia jawab hanya teh yang rasanya biasa, dua orang yang membawanya turun sesudah pukul 03.13 (satu menahan kepalanya supaya tidak terbentur anak tangga), dan makanan hangat yang datang tiap pagi dari pintu logam kecil di belakang sel. Kunci laci kelima di lehernya. Petunjuk halus (bukan jawaban) bahwa ia sudah curiga ia dipancing dan datang juga: "Aku tahu pintu mana yang akan dikunci", "Aku sudah berjanji tidak menyebut namanya".
- **Event audio khas (dari brief):** `nara_dekati_bawah_tanah` (napas berat di belakang) dan `nara_temukan_bima` (telepon berdering sekali). Keheningan mendadak tiga detik sebelum pintu bawah (`hening_sebelum_pintu_bawah`), suara acak khas tetes air (`tetes_air`), suara yang tidak dijelaskan lift berhenti di lantai yang tidak ada (`lift_berhenti_lantai_minus`). Peristiwa baru yang hanya memakai resep lama: `pintu_depan_dikunci`, `pelat_sel_salah`, `sel_dibuka`, `bima_dibawa_pergi`. Tidak ada kejutan keras.
- **Keputusan pemain (dari brief):** `keputusan_bima` = `bawa_naik` (Bima dibawa naik ke lobi sekarang, Pak Hadi menahan pintu di atas tangga tanpa bertanya, kunci laci kelima tetap di leher Bima) atau `cari_rekaman` (Nara menerima kunci laci, mengambil kaset dari lemari di arsip bawah, dan menemukan sel kosong: Bima dibawa pergi lewat poros sempit di belakang sel ke arah dinding Kamar 307). Nasib Bima tidak dipastikan (keputusan 40). Keputusan hanya bisa diambil sekali, sesudah Nara mendengar pesan, teh, dan laci kelima.
- **Perubahan nyata (dari brief):** lobi gelap, pintu depan terkunci dari luar, Kamar 307 terasa kosong dan dingin (tidak ada ketukan, tidak ada mesin ketik). Jalur Bu Ratna: kantornya kosong (ia menunggu di pintu besi atau di lorong bawah). Jalur Dimas: Bu Ratna dingin tetapi tetap di kantornya.
- **Teka-teki pelat sel:** satu jawaban (Gunawan), tiga petunjuk bertingkat dari "Periksa pelat-pelat itu" (samar, lebih jelas, jawaban), bisa disentuh dan diraih keyboard (tiap pelat hotspot asli berlabel "Pelat nama: nama, tahun"). Salah hanya berbunyi buntu, tanpa hukuman lain. Kemajuan di flag (`papan_dilihat`, `ps_salah`, `ps_petunjuk`, `sel_terbuka`) dan percobaan gembok jalur Dimas di `salinan_coba`, jadi simpan dan muat di tengah aman.
- **Bukti baru:** delapan, dengan satu jebakan (`ev_pesan_bima`, Palsu setelah dibandingkan dengan riwayat ponsel Nara), satu yang terkontaminasi permanen (kesaksian Bima), beberapa yang Terverifikasi lewat dua sumber terpisah (papan daftar dengan buku tamu dan pelat nama; buku besar, catatan perawat, foto sebelum luka), dan satu yang hanya ada di jalur `cari_rekaman` (kaset M.W. 5 salinan jaringan yang rusak, tidak diputar). Lihat `docs/evidence-system.md`.
- **Linimasa:** empat belas peristiwa wajib (pesan ke Bima, teh sambutan, Bima dibawa turun bertambah), lima belas bila buku besar dibaca (pemakaman "Ratna" Maret 2004, opsional). Bab 5 tuntas bila keputusan sudah diambil, pesan terbongkar palsu, kesaksian Bima dipegang, dan linimasa tersusun benar.
- **Twist opsional 2 dibuka (opsional):** buku besar di arsip bawah mencatat Wiryo Kusnadi sebagai kurir kecil sejak 2009: "ingin keluar, tidak diizinkan" (2014). Dimas mengakuinya bila Nara menyebutkannya (jalur Dimas: terbuka, jalur Bu Ratna: dingin tetapi tetap menjawab).
- **Twist opsional 3 (Ratna adalah Maya) tidak dibuka:** buku besar mencatat pemakaman "Ratna" dan gaji "Ratna" yang dibayar sejak Mei 2004 dengan tanda terima ber-g berekor panjang. Foto kartu pegawai Ratna 2003 tanpa luka dibandingkan dengan ingatan Nara tentang bekas luka Bu Ratna sekarang. Tidak ada teks yang menyatakan Ratna adalah Maya (dijaga tes). Tiga dari lima bukti keputusan 32 sudah ada (tulisan tangan, bekas luka, buku besar).

**Yang sengaja tidak dijawab di Bab 5** (keputusan 1, 2, 3, 8, 12, 13 tetap terbuka, lihat keputusan 36 dan 38 untuk yang dijawab sebagai usulan): siapa pengirim pesan palsu (hanya telepon dinding bertanda 3 di arsip sebagai petunjuk), siapa yang menukar teh Bima (hanya "rasanya biasa"), siapa dua orang yang membawa Bima dan siapa yang memberinya makan, siapa yang membawa Bima pergi di jalur `cari_rekaman`, mengapa Bima sendiri datang walau curiga, siapa orang yang dipercaya Nara kecil (Pak Hadi hanya muncul dan menahan pintu), siapa Bu Ratna, siapa yang menaruh gembok baru dan atas perintah siapa ("perintah tertulis yang saya pegang sejak Pak Arya masih ada"), apa isi kaset M.W. 5 (tidak diputar), suara Nara dewasa atau kecil. Pesan terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu.") dan rekaman terakhir ("Kamu yang membuka pintu itu") tidak dipakai di Bab 5.

**Flag untuk bab berikutnya:** `keputusan_bima` (`bawa_naik` atau `cari_rekaman`), `bima_ditemukan`, `bima_bicara`, `bima_naik`, `bima_hilang`, `punya_kunci_laci`, `m5_diambil`, `tahu_poros_belakang`, `tahu_pintu_belakang`, `ratna_ikut`, `gembok_tua_terbuka`, `gembok_baru_terbuka`, `pintu_bawah_terbuka`, `sel_terbuka`, `papan_dilihat`, `tahu_kusnadi_kurir`, `telepon_bawah_dicoba`, `hadi_ditanya_kunci`, serta semua flag lama yang tetap dibawa (`keputusan_percaya`, `ratna_beri_akses`, `dimas_beri_kunci`, `dimas_dingin`, `ratna_dingin`, `keputusan_dimas`, `keputusan_salinan`, `punya_salinan`, `keputusan_rekaman`, `nara_goyah`, `gerendel_dikenal`, `hadi_bicara`, `tahu_pintu_bawah`).

**Yang diwarisi Bab 6 dari tiap jalur (rencana, usulan):**

| Jalur Bab 5 | Keadaan akhir | Rekaman terakhir (M.W. 5) | Bima di Bab 6 |
|---|---|---|---|
| `bawa_naik` | Bima di sofa lobi, jaket Dimas di bahunya, kunci laci kelima di lehernya. Lobi gelap, pintu depan terkunci | Tetap di laci kelima arsip bawah, dikunci. Bab 6 harus menyediakan jalan kembali: Bima memberi kuncinya (ia ingin ikut turun lagi bersama Nara, bukan sendirian) | Hidup dan ada di lobi. Syarat ending Kebenaran Terbuka (Bima dibawa naik di Bab 5) terpenuhi sejak sekarang |
| `cari_rekaman` | Nara memegang kaset M.W. 5 salinan jaringan yang rusak (tidak ada dek di bawah). Sel kosong, poros sempit di belakangnya menuju dinding Kamar 307, tertutup dari atas | Salinan rusak di tangan Nara (`ev_kaset_m5_rusak`). Bab 6 memutarnya, dan di jalur `salin` (kaset asli di tas Nara) Nara membandingkannya dengan yang bersih, di jalur `serahkan` (kaset asli di brankas Bu Ratna) hanya yang rusak yang bisa diputar kecuali bab-bab sebelumnya memberi jalan lain | Hilang, nasibnya ditentukan Bab 6 (ditemukan hidup di balik dinding, atau tidak). Kebenaran Terbuka butuh Bima "diselamatkan" di Bab 6 |

Pemetaan ke empat ending (bagian 9): Kebenaran Terbuka butuh Bima ikut keluar (`bawa_naik` sekarang atau diselamatkan di Bab 6) ditambah rekaman terakhir didengar utuh. Keadilan Pahit: bukti disebar sementara Bima belum dibawa keluar (paling mudah di `cari_rekaman`). Hotel Menang: rekaman dihapus. Ending rahasia: lima bukti Ratna-Maya Terverifikasi (tiga sudah ada setelah Bab 5, tersisa suara lewat M.W. 5 dan ucapan Pak Hadi di Bab 6).

### Bab 6 Tahap A yang bisa dimainkan (14 Des 2026)

Isi yang dimainkan di `story/bab6/`, cabang `chapter >= 6` di `story/bab1/rooms.js` (lobi, meja resepsi), `story/bab3/rooms.js` (ruang rekam, palka, meja kerja), `story/bab4/rooms.js` (tangga servis, kantor Bu Ratna, ruang utilitas), `story/bab5/rooms.js` (arsip bawah), dan `data/ending.js` (data murni untuk Tahap B, belum dipakai UI). Semuanya **usulan, bisa diubah** (keputusan 44 sampai 56 di bagian 11), kecuali yang tertulis "dari brief".

**Alur:** Bab 6 dimulai di lobi pukul 07.05. Dimas tidak ada di mejanya dan meninggalkan catatan di bawah cangkir (ia pergi mencari cara membuka pintu depan dari luar, dan minta maaf soal kakeknya). Jam dinding lobi masih berhenti di 03.13. Bima ada di sofa lobi (jalur `bawa_naik`) atau terdengar mengetuk tiga kali dari balik palka di lantai ruang rekam (jalur `cari_rekaman`). Bima akhirnya menjelaskan mengapa ia datang dan menyerahkan pesan terakhirnya: "Jangan percaya yang mengaku menyelamatkanmu." (dari brief). Nara memutar rekaman terakhir Maya (M.W. 5) di salah satu dari dua dek yang masih jalan: meja kerja di ruang rekam, atau dek perekam di ruang utilitas (pemutar di ruang arsip macet, M.W. 1 tersangkut). Sebelum pita bergerak semua suara berhenti 2,8 detik. Bagian pembuka sama di kedua kaset: Pak Hadi berbisik "Cepat, Nak. Nona sudah menunggu.", kunci Kamar 307 diputar dari luar oleh tangan kecil, pintu terbuka, Maya berkata "Kamu yang membuka pintu itu." Sesudahnya kaset asli bersambung ("Bukan salahmu. Pulanglah ke ibumu.", Arya memanggil "Maya.", Maya menjawab "Ayah.", pita berhenti di tengah napas), sedangkan salinan rusak terpotong tepat sesudah "itu" dan disambung suara anak kecil: "Kamu yang membuka pintu." (tanpa "itu", dari brief). Lalu Nara memutuskan menceritakan ingatannya kepada Bima atau menyimpannya, Pak Hadi mengaku soal gerendel pintu servis dan kunci linen, Nara memeriksa gerendel itu sendiri, menemukan modem di balik telepon dinding bertanda 3, memutar kaset SAPAAN MALAM di ruang utilitas, dan Bu Ratna mengakui jalur 3. Terakhir linimasa disusun dan satu tuduhan dicatat di Catatan Kasus.

- **Penemuan besar (dari brief):** rekaman terakhir Maya, dengan Nara kecil di luar pintu (Twist 3 dengan dua bacaan, keputusan 47, usulan).
- **Event audio khas (dari brief):** suara anak "Kamu yang membuka pintu." (`nara_temukan_rekaman_kecil`). Keheningan 2,8 detik sebelum rekaman (`hening_sebelum_rekaman_terakhir`) mengikuti aturan brief "matikan ambience 2 sampai 3 detik sebelum momen penting". `nara_hampir_keluar` (semua suara berhenti total 6,5 detik, Nara hampir keluar) tetap di peta peristiwa dan **tidak dipicu** di Tahap A.
- **Perubahan nyata:** brief menyebut "hotel kosong menjelang subuh, wujudnya mengikuti ending", jadi wujud akhirnya menunggu Tahap B. Di Tahap A (usulan 51 dan 52): Dimas pergi dan meja resepsi kosong, jam dinding lobi berdetak lagi (03.14, jarum detik bergerak) begitu rekaman terakhir didengar, dan Pak Hadi menaruh sapunya.
- **Keputusan pemain di Tahap A:** `keputusan_ingatan` = `cerita` (Nara menceritakan kepada Bima bahwa ia yang membuka pintu, `bima_tahu_masa_lalu`) atau `simpan` (`bima_curiga`). Hanya mengubah dialog dan catatan, tidak mengubah keadaan Bima. Keputusan akhir (empat pilihan) **bukan** bagian Tahap A.
- **Bukti baru:** delapan, dengan satu jebakan (salinan rusak). Lihat `docs/evidence-system.md`.
- **Linimasa:** tujuh belas peristiwa (enam belas wajib, satu opsional: buku besar). Dua peristiwa baru: Pak Hadi dipaksa membuka jalan (02.45, urutan 2,5) dan Nara kecil membuka pintu Kamar 307 (urutan 3,2).
- **Akhir Tahap A:** sembilan tujuan berurutan di `story/bab6/objectives.js` terpenuhi: Bima sudah bercerita (`bima_cerita`), satu kaset M.W. 5 yang bisa diputar dipegang, rekaman terakhir diputar, `keputusan_ingatan` diambil, pengakuan Pak Hadi, gerendel servis, modem jalur 3, linimasa lengkap dan berurutan (sedikitnya enam belas peristiwa), dan satu tuduhan tercatat. Kartu akhir Tahap A saat itu: "Akhir potongan Bab 6 (bagian pertama)", dengan teks bahwa keputusan terakhir belum bisa dimainkan. (Tahap B menggantinya: kartu akhir kini "Akhir Bab 6" dengan tombol "Temui Bu Ratna di lobi".)

**Yang sengaja tidak ada di Tahap A** (dijaga tes): teks yang menyatakan Ratna adalah Maya, keputusan 4 ("hanya terungkap di ending rahasia"), kalimat "Sekarang kamu tahu.", keputusan akhir (`keputusan_akhir`), empat ending, layar ending, dan semua standar rilis Ciptasa (yang terakhir ini baru dipasang di versi 0.8.0, sesudah Tahap B).

**Peta tempat (kaset dan dek):**

| Benda | Di mana | Catatan |
|---|---|---|
| M.W. 5 asli (`ev_rekaman_terakhir_asli`) | Tas Nara (jalur `salin` dari Bab 3) | Jalur `serahkan`: di brankas Bu Ratna, tidak bisa diambil di Tahap A |
| M.W. 5 salinan rusak (`ev_kaset_m5_rusak` lalu `ev_rekaman_terakhir_rusak`) | Laci kelima lemari kaset, arsip bawah | Jalur `cari_rekaman`: sudah diambil di Bab 5. Jalur `bawa_naik`: diambil di Bab 6, Bima turun bersama Nara dan menyerahkan kunci laci dari lehernya |
| Kaset SAPAAN MALAM (`ev_suara_ratna_sekarang`) | Rak di samping dek perekam, ruang utilitas | Rekaman lama untuk jawaban otomatis saluran malam. Suara Bu Ratna yang sekarang, sengaja mirip suara Maya (nada dasar berdekatan, tidak identik) |
| Dek yang berfungsi | Meja kerja ruang rekam (`h_meja_kerja`), dek perekam ruang utilitas (`h_dek_pita`) | Pemutar ruang arsip macet |
| Modem jalur 3 (`ev_jalur_tiga`) | Di balik telepon dinding bertanda 3, arsip bawah | SIM nomor lama Nara, kabel ke kantor pengelola, stiker J3 PENGELOLA |
| Gerendel pintu servis (`ev_gerendel_servis`) | Pintu servis lantai 3, hanya setelah Pak Hadi mengaku | Hanya bisa dibuka tanpa kunci dari sisi lorong |
| Pesan terakhir Bima (`ev_pesan_terakhir_bima`) | Dari tangan Bima (jalur `bawa_naik`) atau diselipkan lewat celah palka (jalur `cari_rekaman`) | Isinya sama |

**Flag yang dibawa ke Tahap B** (semua sudah disimpan di simpanan v1, tidak ada kunci state baru):

| Flag | Arti |
|---|---|
| `keputusan_bima` (`bawa_naik` atau `cari_rekaman`), `bima_naik`, `bima_hilang` | Jalur Bab 5. Tahap A tidak mengubahnya: tidak ada yang membebaskan Bima dari palka |
| `keputusan_salinan` (`salin` atau `serahkan`), `punya_kunci_laci`, `m5_diambil` | Kaset yang bisa diputar dan jalan ke laci kelima |
| `m5_terputar`, `m5_asli_didengar`, `m5_rusak_didengar`, `m5_banding` | Kaset mana yang sudah didengar. `m5_banding` bila keduanya |
| `twist3_pembebasan`, `twist3_tuduhan` | Bacaan kalimat Maya yang pernah didengar (bisa keduanya di jalur `salin`) |
| `keputusan_ingatan` (`cerita` atau `simpan`), `bima_tahu_masa_lalu`, `bima_curiga` | Keputusan ingatan dan akibatnya pada dialog Bima |
| `bima_cerita`, `palka_didengar`, `palka_dicoba`, `palka_diperiksa` | Kemajuan di sekitar Bima dan palka |
| `hadi_mengaku`, `ratna_mengaku_jalur3` | Pengakuan Pak Hadi dan Bu Ratna |
| `jam_berdetak`, `bab6_dimulai`, `tuduhan_dibuat`, `tuntas_bab6` | Perubahan hotel, awal bab, tuduhan pertama, bab tuntas |

**Nasib Bima per jalur di akhir Tahap A:**

| Jalur | Keadaan Bima | Yang dibawa ke Tahap B |
|---|---|---|
| `bawa_naik` | Hidup, di sofa lobi, ia tahu atau curiga soal masa lalu Nara menurut `keputusan_ingatan`. Ikut ke arsip bawah bila salinan rusak dibutuhkan | Bima sudah aman: `sebar_bukti` dan `selamatkan_bima` sama-sama menuju Kebenaran Terbuka bila cukup bukti (lihat tabel pemetaan) |
| `cari_rekaman` | Hidup di poros di bawah palka lantai ruang rekam, tidak bisa dibebaskan (gembok baja baru, lubang kunci menghadap ke atas, kuncinya tidak ada). Tetap mengobrol lewat celah, diberi makan hangat tiap pagi oleh seseorang yang menutup palka itu (keputusan 46) | Tahap B menentukan siapa yang memegang kunci palka dan apakah Bima bisa diselamatkan. Lewat `sebar_bukti` pemetaan usulan berujung Keadilan Pahit, lewat `selamatkan_bima` Kebenaran Terbuka |

**Status lima bukti Ratna-Maya di akhir Tahap A** (keputusan 32, 39, dan 53): kelimanya Terverifikasi di keempat kombinasi jalur bila pemain mengambil bukti opsional Bab 5 (ceruk lorong bawah, buku besar, kotak foto). Tanpa bukti opsional itu tulisan tangan dan bekas luka bisa tetap Tidak stabil di sebagian jalur, jadi ending rahasia butuh pemain yang menjelajah.

| Bukti | Id | Terverifikasi lewat |
|---|---|---|
| Tulisan tangan | `ev_tulisan_ratna` | buku besar dan buku catatan Maya |
| Bekas luka | `ev_bekas_luka` | buku catatan perawat dan buku besar |
| Buku besar | `ev_buku_besar` | buku tamu dan pelat nama |
| Suara | `ev_suara_ratna_sekarang` | rekaman pertama, kaset master (dan kaset terakhir bila ada) |
| Ucapan Pak Hadi | `ev_ucapan_hadi` | pengakuan Pak Hadi dan kaset terakhir |

**Hasil tuduhan.** Tuduhan Maya terbuka di Bab 6 (`unlockChapter: 6`), memakai tersangka `arya`, `ratna`, `dimas`, `hadi` dan sedikitnya tiga bukti. Kekuatan: lemah (tidak ada yang Terverifikasi), sedang (satu), kuat (dua atau lebih), rapuh (ada bukti Palsu yang sudah terbongkar). `correct` dihitung dari `data/mysteries.js` (`arya`) dan **disimpan tanpa ditampilkan**, untuk epilog di Tahap B. Mencoba tuduhan lain tidak menghapus yang lama (riwayat). Hasil uji alur: tuduhan `arya` dengan salinan rusak, pengakuan Hadi, dan buku tamu rapuh di jalur `salin` (salinan rusak sudah terbongkar Palsu) dan kuat di jalur `serahkan` (salinan rusak belum terbongkar dan tampak Terverifikasi: ini jebakan yang disengaja, keputusan 47).

**Pemetaan usulan keputusan akhir ke ending** (keputusan 56; fungsi murni `endingFor` di `data/ending.js`, tidak berubah di Tahap B dan kini dipakai `Game.decide`). "Cukup bukti" berarti sedikitnya tiga dari delapan bukti inti Terverifikasi. `selamatkan_bima` selalu membuat Bima aman.

| Keputusan akhir | Ending |
|---|---|
| `hapus_rekaman` | Hotel Menang, selalu |
| `selamatkan_bima` | Kebenaran Terbuka bila cukup bukti, bila tidak Hotel Menang |
| `ungkap_masa_lalu` | Ending Rahasia bila kelima bukti Ratna-Maya Terverifikasi. Bila tidak, mengikuti `sebar_bukti` |
| `sebar_bukti` | Bima belum aman (jalur `cari_rekaman`): Keadilan Pahit, apa pun buktinya (**perlu diputuskan Fikar**, lihat catatan di kode). Bima aman (jalur `bawa_naik`): Kebenaran Terbuka bila cukup bukti, bila tidak Hotel Menang |

Delapan bukti inti (`BUKTI_INTI`): buku tamu, papan daftar selesai, pelat nama, log panggilan, rekaman panggilan, catatan Maya, buku besar, pengakuan Pak Hadi. `MIN_BUKTI_INTI` = 3.

### Bab 6 Tahap B dan empat ending (14 Des 2026)

Isi yang dimainkan di `story/bab6/keputusan.js` (dialog `ratna_keputusan` dan sepuluh urutan `akhir_*`), `story/bab1/rooms.js` (keadaan lobi `akhir_dimulai` dan `akhir_pintu`), `story/bab4/rooms.js` (kantor Bu Ratna kosong), `data/ending.js` dan `data/epilog.js` (data murni), `src/core/game.js` (`beginFinale`, `decide`, `showEnding`, `endingView`, `rewindDecision`, `skipSequence` yang menghormati langkah `keep`), `src/ui/endingPanel.js` dan gambar lobi di `src/ui/art.js`. Semuanya **usulan, bisa diubah** (keputusan 57 sampai 69 di bagian 11), kecuali yang tertulis "dari brief".

**Alur.** Sesudah Tahap A tuntas, HUD dan kartu akhir bab menawarkan tombol "Temui Bu Ratna di lobi". Urutan `akhir_pembuka` (pukul 07.52) membawa Nara ke lobi: Bu Ratna berdiri di depan meja resepsionis, kardigan abu-abu, kunci induk di tangan. Dialog `ratna_keputusan`: ia menawarkan membuka pintu depan sekarang (kunci induk cocok dengan gemboknya, lengannya sampai lewat celah di antara kedua daun pintu), Bima ikut keluar (jalur `cari_rekaman`: palka dibuka Pak Hadi bila ia minta, dan pukul delapan Prosedur mengosongkan sel), dengan satu syarat: semua kaset dihapus di depannya, kaset Maya juga. Pemain punya empat keputusan dan tiga pilihan tanya atau tunda ("Ke mana Dimas pergi?", "Saya bisa memecahkan kaca pintu itu", "Beri saya waktu"). Selama belum menjawab, Bukti dan Catatan Kasus tetap bisa dibuka dan tuduhan bisa diubah. Begitu menjawab, tuduhan **terkunci** (`accuse()` menolak dengan `reason: 'terkunci'`, antarmuka mengganti form dengan penjelasan).

| Keputusan akhir | `bawa_naik` (Bima di sofa) | `cari_rekaman` (Bima di palka) | Ending |
|---|---|---|---|
| `selamatkan_bima` | Bu Ratna menurunkan kunci. Nara dan Bima menunggu di pintu kaca sampai Dimas dan polisi datang | Nara lari ke Pak Hadi, membuka palka, membawa Bima naik, lalu menunggu di pintu. Dimas dan polisi memotong rantai dari luar | Kebenaran Terbuka bila cukup bukti, bila tidak Hotel Menang |
| `sebar_bukti` | Nara turun ke arsip bawah dan menelepon lewat modem jalur 3 selama tiga belas menit. Bima memilih tetap duduk di sofa. Sesudahnya mereka menunggu pintu | Nara memilih jalur 3 lebih dulu. Ia kembali ke palka yang masih terkunci, pukul 08.09, dan tidak ada jawaban dari bawah | Kebenaran Terbuka bila cukup bukti (bila tidak Hotel Menang); Keadilan Pahit selalu di jalur `cari_rekaman` |
| `hapus_rekaman` | Nara menghapus semua kaset di ruang utilitas dengan Bu Ratna mengawasi dari pintu. Bima tidak mengatakan apa pun selain "Nara" | Sama, lalu Pak Hadi membuka palka atas anggukan Bu Ratna. Pintu depan dibuka Bu Ratna dari dalam | Hotel Menang, selalu |
| `ungkap_masa_lalu` | Nara mengakui bahwa ia yang membuka pintu itu, lalu menaruh bukti di meja | Sama, lalu bila lima bukti Ratna-Maya Terverifikasi: pengakuan Maya (keputusan 64), ia menyuruh Nara mengambil kunci palka dari Pak Hadi dan membuka palka sendiri | Ending Rahasia bila lima bukti Terverifikasi. Bila tidak: Bu Ratna menjawab "Itu dugaan, Bu", dan adegan berlanjut seperti `sebar_bukti` |

**Pintu depan.** Pintu depan dirantai dan digembok dari luar. Dimas pergi lewat tangga darurat lama di lantai dua (anak tangga paling bawah runtuh, tidak ada yang bisa naik lewat situ). Pintu dibuka dari luar oleh Dimas, dua polisi, dan seorang pria dengan gunting baja pada Kebenaran Terbuka, Keadilan Pahit, dan Hotel Menang lewat bukti lemah. Pada Hotel Menang lewat `hapus_rekaman` Bu Ratna membukanya dari dalam, lalu seorang tamu baru turun dari taksi dengan koper beroda dan Bu Ratna sudah kembali di balik meja ("Kamar 307 tersedia."). Pada Ending Rahasia Maya membukanya dari dalam.

**Adegan pintu dan audio (dari brief).** Nara melangkah ke ambang, satu kaki di lobi dan satu di teras. "Nara hampir keluar": semua suara berhenti total 6,5 detik (`nara_hampir_keluar`: ambience **dan** bunyi lain turun, bukan hanya ambience). Sesudah hening selesai, suara Maya: "Sekarang kamu tahu." (`ending_maya`, tampil juga sebagai teks suara). Suara itu sengaja menunggu sampai hening berakhir karena suara yang dijadwalkan di dalam hening total tidak terdengar. Langkah ambang dan sesudahnya ditandai `keep`: tombol "Lewati adegan" melewati bagian sebelumnya tetapi tidak melewati hening dan suara itu.

**Layar ending.** Dialog modal (`src/ui/endingPanel.js`): gambar lobi pagi dengan pintu terbuka (satu keadaan per ending), "Ending N dari 4", judul, epilog (paragraf inti ending, Bima, tuduhan, dan Twist 3), ringkasan (keputusan, bukti inti, tuduhan terakhir, nasib Bima), daftar empat ending dengan yang sudah ditemukan, dan dua tombol: "Coba keputusan lain" (kembali ke lobi pukul 07.52 sebelum menjawab, ending yang sudah ditemukan tetap tercatat) dan "Kembali ke judul". Escape tidak menutupnya.

**Jam cerita.** 07.52 (pembuka) sampai 08.13, 08.16, atau 08.22 (ending tercapai), tergantung keputusan (keputusan 67).

**Yang tetap berlaku di Tahap B** (dijaga `test/bab6b.flow.test.js`): Bu Ratna adalah Maya **hanya** dinyatakan di urutan Ending Rahasia dan epilognya. "Sekarang kamu tahu." hanya ada di sepuluh urutan ending, tepat sekali tiap urutan. Tidak ada kematian yang digambarkan, tidak ada jumpscare. Layar ending dan ceritanya tidak memuat donasi, review, atau nama panggilan: standar rilis Ciptasa (versi 0.8.0) hanya hidup di kartu nama sebelum main, kartu lokasi, dan Pengaturan, dan dijaga `test/bab6b.flow.test.js`.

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

Keempat ending sudah dimainkan di Tahap B (usulan 56 sampai 69). Syarat yang berlaku persis ada di `data/ending.js` (`endingFor`) dan tabel "Bab 6 Tahap B dan empat ending" di bagian 5: pada Kebenaran Terbuka dan Hotel Menang "cukup bukti" berarti sedikitnya tiga dari delapan bukti inti Terverifikasi, dan Keadilan Pahit hanya mungkin di jalur `cari_rekaman`.

Penjelasan rahasia (usulan, bisa diubah): perempuan yang meninggal malam itu (ditemukan pukul 03.40 di dasar tangga servis) adalah Ratna asli, resepsionis muda yang berbalik menolong Maya dan mengenakan mantel Maya untuk mengelabui Arya. Maya selamat dengan wajah terluka, lalu mengambil identitas Ratna. Selama bertahun-tahun ia tetap berada di dalam hotel supaya mikrofon di dinding terus merekam dan jaringan tidak memindahkan korban baru ke tempat yang tidak terjangkau. Konsekuensinya berat: ia tidak memperingatkan tujuh orang yang naik selama Pak Arya hidup, supaya ia tidak hilang dan rekaman tidak berhenti. Yang ia jaga adalah anak-anak: sejak malam itu tidak ada lagi anak di hotel. Ini sengaja dibuat abu-abu (bentuk yang dimainkan: keputusan 64).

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
6. **Desember 2024, dua tahun lalu.** Arya meninggal (menurut Dimas dan Bu Ratna, jantung). Jaringan terus bergerak lewat prosedur tertulis.
7. **Oktober 2024, dua bulan sebelum Arya meninggal.** Dimas menulis surat ancaman kepada Arya setelah menemukan nama kakeknya di catatan hotel. Ia sudah bekerja sebagai resepsionis malam. (Dikoreksi saat Bab 4: sebelumnya tertulis "tiga tahun lalu".)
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

### Keputusan baru dari Bab 4 (usulan, bisa diubah)

Dibuat saat membangun Bab 4 tanpa menunggu jawaban Fikar. Tidak mengunci jawaban 1, 2, 3, 8, 12, dan 13 di atas. Keputusan 9 sudah diwujudkan sebagai usulan (nomor 27).

24. **Dua versi malam Maya meninggal (14 Maret 2004).** Versi Dimas (dari buku kecil kakeknya): Bu Ratna naik ke 307 pukul 02.55, turun pukul 03.20 memakai mantel Maya, tidak ada telepon ke polisi, Maya ditemukan pukul 03.40 di dasar tangga servis. Versi Bu Ratna: di meja resepsi, teriakan sekitar 03.00, menelepon polisi, berlari naik dan terlambat, Pak Arya bertanggung jawab. Waktu kematian resmi 03.13 (13 menit setelah panggilan terputus). Tidak ada yang menyebut pembunuh. Mengubah ini mengubah `story/bab4/dialogues.js`, `ev_kesaksian_dimas`, dan `ev_kesaksian_ratna`.
25. **Panggilan ke polisi 03.00 dan "Kantor P_".** Log PABX: 02.58 Kamar 307 ke resepsi (21 detik), 03.00 resepsi ke 110 (38 detik, putus), dan pada detik yang sama satu sambungan dari "Kantor P_" masuk selama 4 detik. Satu huruf hilang di cetakan: Pemilik (Arya) atau Pengelola (kantor Bu Ratna sekarang). Bu Ratna dan Dimas berdebat tentang huruf mana. Pita jalur 1 memuat suara perempuan muda yang menyebut dirinya Ratna lalu terpotong. Tidak dijawab siapa yang memotong sambungan.
26. **Laporan polisi 2004 di rak Bu Ratna palsu.** Dua halaman berkop, cap masih hitam dan basah, menyebut "pihak hotel tidak menghubungi kepolisian malam itu". Bertentangan dengan log PABX. Penulis dan motifnya tidak disebut (mirip berita acara 1998 di Bab 3, keputusan 22). Kode gembok ruang utilitas 0313 (jam berhenti 03.13), dipasang bukan oleh Bu Ratna menurut pengakuannya ("Pak Arya yang memasangnya").
27. **Keputusan 9 diwujudkan.** Dimas terbuka bila `sabar` (menyerahkan salinan suratnya, tahu soal PABX tetapi tidak tahu kode), tertutup bila `ancam`. Bu Ratna sebaliknya: bila `ancam` ia membuka laci kedua lemari arsip tempat surat asli Dimas, bila `sabar` lemari tetap terkunci dan surat datang dari Dimas. Dua rute sama-sama bisa diselesaikan.
28. **Surat Dimas (Oktober 2024) dan twist opsional 2.** Tiga paragraf diketik, ditandatangani D. Kusnadi, meminta Pak Arya menjelaskan nasib Wiryo Kusnadi. Kalimat terakhir: "Saya tahu di mana kasetnya." Bu Ratna menyimpannya dan tidak melaporkannya. Pada rute Dimas terbuka ia sendiri menyebut Wiryo kakeknya, lebih terang daripada petunjuk lewat surat yang diminta brief. Untuk mengembalikan ke petunjuk saja, ubah node `versi` di `dimas_bab4`.
29. **Keputusan Bab 4 menyiapkan Bab 5.** `ratna_beri_akses` (percaya Bu Ratna): usulan untuk Bab 5, Bu Ratna membukakan akses ke bawah dengan kunci utamanya tetapi mengawasi. `dimas_beri_kunci` (percaya Dimas): usulan untuk Bab 5, Dimas memberi kunci pintu servis belakang yang pernah disalin kakeknya, tanpa pengawasan tetapi lebih lambat. Kedua flag baru dicatat, belum dipakai.
30. **Lift mati total, tangga servis.** Lift dan tangga utama satu aliran listrik. Gerendel pintu servis dikenali tangan Nara tanpa penjelasan (benih Bab 6: Nara kecil membuka pintu ini, bagian 10 poin 3). Tangis anak jauh di tangga servis tidak dijelaskan.
31. **Pak Hadi dan empat kunci.** Dulu ada empat kunci ke pintu bawah, Hadi tahu dua (satu di pinggangnya, satu yang ditemukan di ruang utilitas). Yang keempat "entah di mana". Pintu bawah dipasangi gembok baru yang mengilap. Tidak menjawab keputusan 2.
32. **Rencana lima bukti Ratna adalah Maya (syarat ending rahasia).** Lima bukti harus Terverifikasi pada akhir Bab 6, masing-masing lewat dua sumber:

| Bukti | Bab | Cara dikumpulkan (usulan) |
|---|---|---|
| Tulisan tangan | Bab 4 (opsional, dimainkan: `ev_tulisan_ratna`) | Bloknot di meja kantor Bu Ratna: huruf g berekor panjang melengkung ke kiri, sama dengan buku catatan Maya dan balik foto. Mendukung buku catatan Maya, tetap Tidak stabil sampai buku besar (Bab 5) menautkannya sebagai sumber kedua |
| Bekas luka | Bab 5 | Foto lama Ratna muda tanpa luka bila dibandingkan dengan bekas luka tipis di pelipis sampai rahang yang sudah disebut sekilas di Bab 3 dan terlihat di gambar kantor (Bab 4) |
| Buku besar | Bab 5 | Buku besar Arya di ruang bawah tanah: catatan pemakaman "Ratna" Maret 2004 dan gaji "Ratna" yang terus dibayar dengan tanda terima bertulisan tangan yang sama |
| Suara | Bab 5 atau 6 | Suara Bu Ratna sekarang dibandingkan dengan suara Maya di kaset M.W. 5, bukan dengan pita jalur 1 (itu suara Ratna asli, nadanya lebih tinggi dan tipis, sengaja tidak persis sama dengan Bu Ratna sekarang) |
| Ucapan Pak Hadi | Bab 6 | Hadi tidak sengaja menyebut Bu Ratna dengan nama lama Maya, atau menyebut "Nona" bukan "Bu" |

33. **Kabel PABX dan kunci cadangan Bima.** Kabel mikrofon Maya berlanjut dari langit-langit ke papan PABX dan juga ke telepon kamar 307 (meluaskan keputusan 23). Kunci cadangan berbenang merah di kotak sekering menjadi Terverifikasi lewat dua bukti lama yang berdiri sendiri (kertas lukisan dan potongan pita).

### Keputusan baru dari Bab 5 (usulan, bisa diubah)

Dibuat saat membangun Bab 5 tanpa menunggu jawaban Fikar. Tidak mengunci jawaban 1, 2, 3, 8, 13 di atas. Keputusan 12 dijawab sebagai usulan (nomor 36), keputusan 5 dan 29 diwujudkan sebagai usulan (nomor 35 dan 42).

34. **Bima ditahan sekitar dua minggu di sel ketujuh, diberi makan tiap pagi dari belakang.** Tiap pagi seseorang yang tidak bicara meninggalkan nampan hangat lewat pintu logam kecil di dinding belakang sel. Di baliknya poros sempit dengan tangga besi naik lurus ke arah dinding Kamar 307, tertutup dari atas. Goresan paku di dinding sel: empat belas yang paling baru, jauh lebih banyak yang lama (sel ini pernah dipakai lebih lama untuk orang lain). Mengubah ini mengubah `story/bab5/rooms.js` (`sel_bima`) dan `story/bab5/dialogues.js`.
35. **Dua gembok pintu bawah dan pemetaan kunci (mewujudkan keputusan 29).** Gembok tua di badan pintu: kunci cadangan berbenang merah dari Bima. Gembok baru berantai (dipasang dua minggu lalu atas perintah tertulis yang dipegang Bu Ratna sejak Pak Arya masih ada): jalur Bu Ratna lewat kunci induknya (ia menyertai tetapi tidak masuk ke ruangan mana pun), jalur Dimas lewat salinan kunci kakeknya (kaku, tiga percobaan, tanpa pengawasan, empat belas menit lebih lambat). Gembok baru berbadan baru tetapi beralur kunci lama (narasi gembok jalur Dimas), jadi salinan tangan Wiryo yang kasar dan tidak persis masih bisa memutarnya setelah dicoba berkali-kali. Kunci Pak Hadi tidak dipakai. Dua jalur sama-sama sampai ke Bab 5 yang sama.
36. **Gunawan Setiadi "menunggu persetujuan" (menjawab keputusan 12 sebagai usulan).** Gunawan, polisi, 2023, adalah korban terbaru. Rekamannya belum ditutup, jadi baris ketujuh di papan lorong tidak bercap SELESAI dan namanya tidak dibacakan suara dinding. Selnya diperlakukan berbeda (rak, selimut diganti, buku) dan hanya terbuka untuk nama yang belum selesai. Ia sudah meninggal (keputusan 5), barang-barangnya ada di sel. Mengubah ini mengubah `ev_daftar_selesai` dan `data/pelat_sel.js`.
37. **Teka-teki pelat sel.** Tujuh pelat, jawaban Gunawan, dibaca dari papan SELESAI di lorong (satu-satunya nama tanpa cap). Tata letak pelat tidak berurutan menurut tahun. Mengubah jawaban berarti mengubah `PELAT_SEL_BENAR` di `data/pelat_sel.js` dan teks papan.
38. **Pesan "dari Nara" terbukti bukan dari Nara lewat riwayat ponselnya sendiri (menyentuh keputusan 3).** Pesan dikirim dari nomor lama Nara yang sudah mati dua tahun, beberapa hari sebelum 9, ditutup dengan huruf N. Bima menyebut "cara kalimatnya berhenti, seperti kamu". Pengirimnya **tidak dijawab**; satu-satunya petunjuk adalah telepon dinding bertanda 3 di arsip bawah (jalur PABX nomor 3 yang tidak punya papan). Usulan kebenaran tetap Bu Ratna (keputusan 3), kemungkinan lain Maya dalam peran Ratna.
39. **Rencana lima bukti Ratna-Maya, bagian Bab 5 (memperluas keputusan 32).** Tiga dari lima sudah dimainkan sebagai opsional: tulisan tangan (Bab 4, kini Terverifikasi lewat buku besar dan buku catatan Maya), bekas luka (foto kartu pegawai Ratna 2003 tanpa luka, `ev_bekas_luka`) dan buku besar (pemakaman "Ratna" Maret 2004, gaji "Ratna" sejak Mei 2004 dengan g berekor panjang, perawat "S." untuk luka robek di wajah perempuan muda). Tersisa suara (kaset M.W. 5 melawan suara Bu Ratna sekarang) dan ucapan Pak Hadi (Bab 6). Tidak ada teks yang menyatakan Ratna adalah Maya.
40. **`cari_rekaman`: Bima dibawa pergi, nasibnya tidak dipastikan.** Saat Nara kembali ke sel, Bima sudah tidak ada dan pintu logam kecil terbuka sedikit. Jalur Bu Ratna: Bu Ratna berkata ia tidak melihat siapa pun lewat. Tidak ada teks yang menyatakan Bima mati atau selamat (dijaga tes). Bab 6 memutuskan (usulan: ia ditemukan hidup di balik dinding Kamar 307, atau tidak, menurut ending).
41. **`bawa_naik`: Bima menyimpan kunci laci kelima.** Kunci tetap di lehernya, dan ia berkata "Kita akan ke sana bersama, kalau memang harus. Bukan sekarang." Ini jalan Bab 6 untuk kembali ke M.W. 5 dari jalur `bawa_naik`. Pak Hadi menahan pintu di atas tangga tanpa bertanya apa pun (hanya petunjuk tentang keputusan 2, tidak menjawabnya). Pesan terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu.") disimpan untuk Bab 6.
42. **Wiryo Kusnadi: kurir kecil jaringan yang ingin keluar (twist opsional 2, dibuka).** Buku besar: kurir sejak 2009, "ingin keluar, tidak diizinkan" 2014. Kunci yang disalin Wiryo yang dipakai Dimas di jalur Dimas membuktikan ia pernah punya akses. Dimas tidak tahu mengapa kakeknya bisa menyalin kunci itu. Mengubah ini mengubah `ev_buku_besar` dan `dimas_bab5`.
43. **Kaset M.W. 5 salinan jaringan rusak di laci kelima (hanya `cari_rekaman`).** Label "M.W. 5, SALINAN", pita kusut dan sebagian putus, disambung selotip, tidak ada dek di ruangan itu. Pada jalur `salin` (kaset asli di tas Nara, tidak pernah diputar) ada dua kaset berlabel sama dan salah satunya sudah diubah; pada jalur `serahkan` (kaset asli di brankas Bu Ratna) satu-satunya M.W. 5 yang bisa diputar adalah yang rusak. Isinya tidak diputar di Bab 5.

### Keputusan baru dari Bab 6 Tahap A (usulan, bisa diubah)

Dibuat saat membangun Bab 6 Tahap A tanpa menunggu jawaban Fikar. Sebagian besar menjawab keputusan 1, 2, 3, 8, dan 13 **sebagai usulan** supaya kodenya punya jawaban untuk dimainkan. Tidak ada yang final.

44. **Pembunuh Maya: Pak Arya, dibantu Pak Hadi yang dipaksa (menjawab keputusan 1 dan 2 sebagai usulan).** Malam 14 Maret 2004 sekitar 02.45 Pak Arya menahan anak Pak Hadi di ruang staf dan memaksa Pak Hadi membukakan jalan ke Kamar 307 tanpa bunyi. Pintu servis lantai 3 dikunci dari dalam, jadi Pak Hadi meminta Nara kecil (sembilan tahun, anak "linen" yang suka mengikutinya) naik lewat tangga depan, tempat anak kecil tidak akan ditanya siapa pun, dan menarik gerendel dari dalam, lalu memberinya kunci linen milik ibunya dan berkata "ketuk kamar 307, Nona minta handuk". Pak Hadi berbalik sebelum pintu terbuka dan tidak melihat apa pun yang terjadi sesudahnya. Nasib anak Pak Hadi tidak disebut (ia hanya diancam "tidak pulang"). Pak Hadi meminta Nara kecil membuka gerendel karena pintu servis lantai tiga dikunci dari dalam oleh Maya ("Nona"). Tuduhan benar di `data/mysteries.js` tetap `arya`. Mengubah ini mengubah `story/bab6/dialogues.js` (`hadi_bab6`), `ev_pengakuan_hadi`, dan `t_hadi_dipaksa`.
45. **Pengirim pesan palsu: Bu Ratna lewat jalur PABX 3 (menjawab keputusan 3 sebagai usulan).** Modem di balik telepon dinding bertanda 3 di arsip bawah: SIM dengan nomor lama Nara, kabel ke kantor pengelola, stiker J3 PENGELOLA. Pesan itu terkirim sekali ke Bima, pada tanggal 3. Bu Ratna mengakui bila Nara menunjukkannya, dengan satu alasan: "supaya Ibu pulang". Ia menyangkal menyuruh orang menukar teh Bima. Alasan terdalamnya sengaja **tidak disebut** di Tahap A dan menunggu Tahap B (kemungkinan kedua yang disebut di keputusan 3, Maya dalam peran Ratna, tetap terbuka).
46. **Nasib Bima di jalur `cari_rekaman`: hidup di balik palka lantai ruang rekam, tidak bisa dibebaskan di Tahap A (menjawab keputusan 40).** Palka baja digembok baru dari atas (lubang kunci menghadap ke atas), kuncinya tidak ada pada Nara. Bima bicara dari bawah, menyelipkan pesan terakhirnya lewat celah, dan berkata ada air di sana, dan bahwa selama dua minggu di sel makanan hangat datang dari pintu logam tiap pagi. Tiga ketukan dari bawah lantai terdengar saat Nara pertama kali masuk ruang rekam di Bab 6. Tahap B memutuskan siapa memegang kuncinya. Dijaga tes: tidak ada flag atau efek yang membebaskan Bima di Tahap A.
47. **Twist 3 dua bacaan diwujudkan, dan siapa yang menyunting salinan rusak.** Bagian pembuka (Pak Hadi berbisik, kunci, pintu, "Kamu yang membuka pintu itu.") sama di kedua kaset. Kaset asli bersambung ("Bukan salahmu. Pulanglah ke ibumu.") dan terbaca sebagai pembebasan. Salinan rusak terpotong tepat sesudah "itu" dan disambung suara anak ("Kamu yang membuka pintu.", tanpa "itu") dan terbaca sebagai tuduhan. Dibandingkan di panel Bukti, salinan rusak terbongkar **Palsu** (telah disunting). Pada jalur `serahkan` tidak ada pembanding: salinan rusak tidak bisa dibongkar, dan ia tampak Terverifikasi karena didukung pengakuan Pak Hadi dan kaset sapaan (jebakan yang disengaja). Penyuntingnya orang jaringan tak bernama yang bekerja untuk Pak Arya (menjawab keputusan 8), dan suara anak itu Nara kecil, disunting dua puluh dua tahun lalu (menjawab keputusan 13). Mengubah ini mengubah `story/bab6/evidence.js` dan `audio/events.js` (`rekaman_terakhir_*`).
48. **Keputusan ingatan: `cerita` atau `simpan`.** Sesudah rekaman terakhir, Bima bertanya apa yang Nara dengar. `cerita` ("Aku yang membuka pintu Kamar 307 malam Maya meninggal, Bim. Aku sembilan tahun.") menetapkan `bima_tahu_masa_lalu`. `simpan` ("Belum, Bim.") menetapkan `bima_curiga`. Hanya mengubah dialog dan catatan di Tahap A. Tahap B bisa memakai flag ini untuk nada keputusan akhir.
49. **Kronologi malam 14 Maret 2004 diperinci.** 02.45 Pak Arya memaksa Pak Hadi. 02.58 Maya menelepon resepsi dari 307 (21 detik). 03.00 Ratna asli menelepon 110 (38 detik, terputus oleh sambungan 4 detik dari jalur 4 "Kantor P"). Sekitar 03.00 sampai 03.13 M.W. 5 berjalan di ruang rekam: bisikan Pak Hadi, kunci, pintu, Maya, Arya memanggil "Maya.", kabel mikrofon dipotong pada 03.13 (waktu kematian resmi). 03.40 jenazah ditemukan di tangga servis. Buku catatan kakek Dimas salah soal jam. Dua peristiwa linimasa baru: `t_hadi_dipaksa` (urutan 2,5) dan `t_nara_membuka_pintu` (3,2), jadi linimasa menjadi tujuh belas (enam belas wajib).
50. **Pengakuan Pak Hadi dan satu salah sebut.** Pak Hadi baru mengaku bila Nara bilang ia sudah mendengar rekaman terakhir. Ia tidak menyalahkan Nara kecil: "Saya tahu itu bohong waktu saya mengucapkannya." Satu kali ia menyebut Bu Ratna "Nona", lalu meralat ("Bu Ratna, maksud saya"). Nara dan teks menolak menyimpulkan apa pun ("Orang tua sering salah menyebut nama"). Ini bukti kelima Ratna-Maya (`ev_ucapan_hadi`), dan satu-satunya petunjuk teks di Tahap A.
51. **Dimas pergi.** Perubahan nyata hotel: meja resepsi kosong, cangkir dingin, satu catatan tanpa tanda tangan ("Maaf soal kakek saya. Saya pergi mencari cara membuka pintu depan dari luar. Jangan percaya yang bilang pintu ini bisa dibuka dari dalam."). Tidak dijelaskan ke mana ia pergi. Dimas tidak muncul lagi di Tahap A.
52. **Jam dinding lobi berdetak lagi.** Begitu rekaman terakhir didengar (sekali saja), jam yang berhenti di 03.13 sejak malam pertama menjadi 03.14 dan jarum detiknya bergerak (kurangi gerakan mematikan animasinya). Perubahan nyata kedua.
53. **Bukti suara dan ucapan (menyelesaikan rencana lima bukti keputusan 32, 39).** Kaset SAPAAN MALAM di rak ruang utilitas: suara Bu Ratna yang sekarang, dengan nada dasar dan irama sengaja berdekatan dengan suara Maya di kaset (nada dasar sekitar 200 Hz melawan 208 Hz, bukan sama). Terverifikasi lewat rekaman pertama dan kaset master. Lima bukti Terverifikasi bila bukti opsional Bab 5 diambil.
54. **Dek yang berfungsi hanya dua.** Meja kerja ruang rekam dan dek perekam ruang utilitas. Pemutar di ruang arsip macet (M.W. 1 tersangkut sejak Bab 2). Ini menjaga agar Nara harus kembali ke tempat yang bermakna untuk memutar rekaman terakhir.
55. **Antarmuka tuduhan.** Terbuka mulai Bab 6 (sebelumnya data menunggu Bab 5). Radio untuk satu tersangka, kotak centang untuk bukti, sedikitnya tiga bukti, kekuatan lemah, sedang, kuat, atau rapuh. Hasil sengaja tidak mengatakan benar atau salah. Dapat diubah kapan saja, riwayat disimpan. Tahap A tuntas bila satu tuduhan tercatat.
56. **Pemetaan usulan keputusan akhir ke ending (menjawab keputusan 7 sebagian).** Di `data/ending.js`, fungsi murni `endingFor`: `hapus_rekaman` selalu Hotel Menang. `selamatkan_bima` ke Kebenaran Terbuka bila sedikitnya tiga dari delapan bukti inti Terverifikasi, bila tidak Hotel Menang. `ungkap_masa_lalu` ke Ending Rahasia bila lima bukti Ratna-Maya Terverifikasi, bila tidak mengikuti `sebar_bukti`. `sebar_bukti` ke Kebenaran Terbuka bila Bima aman (`bawa_naik`) dan bukti inti cukup, Hotel Menang bila bukti kurang, dan Keadilan Pahit bila Bima belum aman (`cari_rekaman`), apa pun buktinya. **Catatan:** pada jalur `cari_rekaman` Keadilan Pahit tidak bergantung pada kualitas bukti, ini perlu diputuskan Fikar. Belum dipakai UI dan tidak membuka keputusan 7 sepenuhnya (apakah menghapus rekaman selalu Hotel Menang).

### Keputusan baru dari Bab 6 Tahap B (usulan, bisa diubah)

Dibuat saat membangun Tahap B tanpa menunggu jawaban Fikar. Banyak yang menjawab keputusan 3, 4, 5, 7, 45, dan 46 **sebagai usulan** supaya empat ending punya isi untuk dimainkan. Tidak ada yang final.

57. **Alur keputusan akhir di lobi dan tuduhan terkunci.** Sesudah Tahap A, tombol HUD "Temui Bu Ratna di lobi" (juga di kartu akhir bab) memulai `akhir_pembuka` (pukul 07.52), lalu dialog `ratna_keputusan`: empat keputusan dan tiga pilihan tanya atau tunda. Tuduhan bisa diubah sampai pemain menjawab, sesudahnya terkunci dan "dinilai apa adanya". `decide()` idempoten (menjawab dua kali tidak berpengaruh) dan menulis salinan "sebelum keputusan" sebelum flag apa pun diubah. Kartu akhir Bab 6 kini "Akhir Bab 6", bukan lagi "potongan".
58. **Dimas ada di luar, pintu depan dibuka dari luar atau dari dalam menurut ending.** Dimas pergi lewat tangga darurat lama di lantai dua, di belakang ruang linen (anak tangga paling bawahnya runtuh waktu ia turun, jadi tidak ada yang bisa naik lewat situ lagi). Pintu depan dirantai dan digembok dari luar. Kaca pintu berlapis kawat setebal dua ruas jari, tidak bisa dipecahkan dengan kursi lobi. Pintu dibuka oleh Dimas, dua polisi, dan satu pria dengan gunting baja (Kebenaran Terbuka, Keadilan Pahit, Hotel Menang lewat bukti lemah), oleh Bu Ratna dari dalam dengan kunci induk (Hotel Menang lewat `hapus_rekaman`), atau oleh Maya dari dalam (Ending Rahasia). Mengubah ini mengubah `story/bab6/keputusan.js` dan keadaan lobi di `story/bab1/rooms.js`.
59. **Prosedur 03.13 dan check-out pukul delapan: Pak Hadi, bukan Bu Ratna, yang menyimpan Bima di palka (menjawab keputusan 46 sebagai usulan).** Prosedur Pak Arya: sel dikosongkan hari keempat belas sejak check-in, pukul 08.00. Pak Hadi tidak sanggup mengosongkannya dengan orang di dalam, jadi ia sendiri yang memindahkan Bima ke atas, ke poros di bawah palka ruang rekam, dan memasang gemboknya. Ia memegang kuncinya dan menyerahkannya kepada Nara bila diminta ("Ini bukan menyelamatkan, Bu. Saya hanya tidak melakukannya lagi."). Ia juga yang menukar teh Bima, atas kemauannya sendiri. Bu Ratna tidak menyuruh, dan tidak menghentikan ("Saya tidak pernah menghalangi apa pun yang tidak bisa saya hentikan"). Yang bisa menahan Prosedur pukul delapan hanya Bu Ratna (jalur `hapus_rekaman`) atau Nara yang sampai ke palka tepat waktu.
60. **Hasil tiap keputusan akhir per jalur.** Pemetaan keputusan 56 tidak berubah dan kini dipakai `Game.decide`. Rincian per jalur ada di tabel bagian "Bab 6 Tahap B dan empat ending". Ending yang menunggu di tiap sel tabel itu punya urutan sendiri, jadi ada sepuluh urutan: `akhir_{selamatkan,sebar,hapus}_{naik,rekaman}`, `akhir_ungkap_rahasia_{naik,rekaman}`, `akhir_ungkap_gagal_{naik,rekaman}`.
61. **`sebar_bukti` adalah panggilan tiga belas menit lewat jalur 3.** Nara turun ke arsip bawah, mengangkat gagang telepon dinding bertanda 3 yang tersambung ke modem, dan memutar 110. Petugas piket menjawab, mengantuk dan sopan. Nara membacakan tujuh nama, kutipan buku besar, panggilan pukul tiga yang diputus, pengakuan Pak Hadi, dan menyebut status tiap bukti (varian "belum bisa saya pastikan" bila bukti lemah). Tiga belas menit, sama dengan rekaman 03.13: sengaja kebetulan. Di jalur `cari_rekaman` Nara memilih jalur 3 lebih dulu dan kembali ke palka pukul 08.09, terlambat: Keadilan Pahit selalu, sesuai pemetaan 56. Tidak ada kematian yang digambarkan, hanya palka yang tidak menjawab.
62. **Hotel Menang punya dua bentuk.** (a) `hapus_rekaman`: Nara menghapus semua kaset di ruang utilitas sambil diawasi Bu Ratna (desis pita sampai habis, tiga belas menit terakhir), Bima keluar bersamanya (jalur `cari_rekaman`: Pak Hadi membuka palka atas anggukan Bu Ratna), Bu Ratna membuka pintu dari dalam, seorang tamu baru check-in dan Bu Ratna menyambutnya. Dimas berkata "Saya sudah menulisnya, Bu". (b) Bukti inti kurang dari tiga saat `selamatkan_bima` atau `sebar_bukti` dengan Bima aman: Nara dan Bima keluar bersama polisi, tetapi berkasnya ditutup dengan dua kata, "tidak cukup". Epilog bentuk (b) memuat jumlah bukti inti yang sempat diverifikasi.
63. **`ungkap_masa_lalu` tanpa lima bukti gagal tetapi tidak sia-sia (menjawab keputusan 7 sebagian).** Nara mengakui bahwa ia yang membuka pintu itu (di jalur `bawa_naik` dan `simpan`, Bima mendengarnya dari mulut Nara dan `bima_tahu_masa_lalu` terpasang), menaruh apa yang ia punya di meja, dan Bu Ratna menjawab "Itu dugaan, Bu. Belum ada yang berdiri sendiri. Silakan bawa ke polisi." Adegan berlanjut seperti `sebar_bukti` di jalur yang sama, dan pengakuan itu menjadi baris pertama kesaksiannya (kalimat tambahan di epilog Kebenaran Terbuka, flag `ungkap_gagal`).
64. **Ending Rahasia: pengakuan Maya (menjawab keputusan 3 dan 4 sebagai usulan, hanya di ending ini).** Bu Ratna duduk di kursi resepsionis dan meletakkan kunci induk. "Namaku Maya Wijayakusuma." Perempuan yang meninggal di tangga servis adalah Ratna asli, resepsionis yang menelepon polisi dan diputus, lalu naik, melihat wajah Maya robek dan Pak Arya mematung di lorong, menukar mantelnya dengan mantel Maya dan turun lewat tangga servis di depan orang-orang yang mengira ia Maya. Pak Arya tidak bisa membunuh anaknya dua kali (pita M.W. 5: ia memanggil "Maya", dijawab "Ayah", dan sesudah itu ia tidak bisa). Ia membayar perawat Sulastri menjahit wajah Maya, membayar pemakaman "Ratna" Maret 2004, dan sejak Mei Maya menerima gaji atas nama Ratna. Tujuh orang naik ke Kamar 307 selama Pak Arya masih hidup (2006 sampai 2023). Ia bisa memperingatkan sebagian dari mereka dan tidak melakukannya, karena resepsionis yang memperingatkan tamu akan hilang lebih dulu dan sesudah itu tidak ada lagi yang merekam. Yang ia jaga sampai habis, sesuai brief: tidak ada lagi anak di hotel itu, tidak ada anak yang disuruh membuka pintu seperti Nara. Ia mengakuinya tanpa membela diri ("Ada yang menyebutku penjaga. Kamu boleh memakai kata yang lebih jujur."). Moral abu-abu yang disengaja. (Diperhalus koordinator 14 Des 2026: versi subagent "lima sesudahnya bisa dan ia membiarkannya" bertentangan dengan brief, yang menyebut Maya menjaga hotel agar tidak ada anak lain bernasib sama.) Pesan untuk Bima ia yang mengirim, dengan nomor lama Nara, sebagai umpan agar Nara pulang dan membenarkan kaset terakhir. Pak Hadi menukar teh Bima sendiri, ia tidak menyuruh dan tidak menghentikan. Jalur empat yang memutus panggilan pukul tiga memang kantor Pemilik ("Kantor P_" di cetakan bisa Pemilik atau Pengelola, dan ia menjawabnya). Buku catatan kakek Dimas benar bahwa Ratna turun memakai mantel Maya, yang keliru semua orang sesudahnya. Label "Jangan biarkan Nara tahu." bukan tulisannya, sama dengan jawabannya di Bab 3 (keputusan 17), penulisnya tetap tidak disebut. Ia memberi Nara semuanya ("Bawa semuanya keluar") dan tetap di hotel ("supaya tidak ada anak lain yang disuruh membuka pintunya"). Ratna adalah Maya hanya dinyatakan di sini dan di epilognya, dijaga tes.
65. **"Sekarang kamu tahu." dan hening total.** Kalimat itu hanya ada di ending: sepuluh urutan, tepat sekali tiap urutan, sebagai teks suara dengan pembicara "Maya" (tiga ending pertama, cue `suara_maya`) atau "Maya, di depanmu" (Ending Rahasia, cue baru `suara_maya_hidup`, tanpa efek pita karena ia berbicara langsung). Hening total 6,5 detik (`nara_hampir_keluar`) meredam ambience **dan** bunyi lain. Suara Maya diputar 6,7 detik sesudah hening dimulai (di dalam hening total ia tidak terdengar). Tombol "Lewati adegan" tidak melewati langkah bertanda `keep` (ambang pintu dan sesudahnya): lebih baik pemain menunggu lima belas detik daripada kehilangan momen intinya.
66. **Susunan epilog.** `data/epilog.js` (`buildEpilog`, fungsi murni): paragraf inti ending, akibat bagi Bima (menurut `bima_tahu_masa_lalu` dan `bima_curiga`), akibat tuduhan terakhir (menurut tersangka dan kekuatan; Hotel Menang memakai versi pribadi karena tidak ada yang membaca tuduhannya), dan bacaan Twist 3 (pembebasan atau tuduhan, dengan atau tanpa perbandingan). Ringkasan empat baris. Nasib Bima di Keadilan Pahit adalah "hilang lagi, tidak ditemukan", tidak ada yang digambarkan.
67. **Jam cerita.** Pembuka 07.52. Ending tercapai pukul 08.13 (Ending Rahasia), 08.16 (`selamatkan_bima`, `sebar_bukti`, dan `ungkap_masa_lalu` yang gagal), atau 08.22 (`hapus_rekaman`). Di jalur `cari_rekaman` pukul 08.00 menjadi batas: `selamatkan_bima` membuka palka pukul 07.58, sebelum Prosedur. `sebar_bukti` sampai di palka pukul 08.09, sesudahnya (Keadilan Pahit). `hapus_rekaman` dan Ending Rahasia aman karena Bu Ratna sendiri yang menahan Prosedur.
68. **Layar ending dan "Coba keputusan lain".** Tiga kunci penyimpanan: `k307:save` (simpanan, v1), `k307:rewind` (salinan tepat sebelum keputusan akhir, ditulis `decide()` sebelum flag apa pun diubah), `k307:endings` (ending yang sudah ditemukan, tidak ikut terhapus bersama simpanan). `Hapus simpanan` menghapus `k307:save` dan `k307:rewind`; `Mulai baru` menghapus `k307:rewind`. Memuat simpanan yang sudah di ending membuka layar ending lagi. "Coba keputusan lain" memuat salinan dan menulis ulang simpanan. `SAVE_VERSION` tetap 1: semua flag baru adalah flag bebas.
69. **Bukti lemah praktis tidak terjadi dalam permainan jujur.** `MIN_BUKTI_INTI` = 3 dari delapan bukti inti, dan Bab 2 dan Bab 4 menuntun pemain memverifikasi buku tamu, log panggilan, dan rekaman panggilan, jadi tiga selalu tercapai. Varian "bukti lemah" (Hotel Menang bentuk b, kalimat "belum bisa saya pastikan") hanya bisa dicapai dari simpanan buatan (diuji dengan fixture turunan). Bila Fikar ingin varian itu bisa dicapai pemain, naikkan `MIN_BUKTI_INTI` (satu angka di `data/ending.js`) dan sesuaikan tes pemetaan.

**Yang masih menunggu jawaban Fikar:** keputusan 1, 2, 3, 8, dan 13 kini punya jawaban usulan (nomor 44, 47, 64) dan tinggal disetujui atau diubah. Yang paling perlu dilihat Fikar dari Tahap B, berurutan menurut pentingnya:

1. **Nomor 64, Ending Rahasia.** Ratna adalah Maya, Ratna asli yang meninggal, dan Maya tidak memperingatkan tamu yang naik supaya tetap bisa merekam, sambil menjaga agar tidak ada anak lain di hotel itu. Ini jawaban terbesar dan paling abu-abu. Ia juga mengubah keputusan 3 (pengirim pesan palsu: Maya, dan hanya diungkap di ending ini) dan 4.
2. **Nomor 56, 61, dan 69, pemetaan ending.** `sebar_bukti` di jalur `cari_rekaman` selalu Keadilan Pahit apa pun buktinya. `hapus_rekaman` selalu Hotel Menang. Ambang "cukup bukti" tiga dari delapan membuat Hotel Menang lewat bukti lemah tidak bisa dicapai pemain jujur.
3. **Nomor 59, Pak Hadi dan Prosedur.** Pak Hadi memegang kunci palka dan menukar teh atas kemauan sendiri, Bu Ratna tidak menyuruh dan tidak menghentikan, dan Prosedur mengosongkan sel pukul 08.00. Menjawab keputusan 46 dan sebagian 5 (anak Pak Hadi tetap tidak dijelaskan).
4. **Nomor 45 dan 63, alasan Bu Ratna.** Di ending selain Rahasia alasan terdalamnya mengirim pesan tetap tidak disebut selain "supaya Ibu pulang".
5. **Nomor 58, Dimas di luar.** Dimas membuka pintu dari luar bersama polisi, dan tidak dijelaskan bagaimana ia memanggil polisi.
6. **Nomor 66, teks epilog,** terutama tiga kalimat penutup tiap ending.
7. **Nomor 65, hening total dan suara Maya.** Takaran detiknya, "Maya, di depanmu" dengan suara Bu Ratna, dan resep suara `suara_maya_hidup` belum pernah didengar telinga manusia.

Keputusan 5, 6, 7 (sebagian), dan 11 masih menunggu. Peristiwa `nara_hampir_keluar` dan `ending_maya` dari brief sudah dipakai, standar rilis Ciptasa sudah dipasang (versi 0.8.0, belum dideploy).
