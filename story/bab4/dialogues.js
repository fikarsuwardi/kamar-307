/*
 * Dialog Bab 4. Bentuk data: lihat src/core/dialogue.js.
 *
 * dimas_bab4     wawancara Dimas di meja resepsi. Terbuka bila Bab 1 dijalani dengan `sabar` (ia menceritakan versinya
 *                lalu menyerahkan salinan suratnya sendiri); tertutup bila `ancam` (satu hal saja, surat harus dicari
 *                sendiri di lemari arsip Bu Ratna). Keputusan 9 di docs/story-bible.md.
 * ratna_bab4     wawancara Bu Ratna di kantornya. Kebalikannya: terbuka bila `ancam` (ceritanya lengkap, termasuk
 *                panggilan ke polisi, dan ia membuka lemari arsip), tertutup bila `sabar` (versi pendek, tanpa
 *                menyebut panggilan, lemari tidak dibuka). Dua rute selalu sampai ke surat dan log panggilan.
 * hadi_tangga    Pak Hadi di tangga servis. Perkenalan singkat dan netral: keputusan 2 (siapa dia bagi Nara kecil)
 *                tetap terbuka. Satu kunci bertag benang merah di pinggangnya.
 * percaya_dialog keputusan Bab 4 (flag `keputusan_percaya`, 'ratna' atau 'dimas', sekaligus siapa yang diberi tahu
 *                tentang rekaman). Terbuka setelah kedua wawancara selesai dan surat serta log sudah dipegang.
 *
 * Yang sengaja tidak dijawab (keputusan 1, 2, 3, 8, 12, 13 dan usulan 24 sampai 28 di story-bible): siapa
 * pembunuh Maya, siapa yang memutus panggilan (hanya "Kantor P_"), siapa yang menaruh laporan 2004, siapa Bu Ratna
 * sebenarnya, siapa Pak Hadi bagi Nara kecil.
 */

const ratnaTerbuka = { flag: 'keputusan_dimas', is: 'ancam' };
const dimasTerbuka = { not: { flag: 'keputusan_dimas', is: 'ancam' } };

