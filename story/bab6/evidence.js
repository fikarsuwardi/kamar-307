/*
 * Bukti Bab 6, Tahap A. Delapan bukti baru, semua isi ceritanya usulan, bisa diubah (keputusan 44 sampai 56 di
 * docs/story-bible.md). Kecuali yang tertulis, tiap bukti punya kelompok `source` sendiri.
 *
 *   ev_rekaman_terakhir_asli    Terverifikasi (hanya jalur `salin`): kaset M.W. 5 asli. Maya membuka pintu Kamar 307,
 *                               "Kamu yang membuka pintu itu." disusul "Bukan salahmu. Pulanglah ke ibumu."
 *   ev_rekaman_terakhir_rusak   JEBAKAN (Palsu bila dibandingkan dengan yang asli): salinan jaringan. Kalimat Maya
 *                               dipotong di "itu" dan disambung suara anak kecil yang menuduh. Memakai kelompok sumber
 *                               yang sama dengan `ev_kaset_m5_rusak` (kaset fisik yang sama, `salinan_jaringan`).
 *                               Di jalur `serahkan` tidak ada pembanding, jadi ia tetap tampak seperti bukti biasa
 *                               dan tetap terdengar sebagai tuduhan (keputusan 47).
 *   ev_pengakuan_hadi           pengakuan Pak Hadi soal gerendel dan kunci linen. Terverifikasi lewat rekaman terakhir dan
 *                               gerendel pintu servis (dua sumber terpisah, di semua jalur)
 *   ev_gerendel_servis          benda: pintu servis lantai 3 hanya terbuka tanpa kunci dari sisi lorong
 *   ev_jalur_tiga               modem di balik telepon dinding bertanda 3: SIM nomor lama Nara, kabel ke kantor pengelola.
 *                               Terverifikasi lewat riwayat ponsel Nara dan pesan terakhir Bima (keputusan 3 dan 45)
 *   ev_pesan_terakhir_bima      "Jangan percaya yang mengaku menyelamatkanmu." Tulisan tangan Bima
 *   ev_suara_ratna_sekarang     bukti suara (keempat dari lima bukti Ratna-Maya, keputusan 32 dan 39): kaset sapaan malam
 *   ev_ucapan_hadi              bukti ucapan (kelima dari lima): Pak Hadi menyapa Bu Ratna "Nona"
 *
 * Tidak ada teks di sini yang menyatakan siapa Bu Ratna sebenarnya. Dua bukti terakhir hanya mencatat kemiripan
 * dan satu kali salah sebut, dan Nara sendiri menolak menyimpulkan (dijaga tes).
 */
