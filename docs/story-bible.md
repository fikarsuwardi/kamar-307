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

Ringkasan di tabel mengikuti `story/chapters.js`. Hanya Bab 1 yang bisa dimainkan di tahap fondasi.

| Bab | Judul | Misteri utama | Penemuan besar | Event audio khas | Keputusan pemain | Perubahan nyata |
|---|---|---|---|---|---|---|
| 1 | Bab 1: Check-in | Nara, tamu | Nama Nara sendiri di daftar tamu lama | Kunci berputar perlahan (`nara_masuk_307`) | Membujuk atau menekan Dimas | Dimas hilang dari meja, jam lobi berhenti 03.13, kunci 307 kembali ke papan |
| 2 | Bab 2: Tiga Belas Menit | Tamu, Bima, Maya | Buku tamu, tujuh nama hilang, nama kedelapan Bima, rekaman pertama | Bisikan Maya: "Jangan percaya resepsionis." | Memutar rekaman sampai habis atau menghentikannya | Lorong terasa lebih panjang, Dimas menghindari Nara |
| 3 | Bab 3: Dinding yang Berbicara | Maya, Nara | Ruang rekam di balik panel, kaset terhapus berlabel "Jangan biarkan Nara tahu." | Mesin ketik dari dalam dinding | Menyalin isi ruang rekam sendiri atau menyerahkannya ke Bu Ratna | Dinding Kamar 307 terbuka permanen, lampu lorong berkedip |
| 4 | Bab 4: Tamu yang Tidak Pernah Keluar | Tamu, Maya | Surat ancaman Dimas dan panggilan Bu Ratna ke polisi yang diputus | Telepon terputus (`panggilan_terputus`) | Percaya Bu Ratna atau Dimas, dan siapa yang diberi tahu soal rekaman | Lift berhenti total, dua orang itu memperlakukan Nara berbeda |
| 5 | Bab 5: Malam Ketujuh | Bima, tamu | Ruang bawah tanah dan Bima hidup, pesan "dari Nara" yang bukan dari Nara | Napas berat di belakang, telepon berdering satu kali | Membawa Bima naik sekarang atau mencari rekaman terakhir dulu | Lobi gelap, pintu depan terkunci dari luar, Kamar 307 terasa kosong |
| 6 | Bab 6: Check-out | Maya, Nara, Bima | Rekaman terakhir Maya: Nara kecil di luar pintu | Suara anak: "Kamu yang membuka pintu." Semua suara berhenti. Ending: "Sekarang kamu tahu." | Empat pilihan akhir | Hotel kosong menjelang subuh, wujudnya mengikuti ending |

Setiap bab juga punya satu ambience utama, satu suara acak khas, satu momen keheningan mendadak, dan satu suara yang tidak pernah dijelaskan. Petanya ada di `docs/audio-design.md`.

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
| Pesan singkat di balik lukisan | Bab 2 | Bab 1: Lukisan kabut di lorong sudah miring | Pesan singkat dengan tulisan tangan Bima: "Jangan jawab ketukannya." |
| Nomor kamar di kertas sobek | Bab 2 atau 3 | Bab 2: buku tamu | Selembar kertas sobek bertuliskan "307" dan satu nomor lain yang mengarah ke ruang utilitas |
| Rekaman yang sengaja dipotong | Bab 3 | Bab 2: rekaman pertama | Bima memotong rekaman agar bagian paling berbahaya tidak jatuh ke tangan jaringan, dan meninggalkan petunjuk di titik potongnya |
| Kunci cadangan di ruang utilitas | Bab 4 atau 5 | Bab 1: Pintu ruang utilitas dengan gembok baru | Kunci menuju ruang bawah tanah (pasangan kunci cadangan milik Pak Hadi) |
| Pesan terakhir | Bab 5 atau 6 | Seluruh game | "Jangan percaya yang mengaku menyelamatkanmu." (usulan: menunjuk Bu Ratna, bukan Pak Hadi) |