export const dimasBab4 = {
  id: 'dimas_bab4',
  start: 'awal',
  onEnd: [{ set: 'dimas_wawancara' }],
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Dimas tidak mengangkat kepala waktu kamu berhenti di depan mejanya. Matanya merah, dengan garis-garis di bawahnya seperti orang yang menahan sesuatu sepanjang malam. Lift sudah mati, dan untuk pertama kalinya lobi ini tidak punya dengung apa pun di bawah suara-suaranya.',
        },
        { who: 'dimas', text: 'Ibu mau tanya soal Maya.', when: dimasTerbuka },
        { who: 'nara', text: 'Soal malam ia meninggal.', when: dimasTerbuka },
        {
          who: 'dimas',
          text: 'Saya tidak pernah cerita soal itu ke siapa pun. Tapi Ibu satu-satunya orang di sini yang bicara ke saya seperti orang, bukan seperti perabot. Duduklah dulu, Bu.',
          when: dimasTerbuka,
        },
        { who: 'dimas', text: 'Bu.', when: ratnaTerbuka },
        { who: 'narator', text: 'Tangannya tidak lepas dari tepi meja.', when: ratnaTerbuka },
        { who: 'nara', text: 'Saya perlu tahu soal malam Maya meninggal.', when: ratnaTerbuka },
        {
          who: 'dimas',
          text: 'Ibu bilang akan menyeret saya ke kantor polisi kalau saya diam. Saya tidak lupa.',
          when: ratnaTerbuka,
        },
        { who: 'dimas', text: 'Tapi Ibu juga yang membuka dinding itu. Jadi saya beri satu hal. Satu.', when: ratnaTerbuka },
      ],
      next: 'versi',
    },
    versi: {
      effects: [{ evidence: 'ev_kesaksian_dimas' }, { note: 'note_dimas_versi' }],
      lines: [
        {
          who: 'dimas',
          text: 'Nama saya Dimas Kusnadi. Wiryo Kusnadi, yang namanya di pelat dinding itu, kakek saya.',
          when: dimasTerbuka,
        },
        {
          who: 'dimas',
          text: 'Waktu Maya meninggal, Kakek kurir. Ia sering menunggu barang di lobi sampai pagi dan menulis semuanya di buku kecil. Malam itu ia menulis juga.',
          when: dimasTerbuka,
        },
        {
          who: 'dimas',
          text: 'Pukul dua lewat lima puluh lima, Bu Ratna, yang waktu itu resepsionis muda, naik ke lantai tiga. Pukul tiga lewat dua puluh ia turun, memakai mantel Maya. Pukul tiga empat puluh Maya ditemukan di dasar tangga servis.',
          when: dimasTerbuka,
        },
        {
          who: 'dimas',
          text: 'Tidak ada telepon ke polisi. Polisi baru datang pagi. Yang terakhir bersama Maya, Bu Ratna. Itu yang ditulis Kakek.',
          when: dimasTerbuka,
        },
        { who: 'nara', text: 'Di mana buku kecil itu sekarang?', when: dimasTerbuka },
        {
          who: 'dimas',
          text: 'Hilang bersama Kakek. Saya membacanya sekali waktu kecil, sebelum Kakek menginap di 307. Selebihnya saya ingat.',
          when: dimasTerbuka,
        },
        { who: 'narator', text: 'Ia mengatakannya tanpa jeda, seperti kalimat yang sudah ia ulang di kepala bertahun-tahun.', when: dimasTerbuka },
        {
          who: 'dimas',
          text: 'Tanya Bu Ratna siapa yang turun dari lantai tiga pukul tiga lewat dua puluh, memakai mantel Maya. Dia yang terakhir bersama Maya. Tidak ada telepon ke polisi. Itu saja.',
          when: ratnaTerbuka,
        },
        { who: 'nara', text: 'Dari mana Anda tahu?', when: ratnaTerbuka },
        { who: 'dimas', text: 'Dari Kakek. Hanya itu yang akan saya bilang.', when: ratnaTerbuka },
        { who: 'narator', text: 'Ia menutup mulutnya sendiri seperti menutup laci.', when: ratnaTerbuka },
      ],
      next: 'cabang',
    },
    cabang: {
      lines: [],
      options: [
        { id: 'surat_terbuka', text: 'Ada yang lain yang perlu saya tahu?', goto: 'surat', when: dimasTerbuka },
        { id: 'tanya_lain', text: 'Saya punya pertanyaan lain.', goto: 'tanya', when: ratnaTerbuka },
      ],
    },
    surat: {
      effects: [{ evidence: 'ev_surat_ancaman_dimas' }, { note: 'note_surat_dimas' }, { set: 'surat_dari_dimas' }],
      lines: [
        { who: 'dimas', text: 'Ada, Bu. Supaya Ibu tidak mendengarnya dari orang lain.' },
        {
          who: 'dimas',
          text: 'Saya pernah menulis surat ke Pak Arya, Oktober 2024. Salinannya masih ada di laci saya. Ini, Bu. Ibu boleh membacanya.',
        },
        {
          who: 'narator',
          text: 'Kertas yang dilipat tiga, tepinya sudah kusut karena terlalu sering dibuka. Tiga paragraf, diketik, ditandatangani tangan: D. Kusnadi. Kalimat terakhirnya membuat tengkukmu dingin.',
        },
        {
          who: 'dimas',
          text: 'Saya menulisnya supaya dia takut, Bu. Dua bulan sesudahnya dia meninggal. Saya tidak menyentuhnya. Tapi surat itu ada di mejanya waktu dia meninggal, dan Bu Ratna tahu.',
        },
        { who: 'dimas', text: 'Saya tidak minta Ibu percaya. Saya cuma tidak mau jadi orang yang menyembunyikannya.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [{ who: 'dimas', text: 'Apa lagi, Bu?', when: dimasTerbuka }, { who: 'dimas', text: 'Apa lagi?', when: ratnaTerbuka }],
      options: [
        {
          id: 'wiryo',
          text: 'Nama Wiryo Kusnadi ada di pelat dinding itu, dan di buku tamu.',
          goto: 'wiryo',
          once: true,
          when: ratnaTerbuka,
        },
        {
          id: 'salinan',
          text: 'Soal isi ruang di balik dinding itu.',
          goto: 'salinan',
          once: true,
        },
        { id: 'arya', text: 'Bagaimana Pak Arya meninggal?', goto: 'arya', once: true },
        { id: 'selesai', text: 'Itu cukup untuk sekarang.', goto: 'selesai' },
      ],
    },
    wiryo: {
      effects: [{ set: 'lead_lemari_dimas' }],
      lines: [
        { who: 'narator', text: 'Tangannya akhirnya lepas dari tepi meja. Hanya sebentar.' },
        { who: 'dimas', text: 'Kakek saya bukan urusan Ibu.' },
        { who: 'dimas', text: 'Tapi kalau Ibu mau tahu apa yang pernah saya tulis ke Pak Arya, jangan tanya saya.' },
        {
          who: 'dimas',
          text: 'Semua surat untuk Pak Arya disimpan Bu Ratna di lemari di kantornya. Termasuk yang tidak pernah dibalas.',
        },
        { who: 'nara', text: 'Anda menulis surat?' },
        { who: 'dimas', text: 'Tanya dia, Bu. Bukan saya.' },
      ],
      next: 'tanya',
    },
    salinan: {
      lines: [
        {
          who: 'dimas',
          text: 'Saya dengar Ibu menyerahkan semuanya ke Bu Ratna. Ibu percaya padanya sekarang?',
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
        },
        {
          who: 'dimas',
          text: 'Saya dengar Ibu menyimpan dan menyalinnya sendiri. Hati-hati, Bu. Hati-hati dengan siapa Ibu membaginya.',
          when: { flag: 'keputusan_salinan', is: 'salin' },
        },
        {
          who: 'narator',
          text: 'Tiga belas menit yang hilang darimu membuat semua kata "percaya" terdengar seperti pertanyaan yang tidak punya jawaban.',
          when: { flag: 'nara_goyah' },
        },
      ],
      next: 'tanya',
    },
    arya: {
      lines: [
        { who: 'dimas', text: 'Desember 2024. Kata dokter, jantung. Saya tidak datang ke pemakamannya.' },
        { who: 'dimas', text: 'Dua bulan sesudah saya menulis surat itu. Orang akan menyambungkannya. Saya sendiri menyambungkannya, tiap malam.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [
        {
          who: 'dimas',
          text: 'Ibu bisa memeriksa catatan telepon malam itu, kalau memang ada. Pesawat PABX hotel dulu di ruang utilitas, ujung lorong lantai tiga. Gemboknya bersandi, dan saya tidak tahu kodenya. Kalau tidak ada catatannya, Ibu tahu siapa yang berbohong.',
          when: dimasTerbuka,
        },
        { who: 'dimas', text: 'Kalau Ibu mau memutuskan siapa yang Ibu percaya, Bu, putuskan setelah melihat semuanya.', when: ratnaTerbuka },
      ],
      end: true,
    },
  },
};

export const ratnaBab4 = {
  id: 'ratna_bab4',
  start: 'awal',
  onEnd: [{ set: 'ratna_wawancara' }],
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Kantor Bu Ratna kecil dan rapi seperti ruang praktik dokter gigi. Ia berdiri di balik meja, kardigan abu-abunya masih basah di bahu, dan satu bloknot di depannya sudah ia balik tertutup sebelum kamu masuk.',
        },
        {
          who: 'ratna',
          text: 'Bu Nara. Dimas bilang Ibu menekannya malam tadi. Saya tidak keberatan. Orang yang tahu cara menekan biasanya juga tahu kapan berhenti.',
          when: ratnaTerbuka,
        },
        { who: 'ratna', text: 'Tanyakan.', when: ratnaTerbuka },
        {
          who: 'ratna',
          text: 'Bu Nara. Dimas bercerita banyak kepada Ibu setelah Ibu membujuknya dengan sabar. Itulah yang saya khawatirkan dari anak itu.',
          when: dimasTerbuka,
        },
        { who: 'ratna', text: 'Saya tidak sebaik itu. Tanyakan, tetapi jangan berharap saya bicara banyak.', when: dimasTerbuka },
      ],
      next: 'versi',
    },
    versi: {
      effects: [{ evidence: 'ev_kesaksian_ratna' }, { note: 'note_ratna_versi' }],
      lines: [
        {
          who: 'ratna',
          text: 'Malam itu saya resepsionis, dua puluh dua tahun lalu. Saya di meja depan. Pukul tiga kurang sedikit saya dengar teriakan dari lantai tiga, Bu. Teriakan perempuan.',
          when: ratnaTerbuka,
        },
        {
          who: 'ratna',
          text: 'Saya sempat menelepon polisi dari meja. Teleponnya mati di tengah kalimat saya. Saya lari naik. Saya terlambat.',
          when: ratnaTerbuka,
        },
        { who: 'nara', text: 'Terlambat?', when: ratnaTerbuka },
        {
          who: 'ratna',
          text: 'Maya di dasar tangga servis. Pak Arya yang harus bertanggung jawab, Bu. Saya yang tidak sanggup menolong. Dua hal itu benar sekaligus.',
          when: ratnaTerbuka,
        },
        { who: 'narator', text: 'Ia menyebut nama Maya pelan, seperti orang yang sudah lama tidak memakainya.', when: ratnaTerbuka },
        {
          who: 'ratna',
          text: 'Pak Arya meninggal Desember 2024. Saya tidak akan berpura-pura berduka.',
          when: ratnaTerbuka,
        },
        { who: 'nara', text: 'Kalau Anda menelepon polisi malam itu, pasti ada catatannya.', when: ratnaTerbuka },
        {
          who: 'ratna',
          text: 'Di PABX, di ruang utilitas ujung lorong lantai tiga. Gemboknya bersandi. Pak Arya yang memasangnya, dan saya tidak pernah tahu kodenya.',
          when: ratnaTerbuka,
        },
        {
          who: 'ratna',
          text: 'Surat-surat untuk Pak Arya saya simpan di lemari itu. Laci kedua. Ibu boleh membukanya sekarang, supaya Ibu tidak perlu mencari sendiri.',
          when: ratnaTerbuka,
        },
        {
          who: 'ratna',
          text: 'Malam itu saya resepsionis. Saya di meja depan. Saya dengar teriakan dari lantai tiga, saya naik, saya terlambat. Pak Arya yang bertanggung jawab. Itu semua yang akan saya katakan.',
          when: dimasTerbuka,
        },
        { who: 'ratna', text: 'Pak Arya meninggal Desember 2024. Saya tidak berpura-pura berduka.', when: dimasTerbuka },
        { who: 'narator', text: 'Ia menutup bloknot di mejanya sekali lagi, padahal sudah tertutup.', when: dimasTerbuka },
      ],
      next: 'cabang',
    },
    cabang: {
      effects: [
        { set: 'lemari_dibuka', when: ratnaTerbuka },
        { note: 'note_ratna_menelepon', when: ratnaTerbuka },
      ],
      lines: [],
      next: 'tanya',
    },
    tanya: {
      lines: [{ who: 'ratna', text: 'Ada lagi, Bu?' }],
      options: [
        { id: 'dimas_versi', text: 'Dimas bilang Ibu naik ke 307 pukul 02.55 dan turun memakai mantel Maya.', goto: 'dimas_versi', once: true },
        {
          id: 'kaset_serahkan',
          text: 'Soal tas yang saya titipkan.',
          goto: 'kaset_serahkan',
          once: true,
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
        },
        {
          id: 'kaset_salin',
          text: 'Soal salinan yang saya bawa.',
          goto: 'kaset_salin',
          once: true,
          when: { flag: 'keputusan_salinan', is: 'salin' },
        },
        { id: 'goyah', text: 'Anda tahu soal tiga belas menit yang hilang dari saya?', goto: 'goyah', once: true, when: { flag: 'nara_goyah' } },
        { id: 'tangga', text: 'Lift dan tangga utama mati bersamaan.', goto: 'tangga', once: true },
        { id: 'selesai', text: 'Itu cukup untuk sekarang.', goto: 'selesai' },
      ],
    },
    dimas_versi: {
      lines: [
        {
          who: 'ratna',
          text: 'Dimas membaca buku kecil kakeknya seperti membaca ramalan. Mantel? Maya selalu memakai mantelnya sendiri, Bu. Saya tidak pernah menyentuhnya. Pukul tiga saya di meja, dan harus ada catatan yang bisa membuktikannya.',
          when: ratnaTerbuka,
        },
        {
          who: 'ratna',
          text: 'Dimas boleh bilang apa saja. Saya tidak akan membela diri di depan anak yang membenci saya.',
          when: dimasTerbuka,
        },
        { who: 'narator', text: 'Ia tidak membantah, dan tidak juga menyetujui. Kamu menandainya.', when: dimasTerbuka },
      ],
      next: 'tanya',
    },
    kaset_serahkan: {
      lines: [
        { who: 'ratna', text: 'Tas Ibu ada di brankas, tidak tersentuh. Ibu boleh memeriksanya kapan saja, asal saya ada di sana.' },
        { who: 'ratna', text: 'Satu hal, Bu. Jangan beri tahu Dimas apa isinya.' },
      ],
      next: 'tanya',
    },
    kaset_salin: {
      lines: [
        { who: 'ratna', text: 'Salinan itu sekarang masalah Ibu juga, bukan cuma masalah hotel.' },
        { who: 'ratna', text: 'Saya hanya minta satu hal. Jangan diputar di lantai tiga.' },
      ],
      next: 'tanya',
    },
    goyah: {
      lines: [
        { who: 'ratna', text: 'Semua yang tinggal lama di sini kehilangan sesuatu, Bu. Tiga belas menit bukan yang terburuk.' },
        { who: 'narator', text: 'Ia mengatakannya dengan kasihan, dan kamu tidak yakin itu lebih baik daripada curiga.' },
      ],
      next: 'tanya',
    },
    tangga: {
      lines: [
        { who: 'ratna', text: 'Sekering, Bu. Atau tidak. Pak Hadi yang mengurus listrik di tangga servis. Jangan tanya saya, tanya dia.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [
        { who: 'ratna', text: 'Kantor ini terbuka untuk Ibu selama Ibu menutup pintunya pelan-pelan.', when: ratnaTerbuka },
        { who: 'ratna', text: 'Pintunya di belakang Ibu. Tolong tutup pelan-pelan.', when: dimasTerbuka },
      ],
      end: true,
    },
  },
};