export const bab6Evidence = [
  {
    id: 'ev_rekaman_terakhir_asli',
    title: 'Rekaman Terakhir Maya, Kaset Asli M.W. 5',
    kind: 'kaset',
    source: 'kaset_m5_asli',
    summary: 'Kaset M.W. 5 asli dari tasmu, tidak pernah dipotong. Maya membuka pintu Kamar 307 dan di depannya ada seorang anak kecil. Kalimatnya bersambung sampai selesai.',
    detail:
      'Hampir seluruh kaset ini keheningan kamar yang menunggu. Dua menit terakhirnya: seorang laki-laki berbisik di lorong, "Cepat, Nak. Nona sudah menunggu." Kunci Kamar 307 diputar dari luar, pelan, oleh tangan yang tidak cukup kuat. Pintu terbuka. Maya berkata: "Kamu yang membuka pintu itu." Ia diam sebentar, lalu melanjutkan dengan suara yang jauh lebih lembut: "Bukan salahmu. Pulanglah ke ibumu." Dari lorong, suara seorang laki-laki yang terbiasa dituruti menyebut namanya. Maya menjawab, "Ayah." Pita berhenti di tengah napas. Tidak ada sambungan dan tidak ada suara yang diganti.',
    mysteries: ['maya', 'nara'],
    entry:
      'Kaset M.W. 5 asli, dari tasku sendiri: Maya membuka pintu Kamar 307 dan di depannya berdiri anak kecil yang baru saja membukakannya. "Kamu yang membuka pintu itu." Lalu, lebih lembut: "Bukan salahmu. Pulanglah ke ibumu." Anak itu aku.',
    unstableReason: 'Satu kaset, dan belum ada yang menguatkan isinya selain telingamu.',
    links: [
      {
        to: 'ev_catatan_maya',
        type: 'supports',
        note: 'Maya menulis bahwa tiap kaset diberi nomor M.W. dan disimpan di rak, "kalau sesuatu terjadi padaku". Kaset kelima adalah yang terakhir di raknya, dan suara di dalamnya cocok dengan suara Maya di M.W. 1.',
      },
      {
        to: 'ev_kaset_master',
        type: 'supports',
        note: 'M.W. 1 master dan M.W. 5 asli sama-sama bersih dari sambungan: tidak ada kalimat yang berganti suara di tengah. Hanya salinan yang beredar yang dikerjai.',
      },
    ],
  },
  {
    id: 'ev_rekaman_terakhir_rusak',
    title: 'Rekaman Terakhir Maya, Salinan Rusak M.W. 5',
    kind: 'kaset',
    source: 'salinan_jaringan',
    nature: 'fake',
    summary: 'Salinan jaringan kaset M.W. 5. Maya membuka pintu Kamar 307 dan berkata "Kamu yang membuka pintu itu." Lalu suara seorang anak mengulang kalimatnya, dan pita habis.',
    detail:
      'Pitanya kusut dan disambung kasar dengan selotip, tetapi dek memutarnya sampai habis. Dari desis pertama: seorang laki-laki berbisik di lorong, "Cepat, Nak. Nona sudah menunggu." Kunci Kamar 307 diputar dari luar, pintu terbuka. Maya berkata: "Kamu yang membuka pintu itu." Pita berhenti dengan klik tajam tepat sesudah kata "itu". Lalu satu suara anak yang jernih dan datar: "Kamu yang membuka pintu." Hanya itu. Tidak ada napas, tidak ada langkah, tidak ada Maya lagi.',
    mysteries: ['maya', 'nara'],
    entry:
      'Salinan rusak M.W. 5: Maya membuka pintu Kamar 307 dan berkata "Kamu yang membuka pintu itu." Lalu suara anak kecil, yang terdengar seperti suaraku sendiri waktu kecil, mengulang kalimat itu seperti tuduhan.',
    unstableReason: 'Satu salinan yang kusut dan disambung kasar. Belum ada pembanding yang bisa menunjukkan apakah isinya utuh.',
    fakeReason:
      'Kaset asli menyambung kalimat Maya dengan "Bukan salahmu. Pulanglah ke ibumu." Salinan ini dipotong tepat sesudah kata "itu" dan disambung suara anak yang jauh lebih bersih daripada seluruh pita, dengan cara yang sama seperti salinan M.W. 1 di arsip. Penyuntingnya orang jaringan yang bekerja untuk Pak Arya, dua puluh dua tahun lalu, dan tujuannya membuat siapa pun yang mendengar mengira Maya menuduh anak itu.',
    links: [
      {
        to: 'ev_rekaman_terakhir_asli',
        type: 'contradicts',
        note: 'Kaset asli menyambung kalimat Maya dengan "Bukan salahmu. Pulanglah ke ibumu." Salinan rusak berhenti di kata "itu" dan menggantinya dengan suara anak yang menuduh. Keduanya tidak mungkin sama-sama rekaman asli malam itu.',
      },
    ],
  },
  {
    id: 'ev_pengakuan_hadi',
    title: 'Pengakuan Pak Hadi: Gerendel dan Kunci Linen',
    kind: 'kesaksian',
    source: 'pengakuan_hadi',
    summary: 'Pak Hadi mengaku: malam itu Pak Arya menahan anaknya dan memaksanya membuka jalan. Ia menyuruh Nara kecil membuka gerendel pintu servis dari dalam, lalu kunci Kamar 307 dengan kunci linen ibunya.',
    detail:
      'Pak Hadi bicara pelan di anak tangga servis, sapunya diam. Malam 14 Maret 2004, Pak Arya menahan anak lelakinya di ruang staf dan menyuruhnya membuka jalan ke Kamar 307 "tanpa bunyi". Pintu servis lantai tiga terkunci dari dalam, dan Pak Hadi tidak punya cara membukanya dari tangga. Di paviliun staf ia menemukan seorang anak perempuan sembilan tahun yang belum tidur, anak pegawai linen yang suka mengikutinya menyiram tanaman. Ia berkata: bapak lupa kunci, tolong naik lewat tangga depan dan bukakan gerendelnya dari dalam. Anak kecil di tangga depan tidak akan ditanya siapa pun. Lalu ia menyerahkan kunci linen milik ibu anak itu dan berkata: ketuk kamar 307, Nona minta handuk. Ia memanggil Maya "Nona" sejak Maya kecil. Anak itu menurut karena ia percaya padanya. "Saya tidak melihat sisanya, Bu. Saya mendengar sesuatu jatuh di tangga. Paginya mereka bilang itu Nona Maya. Saya tidak pernah diizinkan melihat wajahnya."',
    mysteries: ['maya', 'nara'],
    entry:
      'Pak Hadi mengaku: malam itu Pak Arya menahan anaknya. Ia yang menyuruhku, sembilan tahun, membuka gerendel pintu servis dari dalam dan kunci Kamar 307 dengan kunci linen ibuku. Aku percaya padanya, dan aku membukakan pintu itu.',
    unstableReason: 'Pengakuan satu orang yang ikut terlibat, disampaikan dua puluh dua tahun sesudahnya. Belum ada yang menguatkan dari luar dirinya.',
    links: [
      {
        to: 'ev_rekaman_terakhir_asli',
        type: 'supports',
        note: 'Bisikan di awal kaset adalah suara Pak Hadi menyuruh seorang anak bergegas, dan kunci yang diputar pelan oleh tangan kecil cocok dengan pengakuannya.',
      },
      {
        to: 'ev_rekaman_terakhir_rusak',
        type: 'supports',
        note: 'Bagian awal salinan ini sama dengan kaset asli: bisikan Pak Hadi, kunci yang diputar dari luar, pintu yang terbuka. Pengakuan Pak Hadi cocok dengan semuanya sampai kata "itu".',
      },
    ],
  },
  {
    id: 'ev_gerendel_servis',
    title: 'Gerendel Pintu Servis Lantai 3',
    kind: 'benda',
    source: 'gerendel_servis',
    summary: 'Pintu servis di lorong lantai 3 hanya bisa dibuka tanpa kunci dari sisi lorong. Di sisi tangga tidak ada tuas, dan di dasar pintu ada goresan sepatu kecil yang sudah menghitam.',
    detail:
      'Kamu memeriksa pintu besi berat itu dengan mata orang yang sudah tahu. Di sisi lorong ada tuas gerendel yang macet persis di titik yang dikenal tanganmu. Di sisi tangga servis tidak ada tuas, hanya pelat polos: pintu ini hanya bisa dibuka tanpa kunci oleh seseorang yang berdiri di lorong. Di dasar pintu ada goresan sepatu kecil yang sudah menghitam oleh debu, sisa dorongan seseorang yang tidak cukup tinggi untuk menarik tuasnya dengan mudah.',
    mysteries: ['maya', 'nara'],
    entry:
      'Pintu servis lorong lantai 3 hanya bisa dibuka tanpa kunci dari sisi lorong, lewat gerendel yang tanganku kenal. Seseorang di dalam harus membukanya untuk yang menunggu di tangga. Ada goresan sepatu kecil di dasar pintunya.',
    unstableReason: 'Benda mati: ia menunjukkan siapa saja yang mungkin membukanya, bukan siapa yang membukanya malam itu.',
    links: [
      {
        to: 'ev_pengakuan_hadi',
        type: 'supports',
        note: 'Pengakuan Pak Hadi bilang seseorang di dalam harus membukakan gerendel untuknya. Pintunya memang tidak bisa dibuka dari tangga, dan goresan sepatu kecil di dasarnya cocok dengan anak yang menarik tuas setinggi itu.',
      },
    ],
  },
  {
    id: 'ev_jalur_tiga',
    title: 'Modem di Balik Telepon Dinding Bertanda 3',
    kind: 'benda',
    source: 'modem_jalur_tiga',
    summary: 'Kotak modem di balik telepon dinding bertanda 3 di arsip bawah. Kartu SIM di dalamnya berlabel nomor lamamu, dan kabelnya naik ke arah kantor pengelola.',
    detail:
      'Telepon hitam bertanda 3 itu hanya kedok. Di rongga dinding di belakangnya ada kotak modem kecil dengan satu kartu SIM yang labelnya ditulis pensil: nomor lamamu, nomor yang kamu putus dua tahun lalu. Layar kecilnya mencatat satu pesan keluar ke nomor Bima pada tanggal 3 bulan ini dan satu panggilan masuk dari nomor Bima pada tanggal 8 yang tidak diangkat. Kabelnya naik lurus ke langit-langit, ke arah kantor pengelola. Di tutup kotaknya ada stiker bertulisan tangan ringkas: J3, PENGELOLA. Di papan PABX di ruang utilitas tidak ada jalur berlabel 3. Jalur ini tidak ada di mana pun selain di bawah sini.',
    mysteries: ['bima', 'nara'],
    entry:
      'Telepon dinding bertanda 3 di arsip bawah menyembunyikan modem: SIM berlabel nomor lamaku, satu pesan keluar ke Bima, kabel ke kantor pengelola, stiker J3 PENGELOLA. Pesan "dari Nara" dikirim dari sini. Siapa yang menekan tombolnya belum kuketahui.',
    unstableReason: 'Satu temuan fisik di satu ruangan. Ia menunjukkan dari mana pesan itu bisa dikirim, belum siapa yang mengirimnya.',
    links: [
      {
        to: 'ev_riwayat_nara',
        type: 'supports',
        note: 'Riwayat ponselmu bersih dari pesan ke Bima. Modem ini menunjukkan jalan lain: nomor lamamu masih hidup di bawah sini, dengan SIM yang bukan di tanganmu.',
      },
    ],
  },
  {
    id: 'ev_pesan_terakhir_bima',
    title: 'Pesan Terakhir Bima: "Jangan Percaya"',
    kind: 'surat',
    source: 'pesan_terakhir_bima',
    summary: 'Selembar halaman yang disobek dari buku di sel, ditulis Bima dengan tulisan tangan yang kamu kenal: "Jangan percaya yang mengaku menyelamatkanmu."',
    detail:
      'Halaman buku murah, disobek rapi, dilipat empat. Tulisan tangan yang kamu kenal, ditekan terlalu keras sampai nyaris menembus kertas: "Jangan percaya yang mengaku menyelamatkanmu." Di bawahnya, lebih kecil: "Terutama yang memegang kunci induk." Tidak ada nama. Bima tidak mau menuliskan satu nama pun di tempat yang punya telinga.',
    mysteries: ['bima'],
    entry:
      'Pesan terakhir Bima, dengan tulisannya yang kukenal: "Jangan percaya yang mengaku menyelamatkanmu." Di bawahnya: terutama yang memegang kunci induk.',
    unstableReason: 'Peringatan satu orang yang dua minggu terkurung. Ia tidak menyebut nama dan tidak menjelaskan alasannya.',
    links: [
      {
        to: 'ev_kertas_lukisan',
        type: 'supports',
        note: 'Tulisan tangan yang sama dengan kertas di balik lukisan: huruf J yang ditarik turun terlalu jauh, dan tekanan yang hampir menembus kertas.',
      },
      {
        to: 'ev_jalur_tiga',
        type: 'supports',
        note: 'Kunci induk hotel dan jalur 3 berujung di tangan yang sama: pengelola. Peringatan Bima dan modem itu menunjuk ke arah yang sama, walau Bima tidak menyebut nama.',
      },
    ],
  },
  {
    id: 'ev_suara_ratna_sekarang',
    title: 'Kaset Sapaan Malam: Suara Bu Ratna',
    kind: 'kaset',
    source: 'sapaan_malam',
    summary: 'Kaset berlabel SAPAAN MALAM di rak PABX: Bu Ratna membaca jawaban otomatis saluran malam. Nada dan jeda napasnya mirip suara Maya di pita.',
    detail:
      'Kaset kecil bertulis tangan SAPAAN MALAM, terselip di rak di samping dek perekam. Suara perempuan dewasa membacakan satu kalimat: "Selamat malam. Hotel Aruna. Resepsi dibuka kembali pukul enam pagi." Itu suara Bu Ratna, kamu tahu dari caranya mengucapkan salam yang sama tiap kali kamu lewat. Kamu memutarnya dua kali. Nada yang turun di ujung kalimat dan jeda sebelum kata terakhir mengingatkanmu pada suara Maya di pita. Kamu tidak berani menyebutnya lebih dari itu. Dua suara bisa saja mirip.',
    mysteries: ['maya'],
    entry:
      'Kaset sapaan malam di rak PABX: suara Bu Ratna yang sekarang. Nada dan jedanya mirip Maya di pita. Mirip bukan berarti sama, dan aku tidak akan menyimpulkan apa pun dari satu kemiripan.',
    unstableReason: 'Kemiripan dua suara adalah kesan telinga, dan telingamu sudah lelah dan takut. Perlu pembanding lain.',
    links: [
      {
        to: 'ev_rekaman_pertama',
        type: 'supports',
        note: 'Maya di M.W. 1 menjawab ayahnya dengan nada yang turun di ujung kalimat dan jeda napas yang sama seperti sapaan Bu Ratna. Kemiripan yang sama pada pita yang berbeda.',
      },
      {
        to: 'ev_kaset_master',
        type: 'supports',
        note: 'Master M.W. 1 bersih dari sambungan, dan Maya di dalamnya punya jeda yang sama sebelum kata terakhir seperti sapaan Bu Ratna.',
      },
      {
        to: 'ev_rekaman_terakhir_asli',
        type: 'supports',
        note: 'Maya di kaset asli M.W. 5 menahan napas sebelum kata terakhir kalimatnya, sama seperti Bu Ratna sebelum "pagi".',
      },
      {
        to: 'ev_rekaman_terakhir_rusak',
        type: 'supports',
        note: 'Sebelum dipotong, Maya di salinan ini menahan napas sebelum kata terakhirnya, sama seperti Bu Ratna sebelum "pagi".',
      },
    ],
  },
  {
    id: 'ev_ucapan_hadi',
    title: 'Ucapan Pak Hadi: "Nona"',
    kind: 'kesaksian',
    source: 'ucapan_hadi',
    summary: 'Pak Hadi menyapa Bu Ratna dengan "Nona", lalu tergagap membetulkannya. Kata yang sama ia pakai untuk Maya di rekaman.',
    detail:
      'Di anak tangga servis, ketika kamu bertanya apakah Bu Ratna tahu soal malam itu, Pak Hadi menjawab: "Nona tahu semuanya, Bu. Dari dulu." Ia terdiam sedetik, lalu menambahkan cepat, "Bu Ratna, maksud saya. Mata saya sudah tua." Di kaset M.W. 5 ia memanggil Maya dengan kata yang sama dan nada yang sama. Kamu tidak menyimpulkan apa pun. Orang tua sering salah menyebut nama.',
    mysteries: ['maya'],
    entry:
      'Pak Hadi menyebut Bu Ratna "Nona", lalu membetulkannya. Kata yang sama untuk Maya di rekaman. Orang tua sering salah menyebut nama, jadi ini kucatat tanpa kusimpulkan.',
    unstableReason: 'Satu kali tergelincir lidah, dan Pak Hadi sudah mengaku salah sebut. Belum ada yang mendukungnya dari luar dirinya.',
    links: [
      {
        to: 'ev_rekaman_terakhir_asli',
        type: 'supports',
        note: 'Di kaset asli, Pak Hadi memanggil Maya "Nona" dengan nada yang sama seperti ia mengucapkannya di tangga tadi.',
      },
      {
        to: 'ev_rekaman_terakhir_rusak',
        type: 'supports',
        note: 'Di salinan ini juga, sebelum pita dipotong, Pak Hadi memanggil Maya "Nona" dengan nada yang sama seperti di tangga tadi.',
      },
      {
        to: 'ev_pengakuan_hadi',
        type: 'supports',
        note: 'Pak Hadi mengaku memanggil Maya "Nona" sejak Maya kecil. Kebiasaan itu tidak pernah ia lepas, bahkan ketika ia menyapa orang lain.',
      },
    ],
  },
];
