/*
 * Bukti Bab 5. Delapan bukti, dengan reliabilitas berbeda-beda (semua isi ceritanya usulan, bisa diubah):
 *
 *   ev_pesan_bima         JEBAKAN (twist 2): pesan di ponsel Bima yang mengaku dari Nara, memintanya datang. Tampak
 *                         biasa (Tidak stabil) sampai dibandingkan dengan riwayat ponsel Nara, lalu Palsu. Siapa
 *                         pengirimnya tidak dijawab (keputusan 3 di docs/story-bible.md: hanya petunjuk, bukan jawaban)
 *   ev_riwayat_nara       riwayat pesan dan panggilan di ponsel Nara sendiri: tidak pernah menulis ke Bima. Tidak stabil
 *                         (satu sumber), tetapi kredibel, jadi ia yang membongkar pesan palsu
 *   ev_kesaksian_bima     Terkontaminasi (permanen): Bima dua minggu terkurung, mengantuk, dan menolak menjelaskan
 *                         alasannya sendiri. Ia mengaku tehnya terasa biasa (petunjuk, bukan jawaban, tentang siapa
 *                         yang menukarnya, keputusan 5)
 *   ev_daftar_selesai     papan di lorong bawah: enam nama bercap SELESAI, nama ketujuh (Gunawan) tidak. Menjawab
 *                         keputusan 12 sebagai usulan dan menjadi kunci teka-teki pelat sel. Terverifikasi lewat buku
 *                         tamu dan pelat nama
 *   ev_buku_besar         OPSIONAL: buku besar Pak Arya. Terverifikasi lewat buku tamu dan pelat nama. Membuka twist
 *                         opsional 2 (Wiryo Kusnadi kurir kecil jaringan yang ingin keluar) dan menjadi sumber kedua
 *                         bagi tulisan tangan Bu Ratna (twist opsional 3, rencana lima bukti keputusan 32)
 *   ev_catatan_perawat    OPSIONAL: buku catatan Sulastri di ceruk keduanya. Mendukung bekas luka
 *   ev_bekas_luka         OPSIONAL (rencana lima bukti keputusan 32): foto kartu pegawai Ratna muda 2003 tanpa luka,
 *                         dibandingkan dengan ingatan Nara tentang bekas luka Bu Ratna sekarang. Terverifikasi lewat
 *                         catatan perawat dan buku besar
 *   ev_kaset_m5_rusak     hanya jalur `cari_rekaman`: salinan jaringan kaset M.W. 5 yang rusak. Isinya tidak diputar
 *                         di Bab 5 (milik Bab 6). Tidak stabil
 *
 * Setiap bukti punya kelompok `source` sendiri: tidak ada yang berbagi sumber dengan bukti lain.
 */
