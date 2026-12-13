/*
 * Bukti Bab 2. Enam bukti dengan reliabilitas yang berbeda-beda:
 *
 *   ev_buku_tamu           asli; Terverifikasi setelah dibandingkan dengan berkas polisi dan kertas dari lukisan
 *                          (dua sumber yang tidak saling mengenal)
 *   ev_kertas_lukisan      jejak Bima; Tidak stabil (satu kertas, satu pendukung)
 *   ev_rekaman_pertama     Tidak stabil dengan alasan tertulis: satu pita, tidak ada salinan kedua. Kredibel,
 *                          jadi dialah yang membongkar transkrip palsu
 *   ev_suara_berubah       Terkontaminasi: hanya telinga Nara yang mengenali suaranya. `clearedBy` (dipasang di
 *                          Bab 3): ev_kaset_master, salinan master M.W. 1 yang hanya didapat bila Nara menyalin
 *                          sendiri (keputusan_salinan 'salin'). Siapa yang menyunting pita arsip tetap terbuka
 *                          (keputusan 8 di docs/story-bible.md)
 *   ev_transkrip_rekaman   JEBAKAN: Palsu setelah dibandingkan dengan rekaman. Siapa yang menulisnya dan mengapa
 *                          sengaja dibiarkan terbuka (keputusan 8 di story-bible)
 *   ev_ujung_pita          hanya bila pita dibiarkan sampai habis; jejak Bima (pita dipotong rapi)
 *
 * Sumber (`source`) yang sama berarti satu kelompok: ketiga bukti dari kaset (`kaset_arsip`) memang satu sumber.
 */