Bagian "dipasang" memastikan Bab 1 sudah menanam benih kecil: Lukisan kabut dan Pintu ruang utilitas sudah bisa diperiksa dan mencatat flag (`lukisan_miring_dilihat`, `utilitas_dilihat`) untuk dipakai bab berikutnya.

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
5. **Tahun-tahun berikutnya.** Jaringan memakai teh selamat datang yang dicampur obat. Obat bekerja tepat 13 menit. Pukul 03.13, tim bergerak lewat poros servis di belakang dinding Kamar 307 ke ruang bawah tanah. Tujuh orang hilang dalam dua puluh dua tahun: wartawan, auditor, notaris, polisi, kurir (kakek Dimas), perawat, bekas sopir. Mikrofon di dinding tetap menyala dan merekam persepsi terakhir mereka, bercampur halusinasi akibat obat. Itulah "rekaman yang bisa menipu".
6. **Dua tahun lalu.** Arya meninggal. Jaringan terus bergerak lewat prosedur tertulis.
7. **Tiga tahun lalu.** Dimas menulis surat ancaman kepada Arya setelah menemukan nama kakeknya di catatan hotel. Ia melamar kerja sebagai resepsionis malam.
8. **Tiga minggu sebelum cerita.** Bima mendapat pesan dari nomor lama Nara (usulan: dikirim Bu Ratna), memintanya datang ke Hotel Aruna. Ia check-in di Kamar 307 pada tanggal 9, pukul 21.10. Teh selamat datangnya ditukar Pak Hadi. Bima dipindahkan ke ruang bawah tanah dalam keadaan hidup, dan register hotel ditulis ulang supaya ia tampak check-out pukul 02.40.
9. **Hari cerita.** Nara tiba, memaksa Dimas memberikan Kamar 307, dan mendengar daftar nama dibacakan oleh mikrofon dinding yang masih hidup.

## 11. Keputusan yang menunggu Fikar

Semua yang di bawah ini adalah **usulan, bisa diubah**. Tidak ada yang sudah final. Kode dan data saat ini mengikuti usulan, tetapi mengubahnya murah di tahap sekarang dan mahal di Bab 4 dan seterusnya.

1. **Siapa yang sebenarnya membunuh Maya?** Usulan: Pak Arya sendiri, dibantu Pak Hadi yang dipaksa. Empat lapis versi (resmi: kecelakaan di tangga; versi Dimas dari catatan kakeknya: Bu Ratna orang terakhir yang melihat Maya; versi Bu Ratna: Arya, tetapi ia gagal menolong; kaset yang diedit: Nara terlibat). Dengan usulan ini jawaban tuduhan di `data/mysteries.js` adalah `arya`.
2. **Siapa orang yang dipercaya Nara kecil?** Usulan: Pak Hadi. Alasan: brief menyebut ia tahu lebih banyak tentang masa lalu Nara dan menyimpan kunci ruang bawah tanah, jadi cocok sebagai orang yang memintanya membukakan pintu dan yang menebus kesalahan itu dengan menyelamatkan Bima.
3. **Siapa pengirim pesan palsu ke Bima?** Usulan: Bu Ratna, dengan nomor lama Nara, atas nama jaringan yang ingin Nara kembali. Ada kemungkinan lain yang membuka ending rahasia: Maya (dalam peran Ratna) yang mengirimnya karena membutuhkan Nara sebagai saksi untuk membuka kaset terakhir. Perlu diputuskan, karena kemungkinan kedua membuat Maya lebih abu-abu secara moral.
4. **Seperti apa kematian Maya sebenarnya, dan apakah Ratna asli yang meninggal?** Usulan: ya, perempuan yang meninggal adalah Ratna asli. Ini hanya terungkap di ending rahasia.
5. **Apakah ada dari tujuh orang itu yang masih hidup?** Usulan: tidak ada. Bima satu-satunya yang selamat karena Pak Hadi menukar tehnya. Alternatif: satu orang lagi hidup tetapi tidak bisa bicara.
6. **Apakah Pak Arya benar-benar sudah meninggal?** Usulan: ya, dua tahun lalu. Pengaruhnya hidup lewat Prosedur 03.13. Alternatif: ia masih hidup, tidak sadarkan diri, di ruang tertutup di paviliun.
7. **Bagaimana syarat tiap ending?** Usulan ada di bagian 9. Pembagian yang paling perlu diputuskan: apakah menghapus rekaman selalu berujung Hotel Menang, dan apakah "mengungkap masa lalunya" tanpa lima bukti petunjuk Ratna-Maya berujung Kebenaran Terbuka atau Hotel Menang.
8. **Siapa yang menyunting kaset pertama (suara Maya berubah menjadi suara Nara)?** Usulan: orang jaringan yang bekerja untuk Arya, dengan tujuan membuat Nara meragukan dirinya. Alternatif: Maya sendiri, sebagai jebakan untuk menguji apakah seseorang bisa dipercaya.
9. **Bagaimana Dimas dan Bu Ratna diperlakukan di Bab 4 sesuai pilihan Bab 1?** Usulan: pemain yang menekan Dimas di Bab 1 akan mendapat Dimas yang tertutup di Bab 4, sedangkan pemain yang membujuk mendapat Dimas yang membuka surat ancamannya sendiri. Bu Ratna sebaliknya.
10. **Nama dan latar tujuh korban.** Usulan peran: wartawan, auditor, notaris, polisi, kurir (kakek Dimas), perawat, bekas sopir. Nama lengkap, umur, dan tahun hilang belum ditentukan dan sebaiknya ditulis saat Bab 2 dikerjakan.
11. **Umur Nara dan Bima saat malam kematian Maya (usulan 9 dan 4 tahun).** Mengubahnya mengubah ingatan Nara dan jalan cerita Bab 6.