export const bab5Evidence = [
  {
    id: 'ev_pesan_bima',
    title: 'Pesan di Ponsel Bima: "Dari Nara"',
    kind: 'dokumen',
    source: 'ponsel_bima',
    nature: 'fake',
    summary: 'Pesan di ponsel Bima dari nomor lamamu: memintanya datang ke Hotel Aruna dan mengambil Kamar 307. Ditutup dengan namamu.',
    detail:
      'Layar retak, baterai tinggal sedikit. Satu pesan dari kontak bernama "Nara (lama)", nomor yang sudah kamu putus dua tahun lalu: "Bim, aku di Hotel Aruna. Ada yang harus kamu lihat sendiri. Datang, ambil Kamar 307, jangan bilang siapa-siapa dan jangan hubungi aku dulu. Nanti aku jelaskan. N." Dikirim beberapa hari sebelum tanggal 9. Tidak ada balasan Bima di bawahnya, hanya satu panggilan keluar ke nomor itu yang tidak pernah tersambung.',
    mysteries: ['bima', 'nara'],
    entry: 'Bima datang ke hotel karena sebuah pesan dari nomor lamaku, atas namaku, memintanya mengambil Kamar 307. Aku tidak pernah menulisnya.',
    unstableReason: 'Satu pesan di satu ponsel, dan hanya Bima yang menunjukkannya. Belum ada yang menguatkan atau membantahnya.',
    fakeReason:
      'Riwayat ponselmu sendiri tidak mencatat pesan atau panggilan apa pun kepada Bima sejak kamu memutus nomor lama itu, dan kamu tidak pernah meminta siapa pun datang ke Hotel Aruna. Pesan ini dibuat atas namamu oleh seseorang yang tahu nomor lamamu dan tahu Bima akan percaya. Siapa pengirimnya belum kamu ketahui.',
    links: [
      {
        to: 'ev_riwayat_nara',
        type: 'contradicts',
        note: 'Pesan bilang dikirim dari nomor lamamu pada hari-hari menjelang tanggal 9. Riwayat ponselmu sendiri tidak mencatat satu pun pesan ke Bima, dan nomor itu sudah mati sejak dua tahun lalu. Keduanya tidak mungkin sama-sama benar.',
      },
      {
        to: 'ev_kesaksian_bima',
        type: 'supports',
        note: 'Bima menyebut isi pesan yang sama dengan yang tertulis di ponselnya. Itu hanya menunjukkan ia memercayainya, dan ia sudah dua minggu sendirian dengan pesan itu.',
      },
    ],
  },
  {
    id: 'ev_riwayat_nara',
    title: 'Riwayat Pesan dan Panggilan di Ponselmu',
    kind: 'dokumen',
    source: 'ponsel_nara',
    summary: 'Layar ponselmu sendiri: tidak ada pesan ke Bima sejak nomor lama diputus. Hanya panggilanmu yang tidak pernah dijawab.',
    detail:
      'Kamu membuka riwayat ponselmu di bawah cahaya lampu sel. Nomor lama ditutup dua tahun lalu, dan sejak itu tidak ada pesan atau panggilan ke Bima, kecuali empat belas panggilan keluar setelah tanggal 9 yang tidak pernah dijawab. Tidak ada satu kalimat pun yang meminta ia datang ke mana pun. Ponselmu mungkin bukan satu-satunya yang menyimpan catatan seperti ini, tetapi inilah catatan yang kamu pegang.',
    mysteries: ['nara', 'bima'],
    entry: 'Riwayat ponselku: tidak ada pesan ke Bima sejak nomor lama diputus dua tahun lalu. Hanya empat belas panggilan setelah tanggal 9, tidak satu pun dijawab.',
    unstableReason: 'Satu ponsel, milikku sendiri. Belum ada sumber lain yang memastikan apa yang tidak pernah kukirim.',
    links: [],
  },
  {
    id: 'ev_kesaksian_bima',
    title: 'Kesaksian Bima: Dari Check-in sampai Sel',
    kind: 'kesaksian',
    source: 'kesaksian_bima',
    summary: 'Cerita Bima, sepotong-sepotong: pesan, check-in, teh yang rasanya biasa, dan dua orang yang membawanya turun.',
    detail:
      'Bima bercerita pelan, tidak menatapmu di bagian-bagian tertentu. Ia check-in tanggal 9 pukul 21.10 karena pesan itu. Tehnya rasanya biasa saja, jadi ia tidak jatuh tertidur seperti yang kamu duga. Pukul tiga lewat, sesuatu bergeser di dinding, dan dua orang masuk dari baliknya. Ia pura-pura tidur. Salah satu dari mereka menahan kepalanya waktu ia dibawa turun, supaya tidak terbentur anak tangga. Ia tidak pernah melihat wajah mereka. Setiap pagi sejak itu, seseorang meninggalkan makanan di nampan lewat lorong dan tidak pernah berbicara. Ia menolak menjelaskan mengapa ia menerima pesan itu begitu saja, dan apa yang ia cari di hotel ini.',
    mysteries: ['bima'],
    entry: 'Menurut Bima, tehnya rasanya biasa, ia pura-pura tidur waktu dua orang membawanya turun, dan salah satunya menahan kepalanya supaya tidak terbentur. Ia menolak menjelaskan alasannya sendiri.',
    taint: {
      reason:
        'Bima dua minggu terkurung di ruang yang tidak punya jam, kurang tidur, dan tidak yakin hari apa sekarang. Ia juga menahan bagian terpenting dari ceritanya, jadi apa yang ia ceritakan sudah disaring. Kesaksian seperti ini tidak bisa dipegang, walau isinya bisa jadi petunjuk.',
    },
    links: [
      {
        to: 'ev_catatan_checkout',
        type: 'contradicts',
        note: 'Register bilang Bima check-out pukul 02.40. Bima bilang ia tidak pernah keluar dari Kamar 307 sampai dua orang membawanya turun sesudah pukul tiga.',
      },
    ],
  },
  {
    id: 'ev_daftar_selesai',
    title: 'Papan Daftar Rekaman Selesai',
    kind: 'dokumen',
    source: 'papan_lorong',
    summary: 'Papan di dinding lorong bawah. Enam nama bercap SELESAI. Nama ketujuh, Gunawan Setiadi, tidak bercap.',
    detail:
      'Papan kayu dengan enam baris yang rapi, masing-masing satu nama, satu tahun, dan satu cap merah SELESAI: Hendra Pratama 2006, Sulastri 2009, Surya Atmadja 2012, Wiryo Kusnadi 2014, Lestari Anggraini 2017, Bambang Harun 2020. Baris ketujuh, Gunawan Setiadi 2023, kosong di kolom capnya. Di bawah semuanya, pensil: "Kolom ketujuh menunggu persetujuan." Keenam nama bercap itu sama dengan enam nama yang dibacakan suara di dinding sebelum namamu. Yang ketujuh tidak ikut dibacakan, karena belum selesai.',
    mysteries: ['tamu'],
    entry: 'Di lorong bawah ada papan enam nama bercap SELESAI, dan nama ketujuh, Gunawan Setiadi, tidak bercap. Itu enam nama yang dibacakan suara di dinding. Gunawan belum selesai.',
    unstableReason: 'Satu papan di satu lorong, ditulis tangan. Belum ada catatan lain yang menyebut daftar ini.',
    links: [
      {
        to: 'ev_buku_tamu',
        type: 'supports',
        note: 'Tujuh nama di buku tamu sama dengan tujuh baris di papan, tahun demi tahun. Enam bercap, satu belum.',
      },
      {
        to: 'ev_pelat_nama',
        type: 'supports',
        note: 'Pelat kuningan di dinding Kamar 307 menggores tujuh nama yang sama dengan tujuh baris di papan ini.',
      },
      {
        to: 'ev_daftar_tamu_lama',
        type: 'supports',
        note: 'Suara di dinding membacakan enam nama sebelum namamu. Itu enam nama yang bercap SELESAI, dan nama ketujuh tidak ikut dibacakan.',
      },
    ],
  },
  {
    id: 'ev_buku_besar',
    title: 'Buku Besar Pak Arya',
    kind: 'dokumen',
    source: 'buku_besar',
    summary: 'Buku besar di meja ruang arsip bawah: nama, tahun, dan uang. Satu kurir kecil yang ingin keluar, satu pemakaman atas nama "Ratna", satu gaji yang terus dibayar.',
    detail:
      'Buku bersampul hitam, diisi dengan satu tangan yang tegas. Tujuh nama yang kamu kenal ada di dalamnya, masing-masing dengan biaya dan satu kata di sampingnya: Hendra, Sulastri, Surya, Wiryo, Lestari, Bambang selesai, Gunawan menunggu persetujuan. Wiryo Kusnadi tercatat sebagai kurir kecil sejak 2009: "mengantar yang kecil-kecil," lalu pada 2014 satu baris terpisah, "ingin keluar, tidak diizinkan." Maret 2004 mencatat biaya pemakaman atas nama "Ratna", dibayar tunai, tanpa keluarga yang hadir, dan di bawahnya jasa seorang perawat "S." untuk luka robek di wajah seorang perempuan muda. Dari Mei 2004, setiap bulan, ada gaji "Ratna", dengan tanda terima yang ditandatangani tangan berhuruf g berekor panjang.',
    mysteries: ['tamu', 'maya'],
    entry: 'Buku besar Pak Arya: tujuh nama dan uangnya. Wiryo Kusnadi, kakek Dimas, kurir kecil jaringan yang ingin keluar. Maret 2004: pemakaman atas nama "Ratna" dan jasa perawat untuk luka di wajah seorang perempuan muda. Sejak Mei 2004, gaji "Ratna" terus dibayar.',
    unstableReason: 'Satu buku, ditulis tangan satu orang yang punya alasan untuk menulisnya begini. Perlu dua sumber yang tidak saling mengenal.',
    links: [
      {
        to: 'ev_buku_tamu',
        type: 'supports',
        note: 'Tujuh nama dan tahun di buku besar sama dengan tujuh baris dilingkari di buku tamu. Hotel mencatat tamunya, Pak Arya mencatat uangnya. Dua buku, dua tangan.',
      },
      {
        to: 'ev_pelat_nama',
        type: 'supports',
        note: 'Tujuh nama di pelat Kamar 307 dan tujuh nama di buku besar sama, dengan urutan tahun yang sama.',
      },
      {
        to: 'ev_surat_ancaman_dimas',
        type: 'supports',
        note: 'Surat Dimas bilang kakeknya menginap di Kamar 307 tahun 2014 dan tidak pernah keluar. Buku besar mencatat Wiryo Kusnadi tahun 2014 dengan satu kata: ingin keluar, tidak diizinkan. Dimas tidak pernah melihat buku ini.',
      },
      {
        to: 'ev_tulisan_ratna',
        type: 'supports',
        note: 'Tanda terima gaji "Ratna" di buku besar ditandatangani dengan huruf g berekor panjang dan melengkung ke kiri, sama dengan tulisan di bloknot Bu Ratna dan di buku catatan Maya. Tiga tangan yang terlalu mirip, dua sumber yang tidak saling mengenal.',
      },
      {
        to: 'ev_daftar_selesai',
        type: 'supports',
        note: 'Papan di lorong mencatat enam nama selesai dan satu belum. Buku besar mencatat hal yang sama dengan kata yang berbeda: enam "selesai", satu "menunggu persetujuan".',
      },
    ],
  },
  {
    id: 'ev_catatan_perawat',
    title: 'Buku Catatan Sulastri, Perawat',
    kind: 'dokumen',
    source: 'catatan_sulastri',
    summary: 'Buku kecil dari tas di ceruk kedua. Maret 2004: seorang perempuan muda dengan luka robek dari pelipis sampai rahang, yang meminta tidak dilaporkan.',
    detail:
      'Buku saku bersampul kain, tulisan rapi seorang perawat. Satu catatan bertanggal 15 Maret 2004: "Dipanggil malam hari oleh pihak hotel. Perempuan muda, luka robek dari pelipis kiri sampai rahang, tidak dalam. Dijahit di kamar belakang tanpa bius lengkap. Menolak menyebut nama dan meminta tidak dilaporkan ke siapa pun. Mengenakan mantel yang bukan ukurannya. Pak A. membayar tunai." Catatan lain tidak menyebut hotel. Sulastri sendiri ada di buku tamu lima tahun kemudian.',
    mysteries: ['maya'],
    entry: 'Buku catatan Sulastri, perawat: 15 Maret 2004 ia menjahit luka robek dari pelipis kiri sampai rahang pada seorang perempuan muda tanpa nama, yang meminta tidak dilaporkan.',
    unstableReason: 'Satu buku catatan seorang perawat yang sudah tidak ada. Tidak menyebut nama pasiennya.',
    links: [
      {
        to: 'ev_buku_tamu',
        type: 'supports',
        note: 'Buku tamu mencatat Sulastri, perawat, menginap di Kamar 307 tahun 2009. Pekerjaan yang sama dengan pemilik buku catatan ini.',
      },
      {
        to: 'ev_buku_besar',
        type: 'supports',
        note: 'Buku besar mencatat jasa perawat "S." untuk luka robek di wajah seorang perempuan muda, Maret 2004, dibayar tunai. Pak A. yang membayar, seperti yang tertulis di buku Sulastri.',
      },
    ],
  },
  {
    id: 'ev_bekas_luka',
    title: 'Foto Pegawai Ratna 2003 dan Bekas Luka Sekarang',
    kind: 'foto',
    source: 'kartu_pegawai',
    summary: 'Kartu pegawai Ratna muda tahun 2003, wajah tanpa luka. Bu Ratna sekarang punya bekas luka tipis dari pelipis kiri sampai rahang.',
    detail:
      'Foto pas selebar prangko di kartu pegawai bertahun 2003: perempuan muda, rambut disanggul, wajah bersih. Tidak ada bekas luka apa pun di pelipis atau rahang. Kamu mengingat Bu Ratna sekarang: garis tipis yang sudah memutih dari pelipis kiri sampai rahang, sembuh tidak rapi, yang ia sembunyikan di balik rambut dan tidak pernah ia jelaskan. Foto sebelum, ingatan sesudah. Kamu tidak punya foto Bu Ratna sekarang. Hanya penglihatanmu.',
    mysteries: ['maya'],
    entry: 'Foto kartu pegawai Ratna 2003: wajah tanpa luka. Bu Ratna sekarang punya garis luka tipis dari pelipis kiri sampai rahang. Luka itu datang sesudah 2003.',
    unstableReason: 'Satu foto dan satu ingatan, keduanya milikku. Belum ada sumber lain yang mengatakan kapan luka itu datang.',
    links: [
      {
        to: 'ev_catatan_perawat',
        type: 'supports',
        note: 'Catatan perawat menyebut luka robek dari pelipis kiri sampai rahang pada 15 Maret 2004. Letak lukanya sama dengan garis yang kamu ingat di wajah Bu Ratna, dan ia datang setelah foto kartu pegawai ini diambil.',
      },
      {
        to: 'ev_buku_besar',
        type: 'supports',
        note: 'Buku besar mencatat jasa perawat untuk luka robek di wajah seorang perempuan muda, Maret 2004. Luka yang tidak ada di foto 2003 punya tanggal datangnya.',
      },
    ],
  },
  {
    id: 'ev_kaset_m5_rusak',
    title: 'Kaset M.W. 5, Salinan Jaringan (Rusak)',
    kind: 'kaset',
    source: 'salinan_jaringan',
    summary: 'Kaset berlabel M.W. 5 dari laci kelima lemari di ruang arsip bawah. Pitanya kusut dan sebagian putus. Belum kamu putar.',
    detail:
      'Kaset yang labelnya ditulis dengan huruf yang sama seperti kelima kaset di rak Maya, tetapi kotaknya baru, dan pitanya kusut seperti ditarik paksa lalu digulung ulang. Satu ujungnya putus dan disambung kasar dengan selotip. Tidak ada dek di ruang ini, jadi kamu tidak bisa memutarnya di sini. Dek ada di ruang utilitas dan di ruang rekam, di atas. Label di punggungnya: M.W. 5, SALINAN.',
    mysteries: ['maya', 'nara'],
    entry: 'Di laci kelima lemari arsip bawah ada salinan kaset M.W. 5, pitanya kusut dan disambung kasar. Belum kudengar. Aku akan memutarnya di dek ruang utilitas atau ruang rekam.',
    unstableReason: 'Satu salinan yang rusak, dan belum kamu putar. Kamu belum tahu apa isinya, atau apakah isinya masih utuh.',
    links: [
      {
        to: 'ev_ruang_rekam',
        type: 'supports',
        note: 'Rak di ruang rekam menyimpan M.W. 1 sampai M.W. 5. Salinan di bawah berlabel M.W. 5 dengan huruf yang sama, jadi seseorang menyalin kaset kelima ke tempat yang bisa ia jaga.',
      },
    ],
  },
];