export const bab2Evidence = [
  {
    id: 'ev_buku_tamu',
    title: 'Buku Tamu Hotel Aruna',
    kind: 'dokumen',
    source: 'buku_tamu',
    summary: 'Buku tamu dari ruang arsip. Tujuh nama dilingkari tinta merah, kolom keluarnya kosong. Nama kedelapan: Bima.',
    detail:
      'Sampul kulit retak. Kolom: tanggal, nama, umur, pekerjaan, kamar, masuk, keluar. Tujuh baris dilingkari merah dan tidak pernah diparaf keluar: Hendra Pratama (2006), Sulastri (2009), Surya Atmadja (2012), Wiryo Kusnadi (2014), Lestari Anggraini (2017), Bambang Harun (2020), Gunawan Setiadi (2023). Baris kedelapan, tanggal 9 bulan ini: Bima Prameswari, masuk 21.10, kolom keluar kosong dan belum dilingkari. Satu halaman setelahnya dirobek.',
    mysteries: ['tamu'],
    entry: 'Buku tamu mencatat delapan nama di Kamar 307 yang tidak pernah check-out, bukan tujuh. Yang kedelapan adalah Bima.',
    unstableReason:
      'Ini buku milik hotel sendiri, ditulis tangan. Buku seperti ini bisa ditulis ulang, seperti register di meja depan. Perlu dua sumber lain yang tidak saling mengenal.',
    links: [
      {
        to: 'ev_berkas_polisi',
        type: 'supports',
        note: 'Berkas polisi menyebut tujuh tamu check-in di Kamar 307 lalu hilang. Buku tamu mencatat tujuh nama yang tidak pernah diparaf keluar. Polisi dan hotel tidak berbagi catatan.',
      },
      {
        to: 'ev_kertas_lukisan',
        type: 'supports',
        note: 'Tepi sobekan kertas dari balik lukisan pas dengan halaman yang dirobek dari buku ini. Tulisan Bima ada di sisi satunya.',
      },
      {
        to: 'ev_catatan_checkout',
        type: 'contradicts',
        note: 'Register di meja depan bilang Bima keluar pukul 02.40. Buku tamu membiarkan kolom keluarnya kosong. Dua catatan hotel sendiri tidak bisa sama-sama benar.',
      },
    ],
  },
  {
    id: 'ev_kertas_lukisan',
    title: 'Kertas Sobek dari Balik Lukisan',
    kind: 'dokumen',
    source: 'tulisan_bima',
    summary: 'Secarik kertas bergerigi dari balik lukisan di lorong. Tulisan tangan Bima: "Jangan jawab ketukannya." Di baliknya: 307 > 300.',
    detail:
      'Kertas bergaris, tepinya bergerigi seperti dirobek tergesa-gesa. Tulisan tangan yang miring ke kiri, ditekan sampai menembus kertas: "Jangan jawab ketukannya." Di sisi sebaliknya, tulisan yang sama, lebih kecil: "307 > 300". Tidak ada kamar bernomor 300 di lantai tiga. Satu-satunya pintu tanpa nomor di lorong itu adalah pintu ruang utilitas.',
    mysteries: ['bima'],
    entry: 'Bima meninggalkan pesan di balik lukisan lorong lantai tiga: "Jangan jawab ketukannya." Ia mendengar ketukan itu juga, dan menulis "307 > 300".',
    unstableReason: 'Tulisannya mirip tulisan Bima, tetapi baru satu kertas dan tidak ada tanggal. Mungkin ditulis sebelum ia hilang, mungkin sesudahnya.',
  },
  {
    id: 'ev_rekaman_pertama',
    title: 'Rekaman Pertama: "M.W. 1"',
    kind: 'rekaman',
    source: 'kaset_arsip',
    summary: 'Kaset dari pemutar di ruang arsip. Maya berbisik, lalu berbicara dengan ayahnya.',
    detail:
      'Kaset berlabel tulisan tangan: "M.W. 1, 13 menit, 2004". Maya berbisik: "Jangan percaya resepsionis." Lalu Maya dan Pak Arya bercakap di Kamar 307: Maya bertanya mengapa buku besar ayahnya dikunci, dan Pak Arya menjawab bahwa ada hal yang tidak perlu ia baca. Setelah jeda hening, Maya mulai menjawab, tetapi suaranya berganti di tengah kalimat.',
    mysteries: ['maya'],
    entry: 'Rekaman pertama: Maya berbisik "Jangan percaya resepsionis", lalu berbicara pelan dengan ayahnya tentang buku besar yang dikunci.',
    unstableReason:
      'Hanya satu rekaman, satu pita, dan tidak ada salinan kedua untuk dibandingkan. Siapa pun bisa menyuntingnya. Rekaman ini tetap Tidak stabil sampai ada sumber lain yang mendukungnya.',
    links: [
      {
        to: 'ev_transkrip_rekaman',
        type: 'contradicts',
        note: 'Transkrip menulis Maya menutup kalimatnya dengan "Aku tidak akan bertanya lagi", tanpa suara lain. Di pita yang kamu dengar sendiri, kalimat itu berhenti di "Aku tidak" lalu diselesaikan oleh suara yang terdengar seperti suaramu.',
      },
    ],
  },
  {
    id: 'ev_suara_berubah',
    title: 'Suara yang Berganti di Tengah Kalimat',
    kind: 'rekaman',
    source: 'kaset_arsip',
    summary: 'Maya mulai menjawab ayahnya, lalu suara yang menyelesaikan kalimat itu terdengar seperti suaramu.',
    detail:
      '"Baik, Yah. Aku tidak" dalam suara Maya, lalu "pernah ada di sini" dalam suara yang terdengar persis seperti suaramu sendiri. Tidak ada bunyi sambungan yang jelas di antara keduanya.',
    mysteries: ['nara'],
    entry: 'Di rekaman Maya, kalimat yang dimulai Maya diselesaikan suara yang terdengar seperti suaraku: "Aku tidak pernah ada di sini."',
    taint: {
      reason:
        'Hanya kamu yang mengenali suara itu sebagai suaramu sendiri, dan kamu mendengarnya dengan rasa takut yang sudah penuh. Bisa jadi pita ini disunting, bisa jadi telingamu yang keliru. Sampai ada pembanding dari luar dirimu, bukti ini tidak bisa dipegang.',
      clearedBy: ['ev_kaset_master'],
    },
  },
  {
    id: 'ev_transkrip_rekaman',
    title: 'Transkrip Rekaman "M.W. 1"',
    kind: 'dokumen',
    source: 'transkrip_arsip',
    nature: 'fake',
    summary: 'Satu halaman ketikan rapi dari laci bawah rak arsip. Menurutnya, tidak ada suara lain di rekaman itu.',
    detail:
      'Map kuning berlabel "Transkrip 1". Satu halaman ketikan: percakapan Maya dan ayahnya dari kata pertama sampai terakhir. Kalimat terakhir Maya dalam transkrip: "Baik, Yah. Aku tidak akan bertanya lagi." Catatan di bawahnya: "Dua suara saja, satu perempuan, satu laki-laki. Tidak ada gangguan."',
    mysteries: ['maya'],
    entry: 'Di rak arsip ada transkrip tertulis rekaman Maya. Menurutnya tidak ada suara lain dan tidak ada gangguan.',
    unstableReason: 'Satu halaman ketikan tanpa nama pembuat dan tanpa tanggal.',
    fakeReason:
      'Transkrip ini menutup kalimat Maya dengan "tidak akan bertanya lagi". Di pita yang kamu dengar sendiri, kalimat itu diselesaikan suara lain. Seseorang menulis transkrip ini supaya bagian itu tidak pernah tercatat. Siapa dia dan mengapa, belum kamu ketahui.',
    links: [
      {
        to: 'ev_rekaman_pertama',
        type: 'contradicts',
        note: 'Transkrip menulis Maya menutup kalimatnya dengan "Aku tidak akan bertanya lagi", tanpa suara lain. Di pita yang kamu dengar sendiri, kalimat itu berhenti di "Aku tidak" lalu diselesaikan oleh suara yang terdengar seperti suaramu.',
      },
    ],
  },
  {
    id: 'ev_ujung_pita',
    title: 'Ujung Pita yang Terpotong',
    kind: 'kaset',
    source: 'kaset_arsip',
    summary: 'Pita kaset "M.W. 1" berakhir pada potongan rapi, dengan goresan pensil di baliknya.',
    detail:
      'Pita itu tidak habis dan tidak kusut. Ia dipotong lurus dengan benda tajam, seolah isi sesudahnya sengaja dibuang. Di balik potongannya ada goresan pensil kecil: sebuah panah dan satu huruf, B. Kamu mengenali cara menulis B itu.',
    mysteries: ['bima'],
    entry: 'Pita rekaman pertama terpotong rapi di ujungnya. Ada goresan pensil di baliknya: sebuah panah dan huruf B.',
    unstableReason: 'Satu benda. Goresan itu bisa saja bukan tulisan Bima.',
  },
];
