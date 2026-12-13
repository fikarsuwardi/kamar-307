/*
 * Bukti Bab 3. Delapan bukti (tujuh bila pemain menyerahkan isi ruang rekam ke Bu Ratna):
 *
 *   ev_pelat_nama          Tidak stabil; tujuh nama di pelat mendukung buku tamu (satu sumber lain saja)
 *   ev_ruang_rekam         Twist 1. Tidak stabil sampai didukung dua sumber independen: catatan Maya dan foto
 *                          (surat izin palsu ikut mendukungnya sebelum terbongkar, itulah jebakannya)
 *   ev_catatan_maya        buku catatan Maya; mendukung ruang rekam dan rekaman pertama, bertentangan dengan surat izin
 *   ev_foto_maya_nara      foto Maya dan anak berkepang dua; mendukung ruang rekam dan catatan Maya
 *   ev_kaset_terhapus      kaset berlabel "Jangan biarkan Nara tahu."; mendukung ev_suara_berubah (Bab 2)
 *   ev_potongan_pita       jejak Bima (potongan pita, panah ke bawah dan B); mendukung ev_ujung_pita (Bab 2)
 *   ev_surat_izin_ruang    JEBAKAN: berita acara 1998 yang menyatakan manajemen yang memasang peralatan. Palsu
 *                          setelah dibandingkan dengan catatan Maya. Siapa yang menaruhnya belum dijawab
 *   ev_kaset_master        hanya bila pemain menyalin sendiri (keputusan_salinan 'salin'). Master M.W. 1:
 *                          Maya menyelesaikan kalimatnya dengan suaranya sendiri. Membersihkan taint
 *                          ev_suara_berubah (Bab 2) lewat `clearedBy`, tanpa menyebut siapa penyuntingnya
 *                          (keputusan 8 di docs/story-bible.md tetap terbuka)
 *
 * Setiap bukti punya kelompok `source` sendiri: tidak ada yang berbagi sumber dengan bukti lain.
 */
