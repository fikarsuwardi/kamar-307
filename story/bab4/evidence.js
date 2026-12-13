/*
 * Bukti Bab 4. Delapan bukti, dengan reliabilitas berbeda-beda (semua isi ceritanya usulan, bisa diubah):
 *
 *   ev_kesaksian_dimas      Terkontaminasi (permanen): versi Dimas dari catatan Kakeknya yang sudah hilang, dibentuk
 *                           dendam. Bu Ratna terakhir bersama Maya, tidak ada telepon polisi
 *   ev_kesaksian_ratna      Tidak stabil sampai log dan pita panggilan dibandingkan dengannya (lalu Terverifikasi):
 *                           ia di meja resepsi malam itu dan baru naik setelah terlambat; Pak Arya yang bertanggung jawab
 *   ev_surat_ancaman_dimas  Terverifikasi lewat dua sumber yang tidak saling mengenal: buku tamu dan pelat nama
 *                           menguatkan isinya (Wiryo Kusnadi menginap lalu tidak pernah keluar)
 *   ev_log_panggilan        cetakan catatan sambungan PABX malam 13 ke 14 Maret 2004: panggilan dari Kamar 307 ke meja
 *                           resepsi, lalu dari meja resepsi ke polisi yang diputus jalur lain ("Kantor P_")
 *   ev_rekaman_panggilan    pita perekam jalur PABX: suara perempuan muda menyebut dirinya Ratna, terputus
 *                           (sumber terpisah dari cetakan log; jadi bukti kedua bagi Bu Ratna)
 *   ev_laporan_2004         JEBAKAN: laporan polisi yang menyebut tidak ada panggilan masuk malam itu. Palsu setelah
 *                           dibandingkan dengan log. Siapa yang menaruhnya tidak dijawab (keputusan 8 dan 24 di story-bible)
 *   ev_kunci_cadangan_bima  kunci dengan tag benang merah dan huruf B (jejak Bima, untuk Bab 5): satu benda, Tidak stabil
 *   ev_tulisan_ratna        OPSIONAL: tulisan tangan Bu Ratna di kantornya memakai huruf g berekor panjang seperti
 *                           Maya. Satu sumber saja sehingga tetap Tidak stabil di bab ini; baru bisa Terverifikasi di
 *                           Bab 5 (twist opsional 3, lihat docs/story-bible.md bagian 9)
 *
 * Setiap bukti punya kelompok `source` sendiri. Cetakan log dan pita perekam sengaja dua kelompok: yang satu keluaran
 * modul pencatat PABX, yang lain perekam terpisah yang disambung ke jalur yang sama.
 */