export const hadiTangga = {
  id: 'hadi_tangga',
  start: 'awal',
  onEnd: [{ set: 'hadi_bicara' }, { note: 'note_hadi' }],
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Seorang laki-laki tua menyapu anak tangga beton dengan sapu lidi yang sudah pendek. Kunci-kunci berdenting di pinggangnya tiap ia membungkuk.',
        },
        { who: 'narator', text: 'Tangannya berhenti sebentar waktu ia melihatmu. Hanya sebentar, lalu sapu itu bergerak lagi.' },
        { who: 'hadi', text: 'Tangga besar mati, Bu. Memang begitu kalau lift berhenti. Lewat sini saja.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [{ who: 'hadi', text: 'Ibu perlu apa?' }],
      options: [
        { id: 'siapa', text: 'Anda siapa?', goto: 'siapa', once: true },
        { id: 'kunci', text: 'Kunci-kunci itu untuk apa saja?', goto: 'kunci', once: true },
        { id: 'bawah', text: 'Pintu di bawah itu menuju ke mana?', goto: 'bawah', once: true },
        { id: 'lift', text: 'Lift dan tangga utama mati bersamaan. Anda tahu sebabnya?', goto: 'lift', once: true },
        {
          id: 'merah',
          text: 'Kunci bertag benang merah itu. Saya menemukan kunci yang sama modelnya di ruang utilitas.',
          goto: 'merah',
          once: true,
          when: { has: 'ev_kunci_cadangan_bima' },
        },
        { id: 'selesai', text: 'Tidak apa-apa. Terima kasih, Pak.', goto: 'selesai' },
      ],
    },
    siapa: {
      lines: [
        { who: 'hadi', text: 'Hadi, Bu. Tukang kebun. Kalau tidak ada yang mau memegang sapu, saya yang pegang.' },
        { who: 'nara', text: 'Sudah lama di sini?' },
        { who: 'hadi', text: 'Cukup lama untuk lupa hitungannya.' },
      ],
      next: 'tanya',
    },
    kunci: {
      lines: [
        { who: 'hadi', text: 'Kunci-kunci yang tidak dipegang orang lain, Bu. Pintu gudang, pintu kebun, pintu yang jarang dibuka.' },
        { who: 'narator', text: 'Satu di antaranya berekor benang merah yang sudah memudar menjadi merah muda. Ia menyentuhnya tanpa melihat, seperti menyentuh jimat.' },
      ],
      next: 'tanya',
    },
    bawah: {
      effects: [{ set: 'tahu_pintu_bawah' }],
      lines: [
        { who: 'hadi', text: 'Gudang, Bu. Tidak ada yang turun ke sana.' },
        { who: 'narator', text: 'Pintunya besi, dengan rantai dan gembok yang masih mengilap. Terlalu mengilap untuk gudang yang tidak pernah dikunjungi.' },
      ],
      next: 'tanya',
    },
    lift: {
      lines: [
        { who: 'hadi', text: 'Sekering, Bu. Atau tidak.' },
        { who: 'hadi', text: 'Tangga utama itu satu aliran dengan lift. Kalau yang satu mati, yang lain ikut. Ibu tidak perlu cemas, tangga ini punya lampu sendiri.' },
      ],
      next: 'tanya',
    },
    merah: {
      effects: [{ set: 'hadi_ditanya_kunci' }],
      lines: [
        { who: 'narator', text: 'Sapunya berhenti. Kali ini tidak sebentar.' },
        { who: 'hadi', text: 'Itu kunci pintu bawah, Bu. Dulu ada empat. Sekarang dua yang saya tahu. Satu di pinggang saya.' },
        { who: 'nara', text: 'Dan satunya?' },
        { who: 'hadi', text: 'Entah di mana, Bu. Orang yang menyimpannya tidak pernah bilang.' },
        { who: 'narator', text: 'Ia kembali menyapu. Tidak ada debu lagi di anak tangga itu, tetapi sapunya terus bergerak.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'hadi', text: 'Hati-hati di tangga, Bu. Lampunya kadang pelan menyalanya.' }],
      end: true,
    },
  },
};