export const bab3Evidence = [
  {
    id: 'ev_pelat_nama',
    title: 'Pelat Tujuh Nama di Dinding',
    kind: 'benda',
    source: 'pelat_dinding',
    summary: 'Pelat kuningan di balik kertas dinding Kamar 307: tujuh paku tekan, tujuh nama digores di sampingnya.',
    detail:
      'Pelat sebesar telapak tangan, rata dengan dinding di bawah kertas bunga-bunga. Tujuh paku tekan berkepala bulat, masing-masing di samping satu nama yang digores: Hendra, Sulastri, Surya, Wiryo, Lestari, Bambang, Gunawan. Tidak ada dua goresan yang memakai alat yang sama. Yang paling tua berkarat, yang paling baru masih mengilap. Tidak satu pun nama ini ada di rekaman Maya tahun 2004.',
    mysteries: ['tamu'],
    entry: 'Di balik kertas dinding Kamar 307 ada pelat kuningan dengan tujuh nama yang digores satu per satu, dengan alat dan tangan yang berbeda-beda.',
    unstableReason: 'Satu benda, dan ia hanya mengulang nama-nama yang sudah ada di buku tamu. Siapa yang menggoresnya, dan mengapa, belum kamu ketahui.',
    links: [
      {
        to: 'ev_buku_tamu',
        type: 'supports',
        note: 'Tujuh nama di pelat sama dengan tujuh nama yang dilingkari di buku tamu, dalam urutan tahun yang sama. Hotel menulisnya di buku, seseorang menggoresnya di logam. Dua cara, satu daftar.',
      },
    ],
  },
  {
    id: 'ev_ruang_rekam',
    title: 'Ruang Rekam di Balik Dinding Kamar 307',
    kind: 'benda',
    source: 'ruang_rekam',
    summary: 'Ruangan sempit di balik dinding: mikrofon di lubang dinding, dek kaset, rak, meja kerja. Dibuat untuk mendengarkan, bukan menahan.',
    detail:
      'Tiga langkah lebar, lima langkah dalam, dilapisi busa peredam yang sudah menguning. Satu mikrofon kondensor terpasang di lubang dinding yang menghadap ke kepala ranjang Kamar 307, kabelnya turun ke dek dua kaset di meja dan bercabang satu lagi ke dalam dinding. Rak kaset, papan foto, lemari berkas, satu bola lampu yang masih dibayar listriknya. Tidak ada rantai, tidak ada borgol, tidak ada tempat untuk menahan siapa pun. Semua yang ada di sini dibuat untuk satu hal: mendengarkan Kamar 307 dan menyimpannya.',
    mysteries: ['maya'],
    entry: 'Di balik dinding Kamar 307 ada ruang rekam: mikrofon, dek, rak kaset. Kamar itu tidak dikutuk. Ia disadap, dan ruangan ini dibuat untuk itu.',
    unstableReason: 'Satu tempat yang kamu lihat sendiri. Belum ada dokumen atau saksi lain yang menguatkan siapa yang membangunnya dan untuk apa.',
    links: [
      {
        to: 'ev_catatan_maya',
        type: 'supports',
        note: 'Buku catatan Maya menggambarkan ruangan ini: kabel dari telepon kamar, mikrofon di dinding, dek bekas di meja. Semuanya ada persis di sini.',
      },
      {
        to: 'ev_foto_maya_nara',
        type: 'supports',
        note: 'Di belakang Maya dan anak berkepang dua tampak lubang di dinding dengan kabel menjuntai: lubang yang sama yang kamu lewati tadi, pada Februari 2004.',
      },
      {
        to: 'ev_surat_izin_ruang',
        type: 'supports',
        note: 'Berita acara menyebut peralatan pengawas dipasang di dinding Kamar 307. Ruangan ini memang punya peralatan itu.',
      },
    ],
  },
  {
    id: 'ev_catatan_maya',
    title: 'Buku Catatan Maya',
    kind: 'dokumen',
    source: 'catatan_maya',
    summary: 'Buku tulis bersampul biru di meja ruang rekam. Maya menulis bagaimana dan mengapa ia membangun ruangan ini.',
    detail:
      'Tulisan tangan rapi dengan huruf g berekor panjang. Halaman pertama: "Kamar 307, Januari 2004. Ayah tidak boleh tahu ruangan ini ada." Ia menarik kabel dari telepon kamar ke dalam dinding, memasang mikrofon di balik kertas dinding, dan membeli dek bekas dengan uang sakunya. Tujuannya ia tulis tiga kali di tiga halaman: "Kumpulkan bukti. Jangan jebak siapa pun." Halaman terakhir yang terisi: "M.W. 1, 13 menit. Kalau sesuatu terjadi padaku, kasetnya ada di sini."',
    mysteries: ['maya'],
    entry: 'Buku catatan Maya: ia membangun ruang rekam sendiri pada Januari 2004, tanpa sepengetahuan ayahnya, untuk mengumpulkan bukti, bukan untuk menjebak siapa pun.',
    unstableReason: 'Tulisan satu orang, dua puluh dua tahun lalu. Tulisan tangan bisa ditiru. Perlu pendukung dari sumber lain.',
    links: [
      {
        to: 'ev_rekaman_pertama',
        type: 'supports',
        note: 'Catatan Maya menyebut kaset "M.W. 1, 13 menit". Kaset yang kamu putar di arsip berlabel "M.W. 1, 13 menit, 2004". Label dan catatannya cocok.',
      },
      {
        to: 'ev_surat_izin_ruang',
        type: 'contradicts',
        note: 'Berita acara bilang manajemen memasang peralatan itu pada Maret 1998 atas tanda tangan Pak Arya. Buku catatan Maya bilang ia memasang semuanya sendiri pada Januari 2004, tanpa sepengetahuan ayahnya. Keduanya tidak mungkin sama-sama benar.',
      },
    ],
  },
  {
    id: 'ev_foto_maya_nara',
    title: 'Foto: Maya dan Anak Berkepang Dua',
    kind: 'foto',
    source: 'foto_lama',
    summary: 'Foto memudar dari papan ruang rekam. Maya memegang perekam kaset, di sampingnya anak perempuan berkepang dua. Di baliknya: "Maya dan N., Februari 2004."',
    detail:
      'Foto berwarna, sudut-sudutnya menguning. Seorang perempuan muda berjongkok sambil memegang perekam kaset kecil. Di sampingnya anak perempuan sekitar sembilan tahun berkepang dua, tertawa lebar sambil menutup satu telinganya. Di belakang mereka tampak lubang di dinding dengan kabel menjuntai. Di balik foto, dengan huruf g berekor panjang: "Maya dan N., Februari 2004. Jangan bilang Ayah."',
    mysteries: ['nara'],
    entry: 'Ada foto Maya dan anak berkepang dua di ruang rekam, tertanggal Februari 2004, dan di baliknya "Maya dan N." Anak itu mungkin aku.',
    unstableReason:
      'Satu foto, wajah anaknya agak buram, dan inisial "N." bisa milik siapa saja. Kamu mengenalinya terlalu mudah, dan itu sendiri membuatmu curiga pada dirimu.',
    links: [
      {
        to: 'ev_catatan_maya',
        type: 'supports',
        note: 'Tulisan di balik foto dan tulisan di buku catatan memakai huruf g berekor panjang yang sama, dan keduanya menyebut "Ayah tidak boleh tahu". Satu tangan, atau satu kebiasaan.',
      },
    ],
  },
  {
    id: 'ev_kaset_terhapus',
    title: 'Kaset yang Sengaja Dihapus',
    kind: 'kaset',
    source: 'kaset_terhapus',
    summary: 'Kaset yang tergantung terpisah di rak. Pitanya dihapus bersih. Labelnya: "Jangan biarkan Nara tahu."',
    detail:
      'Label selotip putih dengan huruf kapital tebal: JANGAN BIARKAN NARA TAHU. Pitanya tidak punya desis kaset kosong yang baru, melainkan desis rata seperti pita yang sudah direkam lalu dihapus dari ujung ke ujung. Huruf-hurufnya terlalu kaku untuk dikenali sebagai tulisan siapa pun, seolah ditulis oleh tangan yang sengaja tidak mau dikenali.',
    mysteries: ['nara'],
    entry: 'Satu kaset di ruang rekam sengaja dihapus. Labelnya: "Jangan biarkan Nara tahu." Aku tidak tahu siapa yang menulis atau menghapusnya, dan apa yang tidak boleh kuketahui.',
    unstableReason: 'Kaset kosong tidak membuktikan apa pun tentang isinya. Hanya labelnya yang bicara, dan siapa pun bisa menempelkan label.',
    links: [
      {
        to: 'ev_suara_berubah',
        type: 'supports',
        note: 'Seseorang tidak ingin kamu mendengar sesuatu: kaset ini dihapus dan dilabeli namamu. Seseorang, mungkin yang sama, mengganti sebagian pita arsip dengan suara yang terdengar seperti suaramu. Dua-duanya menyangkut apa yang boleh dan tidak boleh kamu dengar tentang dirimu sendiri.',
      },
    ],
  },
  {
    id: 'ev_potongan_pita',
    title: 'Potongan Pita dan Penyambung',
    kind: 'benda',
    source: 'meja_kerja',
    summary: 'Penyambung pita di meja kerja dengan sepotong pita yang baru dipotong. Di selotipnya: panah yang menunjuk ke bawah dan huruf B.',
    detail:
      'Alat penyambung pita dari logam, pisau silet masih di alurnya. Di dalamnya terjepit sepotong pita sepanjang telapak tangan, ujungnya dipotong lurus. Selotip yang menahannya bergores pensil: sebuah panah yang menunjuk ke bawah, bukan sepanjang pita, dan huruf B ditekan sampai menembus selotip. Kamu mengenali cara menulis B itu. B untuk Bima, atau B untuk bawah.',
    mysteries: ['bima'],
    entry: 'Di meja kerja ruang rekam ada penyambung pita dan potongan pita, dengan panah ke bawah dan huruf B di selotipnya. Bima pernah di sini.',
    unstableReason: 'Satu benda, dan goresan pensil bisa ditiru. Kamu mengenali B itu, tetapi mengenali bukan membuktikan.',
    links: [
      {
        to: 'ev_ujung_pita',
        type: 'supports',
        note: 'Goresan pensil di selotip penyambung sama dengan goresan di balik ujung pita arsip: panah dan B. Yang memotong di sini, memotong di sana.',
      },
    ],
  },
  {
    id: 'ev_surat_izin_ruang',
    title: 'Berita Acara Pemasangan Peralatan Keamanan, 1998',
    kind: 'dokumen',
    source: 'berkas_manajemen',
    nature: 'fake',
    summary: 'Map berkop hotel dari laci lemari berkas. Menurut berita acara ini, manajemen yang memasang peralatan pengawas di dinding Kamar 307 pada 1998.',
    detail:
      'Selembar berkop "Hotel Aruna, Bagian Keamanan", diketik rapi, bercap, dan bertanda tangan Arya Wijayakusuma. Isinya: peralatan pengawas keamanan tamu dipasang oleh manajemen di dinding sebelah barat Kamar 307, Maret 1998, untuk perlindungan tamu dan hotel. Tinta cap dan tanda tangannya hitam pekat, jauh lebih segar daripada kertas-kertas di laci yang sama.',
    mysteries: ['maya'],
    entry: 'Di lemari berkas ruang rekam ada berita acara hotel: manajemen memasang peralatan pengawas di dinding Kamar 307 pada 1998, atas tanda tangan Pak Arya.',
    unstableReason: 'Satu lembar, berkop resmi dan bercap. Belum ada yang menguatkan atau membantahnya.',
    fakeReason:
      'Buku catatan Maya menulis ia membangun ruangan ini sendiri pada Januari 2004, tanpa sepengetahuan ayahnya. Berita acara ini menyatakan sebaliknya, enam tahun lebih awal, dengan tinta yang jauh lebih segar daripada kertas di sekitarnya. Seseorang menaruhnya di laci ini agar ruangan tampak milik hotel, bukan milik Maya. Siapa dia dan mengapa, belum kamu ketahui.',
    links: [
      {
        to: 'ev_catatan_maya',
        type: 'contradicts',
        note: 'Berita acara bilang manajemen memasang peralatan itu pada Maret 1998 atas tanda tangan Pak Arya. Buku catatan Maya bilang ia memasang semuanya sendiri pada Januari 2004, tanpa sepengetahuan ayahnya. Keduanya tidak mungkin sama-sama benar.',
      },
    ],
  },
  {
    id: 'ev_kaset_master',
    title: 'Kaset Master M.W. 1 (Salinanmu)',
    kind: 'rekaman',
    source: 'kaset_master',
    summary: 'Salinan kaset master M.W. 1 yang kamu buat sendiri. Maya menyelesaikan kalimatnya dengan suaranya sendiri.',
    detail:
      'Kaset master M.W. 1 dari rak ruang rekam, diputar di dek Maya dan disalin. Isinya sama dengan kaset di arsip, kata demi kata, sampai kalimat Maya: "Baik, Yah. Aku tidak" lalu, dengan suara Maya sendiri, "akan menyentuhnya lagi." Tidak ada suara lain. Tidak ada sambungan. Di kaset arsip, bagian terakhir itu diganti.',
    mysteries: ['maya'],
    entry: 'Kaset master M.W. 1: Maya menyelesaikan kalimatnya sendiri, "Aku tidak akan menyentuhnya lagi." Kaset di arsip diganti suaranya di bagian itu.',
    unstableReason: 'Satu kaset yang kamu salin dan dengar sendiri. Belum ada sumber lain yang menguatkannya.',
    links: [
      {
        to: 'ev_rekaman_pertama',
        type: 'supports',
        note: 'Master dan kaset arsip sama kata demi kata sampai kalimat Maya. Dua pita, dua tempat, satu percakapan.',
      },
      {
        to: 'ev_suara_berubah',
        type: 'supports',
        note: 'Master menunjukkan bagian itu bukan bagian asli rekaman: Maya menyelesaikan kalimatnya sendiri. Pita arsip memang disunting. Siapa yang melakukannya dan kapan, tidak ada di pita ini.',
      },
    ],
  },
];