export const bab4Evidence = [
  {
    id: 'ev_kesaksian_dimas',
    title: 'Kesaksian Dimas: Malam Maya Meninggal',
    kind: 'kesaksian',
    source: 'kesaksian_dimas',
    summary: 'Versi Dimas dari catatan Kakeknya: Bu Ratna orang terakhir bersama Maya, dan malam itu tidak ada telepon ke polisi.',
    detail:
      'Menurut Dimas, Kakeknya Wiryo yang waktu itu sering mengantar barang ke hotel mencatat malam itu di buku kecil. Bu Ratna, yang masih resepsionis muda, naik ke Kamar 307 sekitar pukul 02.55 dan turun sekitar pukul 03.20 memakai mantel Maya. Pukul 03.40 Maya ditemukan di dasar tangga servis. Tidak ada yang menelepon siapa pun, dan polisi baru datang pagi harinya. Buku kecil itu sudah hilang bersama Kakeknya, jadi yang kamu dengar adalah ingatan Dimas tentang catatan yang pernah ia baca.',
    mysteries: ['maya'],
    entry: 'Versi Dimas: Bu Ratna naik ke Kamar 307 sekitar pukul 02.55, turun pukul 03.20 memakai mantel Maya, dan tidak ada yang menelepon polisi. Maya ditemukan pukul 03.40 di dasar tangga servis.',
    taint: {
      reason:
        'Dimas tidak ada di sana. Ia mengulang catatan Kakeknya yang sudah hilang, dan ia sudah lama yakin hotel ini bersalah atas lenyapnya Kakeknya, jadi cara ia bercerita sudah dibentuk oleh dendamnya. Kesaksian seperti ini tidak bisa dipegang, walau isinya bisa jadi petunjuk.',
    },
    links: [
      {
        to: 'ev_kesaksian_ratna',
        type: 'contradicts',
        note: 'Dimas bilang Bu Ratna di Kamar 307 dari pukul 02.55 sampai 03.20. Bu Ratna bilang ia di meja resepsi, baru naik setelah mendengar teriakan. Keduanya tidak mungkin sama-sama benar.',
      },
      {
        to: 'ev_log_panggilan',
        type: 'contradicts',
        note: 'Log mencatat sambungan dari meja resepsi ke nomor polisi pukul 03.00, saat menurut Dimas resepsionis muda itu sedang berada di lantai tiga dan tidak ada telepon ke polisi sama sekali.',
      },
    ],
  },
  {
    id: 'ev_kesaksian_ratna',
    title: 'Kesaksian Bu Ratna: Malam Maya Meninggal',
    kind: 'kesaksian',
    source: 'kesaksian_ratna',
    summary: 'Versi Bu Ratna: ia di meja resepsi malam itu, mendengar teriakan dari lantai tiga, naik terlambat. Pak Arya yang harus bertanggung jawab.',
    detail:
      'Bu Ratna, yang waktu itu resepsionis muda, ada di meja resepsi ketika teriakan terdengar dari lantai tiga. Ia naik, tetapi terlambat. Menurutnya Pak Arya yang harus bertanggung jawab atas kematian Maya, dan ia sendiri tidak sanggup menolong. Pak Arya meninggal Desember 2024, dua tahun lalu. Bagian ini adalah tuduhan dan belum ada buktinya. Yang bisa diperiksa hanya di mana ia berada malam itu.',
    mysteries: ['maya'],
    entry: 'Versi Bu Ratna: ia di meja resepsi, mendengar teriakan dari lantai tiga, naik terlambat. Pak Arya yang harus bertanggung jawab. Pak Arya meninggal Desember 2024.',
    unstableReason:
      'Satu saksi, dan ia bagian dari ceritanya sendiri. Belum ada catatan atau rekaman dari luar dirinya yang menguatkan di mana ia berada malam itu.',
    links: [],
  },
  {
    id: 'ev_surat_ancaman_dimas',
    title: 'Surat Dimas kepada Pak Arya, Oktober 2024',
    kind: 'surat',
    source: 'surat_dimas',
    summary: 'Surat tiga paragraf dari Dimas kepada Pak Arya: jelaskan sendiri nasib Wiryo Kusnadi, atau Dimas yang akan menjelaskannya.',
    detail:
      'Diketik, ditandatangani tangan "D. Kusnadi", bertanggal Oktober 2024. Isinya: Wiryo Kusnadi, kakek penulis, menginap di Kamar 307 tahun 2014 dan tidak pernah keluar. Penulis bekerja di hotel ini sejak 2022 untuk mencari tahu. Kalau Pak Arya tidak mau menjelaskan sendiri kepada keluarga dan kepada polisi sebelum akhir tahun, penulis yang akan menjelaskannya, dengan atau tanpa izin. Kalimat terakhir: "Saya tahu di mana kasetnya."',
    mysteries: ['tamu', 'maya'],
    entry: 'Dimas pernah mengirim surat ancaman kepada Pak Arya pada Oktober 2024: jelaskan nasib kakeknya, Wiryo Kusnadi, atau ia yang akan menjelaskannya. Ia mengaku tahu di mana kasetnya.',
    unstableReason:
      'Satu surat, dan isinya hanya klaim penulisnya. Belum ada bukti dari luar bahwa kakeknya benar pernah menginap lalu tidak pernah keluar.',
    links: [
      {
        to: 'ev_buku_tamu',
        type: 'supports',
        note: 'Surat menyebut Wiryo Kusnadi menginap di Kamar 307 tahun 2014 dan tidak pernah keluar. Buku tamu mencatat namanya di tahun yang sama, dengan kolom keluar kosong dan dilingkari merah.',
      },
      {
        to: 'ev_pelat_nama',
        type: 'supports',
        note: 'Nama Wiryo juga digores di pelat kuningan dalam dinding Kamar 307, di antara tujuh nama yang hilang. Dimas menulis surat itu tanpa pernah melihat pelat tersebut, dan klaimnya cocok.',
      },
    ],
  },
  {
    id: 'ev_log_panggilan',
    title: 'Cetakan Catatan Sambungan PABX, 13 sampai 14 Maret 2004',
    kind: 'dokumen',
    source: 'log_pabx',
    summary: 'Cetakan kertas dari papan PABX di ruang utilitas. Pukul 03.00 meja resepsi menelepon polisi, dan sambungannya diputus jalur lain.',
    detail:
      'Kertas bergaris tepi berlubang, tinta cetak yang sudah menguning. Baris-barisnya: 02.58 jalur 2 (Kamar 307) ke jalur 0 (resepsi), 21 detik. 03.00 jalur 1 (resepsi) ke nomor 110, 38 detik, diberi tanda PUTUS. 03.00 jalur 4 ("Kantor P_", huruf terakhirnya tertutup noda) masuk ke jalur 1, 4 detik. Sesudah itu tidak ada catatan apa pun untuk Kamar 307 sampai pagi. Nomor 110 adalah nomor polisi. Siapa yang bicara di jalur-jalur itu tidak tertulis, dan P itu bisa Pemilik, bisa Pengelola.',
    mysteries: ['maya'],
    entry: 'Log PABX malam itu: 02.58 Kamar 307 menelepon resepsi, 03.00 resepsi menelepon polisi (110) selama 38 detik lalu PUTUS, dan jalur "Kantor P_" masuk ke jalur itu empat detik.',
    unstableReason:
      'Satu lembar cetakan, dan siapa pun yang punya kunci ruang utilitas bisa menaruh atau mengubahnya. Perlu pendukung yang tidak berasal dari mesin yang sama.',
    links: [
      {
        to: 'ev_kesaksian_ratna',
        type: 'supports',
        note: 'Bu Ratna bilang ia di meja resepsi malam itu. Log mencatat panggilan keluar dari jalur resepsi pukul 03.00, saat teriakan terdengar di atas.',
      },
    ],
  },
  {
    id: 'ev_rekaman_panggilan',
    title: 'Pita Perekam Jalur 1: Panggilan ke Polisi',
    kind: 'rekaman',
    source: 'pita_pabx',
    summary: 'Kaset kecil di dek perekam yang tersambung ke papan PABX. Suara perempuan muda menyebut dirinya Ratna, lalu sambungan terputus di tengah kalimat.',
    detail:
      'Kaset berlabel "P-1 (jalur 1)" di dek perekam yang ditaruh di samping papan PABX dan tersambung ke jalur resepsi. Isinya satu panggilan, kurang dari setengah menit: seorang perempuan muda yang terengah-engah, "Halo, polisi? Saya Ratna, dari Hotel Aruna. Tolong, di lantai tiga ada yang", lalu satu klik tajam dan nada putus panjang. Ada desis pita setelahnya, tidak ada suara lain. Tidak ada tanda pita ini pernah disunting.',
    mysteries: ['maya'],
    entry: 'Pita jalur 1: perempuan muda menyebut dirinya Ratna dari Hotel Aruna, meminta tolong karena ada yang terjadi di lantai tiga. Kalimatnya terputus oleh satu klik dan nada putus.',
    unstableReason: 'Satu pita, satu dek, dan hanya kamu yang pernah mendengarnya. Belum ada sumber lain yang menguatkan isinya.',
    links: [
      {
        to: 'ev_log_panggilan',
        type: 'supports',
        note: 'Pita mulai di jalur 1 pukul tiga kurang sedikit dan terputus dalam kurang dari setengah menit. Log mencatat panggilan 38 detik dari jalur 1 ke nomor polisi, diberi tanda PUTUS. Dua perekam, satu panggilan yang sama.',
      },
      {
        to: 'ev_kesaksian_ratna',
        type: 'supports',
        note: 'Suara di pita memperkenalkan diri sebagai Ratna dari Hotel Aruna dan terdengar berada di meja resepsi. Bu Ratna sendiri bilang ia di sana malam itu.',
      },
    ],
  },
  {
    id: 'ev_laporan_2004',
    title: 'Ringkasan Laporan Polisi: Kematian Maya Wijayakusuma, 2004',
    kind: 'dokumen',
    source: 'berkas_kantor',
    nature: 'fake',
    summary: 'Map resmi di rak kantor Bu Ratna. Menurut laporan ini tidak ada panggilan masuk dari hotel malam itu, dan Maya meninggal karena terjatuh.',
    detail:
      'Dua halaman berkop kepolisian, diketik, dengan cap basah dan nomor register. Isinya: pada 14 Maret 2004 pukul 03.40 jenazah Maya Wijayakusuma ditemukan di dasar tangga servis Hotel Aruna. Pihak hotel tidak menghubungi kepolisian malam itu, dan penyebab kematian adalah terjatuh. Tidak ada saksi. Tinta cap-nya hitam pekat, jauh lebih segar daripada kertas yang sudah menguning di sekelilingnya, dan nama penyusunnya dikosongkan.',
    mysteries: ['maya'],
    entry: 'Laporan polisi 2004 di kantor Bu Ratna: hotel tidak menghubungi polisi malam itu, dan Maya meninggal karena terjatuh di tangga servis.',
    unstableReason: 'Satu laporan resmi, berkop dan bercap. Belum ada yang menguatkan atau membantahnya.',
    fakeReason:
      'Log PABX dan pita jalur 1 sama-sama mencatat panggilan dari resepsi ke polisi pukul 03.00 malam itu. Laporan yang menyebut hotel tidak menghubungi polisi tidak mungkin ditulis oleh orang yang membaca catatan itu, atau ditulis oleh orang yang berharap tidak ada yang membacanya. Tinta cap-nya terlalu segar untuk dua puluh dua tahun. Siapa yang menaruhnya di rak itu dan untuk apa, belum kamu ketahui.',
    links: [
      {
        to: 'ev_log_panggilan',
        type: 'contradicts',
        note: 'Laporan menyebut hotel tidak menghubungi polisi malam itu. Log PABX mencatat panggilan dari resepsi ke nomor polisi pukul 03.00, selama 38 detik. Keduanya tidak mungkin sama-sama benar.',
      },
      {
        to: 'ev_kesaksian_dimas',
        type: 'supports',
        note: 'Dimas bilang tidak ada telepon ke polisi malam itu. Laporan ini juga menyebut hotel tidak menghubungi polisi.',
      },
    ],
  },
  {
    id: 'ev_kunci_cadangan_bima',
    title: 'Kunci Cadangan dengan Tag Benang Merah',
    kind: 'kunci',
    source: 'kunci_bima',
    summary: 'Kunci kecil dari kotak di dinding ruang utilitas. Tagnya dari benang merah, dan di kertas tagnya ada huruf B yang ditekan keras.',
    detail:
      'Kunci kuningan sepanjang jari, ujungnya aus. Tag kertasnya diikat benang merah, dan satu huruf B ditulis dengan pensil yang ditekan sampai menembus kertas. Kunci ini terselip di balik sekering yang dibuka, tempat yang hanya mungkin dipilih orang yang sengaja menyembunyikannya dan berniat kembali. Kamu tahu, dengan cara yang tidak bisa kamu jelaskan, bahwa ia bukan kunci pintu mana pun di lantai ini.',
    mysteries: ['bima'],
    entry: 'Di balik kotak sekering di ruang utilitas ada kunci cadangan dengan tag benang merah dan huruf B. Bima meninggalkannya untuk dipakai kemudian. Aku belum tahu pintu mana.',
    unstableReason: 'Satu benda, dan huruf B bisa ditulis siapa saja. Kamu mengenali caranya menulis, tetapi mengenali bukan membuktikan.',
    links: [
      {
        to: 'ev_kertas_lukisan',
        type: 'supports',
        note: 'Kertas dari balik lukisan berbunyi "307 > 300". Pintu 300 memang ruang utilitas, dan kunci ini terselip di sana. Tekanan pensil pada huruf B sama dengan tekanan tulisan di kertas itu.',
      },
      {
        to: 'ev_potongan_pita',
        type: 'supports',
        note: 'Huruf B di tag kunci ditulis dengan tekanan dan bentuk yang sama dengan huruf B di selotip penyambung pita. Tangan yang sama menandai keduanya.',
      },
    ],
  },
  {
    id: 'ev_tulisan_ratna',
    title: 'Tulisan Tangan Bu Ratna di Meja Kantornya',
    kind: 'dokumen',
    source: 'tulisan_ratna',
    summary: 'Bloknot di meja kantor Bu Ratna. Huruf g-nya berekor panjang dan melengkung ke kiri, seperti tulisan Maya.',
    detail:
      'Catatan belanja dan daftar piket, ditulis dengan pensil. Huruf g selalu berekor panjang dan melengkung ke kiri. Kamu pernah melihat huruf itu, di buku catatan Maya dan di balik foto, dan baru sadar tulisan Bu Ratna sama bentuknya. Banyak orang punya kebiasaan yang sama, terutama bila belajar menulis dari guru yang sama. Atau dari orang yang sama.',
    mysteries: ['maya'],
    entry: 'Tulisan tangan Bu Ratna di bloknot meja kantornya memakai huruf g berekor panjang, sama seperti tulisan Maya. Bisa kebetulan, bisa tidak.',
    unstableReason:
      'Satu bloknot, dan kemiripan bentuk huruf bukan bukti. Banyak orang menulis seperti itu. Kamu hanya punya satu pembanding, dan ia sendiri tulisan satu orang.',
    links: [
      {
        to: 'ev_catatan_maya',
        type: 'supports',
        note: 'Huruf g berekor panjang dan melengkung ke kiri, miring sama, tekanan sama. Dua tangan ini terlalu mirip untuk kebetulan, dan terlalu sedikit untuk kesimpulan.',
      },
    ],
  },
];