// Keputusan Bab 4. Dimulai dari meja resepsi bila syaratnya terpenuhi (lihat story/bab1/rooms.js).
export const percayaDialog = {
  id: 'percaya_dialog',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        {
          who: 'narator',
          text: 'Kamu kembali ke lobi dengan semua yang kamu bawa. Di balik meja, Dimas menunggu. Di belakangmu, pintu servis terbuka dan Bu Ratna berdiri di ambangnya, kardigan abu-abunya basah di bahu. Dua orang yang selama ini menghindari satu ruangan, dan kini keduanya menatapmu.',
        },
        { who: 'dimas', text: 'Ibu sudah bicara dengan dia. Ibu sudah melihat suratnya.' },
        { who: 'ratna', text: 'Bu Nara. Saya tidak akan meminta apa-apa. Tetapi Ibu akan memilih, dan lebih baik Ibu memilih sambil melihat kami berdua.' },
        {
          who: 'narator',
          text: 'Kamu tidak lagi yakin ingatanmu lebih bisa dipercaya daripada ucapan siapa pun di ruangan ini, dan itu membuat pilihannya terasa lebih berat.',
          when: { flag: 'nara_goyah' },
        },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        {
          id: 'panggilan',
          text: 'Bu Ratna, panggilan pukul 03.00 ke nomor 110 itu.',
          goto: 'panggilan',
          once: true,
        },
        { id: 'surat', text: 'Dimas, surat itu. Anda mengancam Pak Arya.', goto: 'surat', once: true },
        {
          id: 'rekaman',
          text: 'Soal rekaman di balik dinding. Siapa yang boleh tahu?',
          goto: 'rekaman',
          once: true,
        },
        { id: 'pilih', text: 'Saya sudah memutuskan.', goto: 'pilih' },
      ],
    },
    panggilan: {
      lines: [
        {
          who: 'ratna',
          text: 'Ya. Saya yang bicara. Pitanya pasti mencatat suara saya dua puluh dua tahun lebih muda.',
          when: ratnaTerbuka,
        },
        {
          who: 'ratna',
          text: 'Saya tidak menyebutnya tadi, Bu. Saya tidak tahu apakah Ibu akan menemukannya, dan saya tidak ingin dikira membela diri.',
          when: dimasTerbuka,
        },
        { who: 'ratna', text: 'Jalur empat yang memutusnya. Kantor Pemilik. Setidaknya itu yang saya yakini, karena hanya satu kantor yang bisa memotong jalur resepsi.' },
        { who: 'dimas', text: 'Atau Kantor Pengelola. Kantor Ibu sendiri.' },
        { who: 'ratna', text: 'Dua puluh dua tahun lalu kantor ini belum milik saya, Dimas.' },
        { who: 'narator', text: 'Satu huruf hilang dari log itu, dan dua orang berdebat tentang huruf mana yang seharusnya ada.' },
      ],
      next: 'tanya',
    },
    surat: {
      lines: [
        { who: 'dimas', text: 'Ya. Saya menulisnya. Saya tidak membunuh siapa pun, Bu.' },
        { who: 'dimas', text: 'Saya hanya ingin satu orang di hotel ini bicara jujur kepada saya tentang Kakek.' },
        { who: 'ratna', text: 'Saya membaca surat itu. Saya menyimpannya. Saya tidak melaporkannya ke polisi, dan Dimas tahu itu.' },
        { who: 'ratna', text: 'Anak itu kehilangan kakeknya di sini, Bu.' },
        { who: 'dimas', text: 'Itu alasan Ibu menyimpannya, atau alasan Ibu membiarkan saya tetap bekerja di bawah mata Ibu?' },
        { who: 'ratna', text: 'Dua-duanya.' },
      ],
      next: 'tanya',
    },
    rekaman: {
      lines: [
        {
          who: 'ratna',
          text: 'Isi tas itu sudah di brankas saya. Siapa pun yang tahu isinya dalam bahaya, Bu. Saya tidak mau Dimas ikut dalam bahaya itu.',
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
        },
        {
          who: 'ratna',
          text: 'Salinan Ibu tidak aman di tas Ibu sendiri. Tetapi saya tahu Ibu tidak akan menyerahkannya. Jadi, jangan beri tahu orang yang akan memutarnya sembarangan.',
          when: { flag: 'keputusan_salinan', is: 'salin' },
        },
        {
          who: 'dimas',
          text: 'Kakek saya ada di dinding itu, Bu. Hak saya mendengar apa pun yang mereka rekam dari kamar itu.',
        },
        { who: 'dimas', text: 'Beri tahu saya. Atau beri tahu dia. Tapi jangan bilang tidak ada siapa-siapa yang berhak.' },
      ],
      next: 'tanya',
    },
    pilih: {
      lines: [{ who: 'narator', text: 'Kamu memegang dua versi malam yang sama, dan satu pita yang mengatakan hanya sebagian dari salah satunya.' }],
      options: [
        {
          id: 'ratna',
          text: 'Saya percaya versi Bu Ratna, dan saya akan memberi tahu beliau tentang rekaman itu.',
          effects: [{ set: 'keputusan_percaya', to: 'ratna' }, { sequence: 'percaya_ratna' }],
          end: true,
        },
        {
          id: 'dimas',
          text: 'Saya percaya versi Dimas, dan saya akan memberi tahu dia tentang rekaman itu.',
          effects: [{ set: 'keputusan_percaya', to: 'dimas' }, { sequence: 'percaya_dimas' }],
          end: true,
        },
      ],
    },
  },
};

export const bab4Dialogues = {
  dimas_bab4: dimasBab4,
  ratna_bab4: ratnaBab4,
  hadi_tangga: hadiTangga,
  percaya_dialog: percayaDialog,
};
