/*
 * Dialog Bab 6, Tahap A. Semua isi ceritanya usulan, bisa diubah (keputusan 44 sampai 56 di docs/story-bible.md).
 *
 *   bima_lobi6    jalur `bawa_naik`: Bima di sofa lobi. Menjelaskan mengapa ia datang, menyerahkan pesan terakhirnya, mengajak
 *                 turun bersama untuk mengambil salinan kaset (urutan `ambil_salinan_bersama`), dan memuat keputusan
 *                 `keputusan_ingatan` sesudah rekaman terakhir didengar.
 *   bima_palka    jalur `cari_rekaman`: Bima hidup di poros di bawah palka lantai ruang rekam. Isinya sama dengan bima_lobi6,
 *                 tanpa ajakan turun: palka digembok dari atas dan Nara tidak punya kuncinya (ia belum bisa dibebaskan di
 *                 Tahap A, keputusan 46).
 *   dek_putar     memilih kaset yang diputar di dek (meja kerja ruang rekam atau dek perekam ruang utilitas; pemutar ruang arsip macet): M.W. 5 asli (hanya jalur
 *                 `salin`), M.W. 5 salinan rusak, kaset SAPAAN MALAM (hanya di ruang utilitas).
 *   hadi_bab6     Pak Hadi di tangga servis sesudah rekaman terakhir didengar: pengakuan soal gerendel dan kunci linen,
 *                 dan satu kali salah sebut "Nona" untuk Bu Ratna.
 *   ratna_bab6    Bu Ratna di kantornya: mengakui jalur 3 dan pesan palsu itu, dengan alasannya (supaya Nara pulang).
 *                 Alasan terdalam tidak disebut (keputusan 45).
 *
 * Yang sengaja tidak ada: siapa Bu Ratna sebenarnya (dijaga tes), keputusan akhir, "Sekarang kamu tahu.".
 */

const BIMA_BAWA_NAIK = { flag: 'bima_naik' };
const BIMA_PALKA = { flag: 'bima_hilang' };
const SALIN = { flag: 'keputusan_salinan', is: 'salin' };

// Penjelasan Bima mengapa ia datang (keputusan 11: Nara 9 tahun, Bima 4 tahun pada malam itu).
function nodeKenapa(next) {
  return {
    effects: [
      { set: 'bima_cerita' },
      { audio: 'pesan_bima_diselipkan', when: BIMA_PALKA },
      { evidence: 'ev_pesan_terakhir_bima' },
      { note: 'note_bima_menjelaskan' },
      { note: 'note_pesan_terakhir' },
    ],
    lines: [
      { who: 'bima', text: 'Tadi aku bilang aku akan bilang semuanya di luar. Aku salah. Pintu itu mungkin tidak akan pernah terbuka, dan kamu pantas mendengarnya sekarang.', when: BIMA_BAWA_NAIK },
      { who: 'bima', text: 'Aku tahu pesan itu bukan darimu. Nomornya nomor lamamu, tetapi kamu tidak pernah menutup pesan dengan satu huruf N seperti anak kecil yang minta dimaafkan.' },
      { who: 'bima', text: 'Aku tetap datang. Bukan karena pesan itu. Karena pesan itu memberiku alasan untuk memastikan satu hal.' },
      { who: 'bima', text: 'Dua puluh dua tahun kamu tidak pernah mau menyebut hotel ini. Waktu kita kecil, tiap hujan kamu mengigau satu kata, "pintu", lalu bangun dan mencuci tanganmu sampai merah. Bertahun-tahun, Nara. Aku ingat semuanya.' },
      { who: 'bima', text: 'Ibu menyuruh kita tidak pernah menyebut tempat ini lagi. Aku datang untuk tahu apakah kamu masih menyembunyikan sesuatu dari masa kecil kita, Nara, dan apa yang membuatmu begitu.' },
      {
        who: 'narator',
        text: 'Ia mengeluarkan selembar kertas lipatan dari saku jaketnya, halaman buku yang disobek rapi, dan meletakkannya di tanganmu. "Aku menulis ini di sel, kalau aku tidak sempat bilang."',
        when: BIMA_BAWA_NAIK,
      },
      {
        who: 'narator',
        text: 'Sebuah kertas lipatan menyelip lewat celah di bawah palka, terdorong ujung jari yang kurus. Halaman buku yang disobek rapi. "Ambil. Aku menulisnya di sel, kalau aku tidak sempat bilang."',
        when: BIMA_PALKA,
      },
      { who: 'bima', text: '"Jangan percaya yang mengaku menyelamatkanmu." Aku tidak menulis nama. Di bawah sana yang punya telinga bukan hanya dinding.' },
    ],
    next,
  };
}

// Keputusan pemain di Tahap A: menceritakan ingatan yang kembali kepada Bima, atau menyimpannya (keputusan 48).
function nodesIngatan(next) {
  return {
    ingatan: {
      lines: [
        { who: 'bima', text: 'Kamu mendengar sesuatu di rekaman itu. Wajahmu berubah waktu kamu datang ke sini, Nara.' },
        {
          who: 'narator',
          text: 'Kamu bisa menceritakan semuanya kepadanya sekarang: pintu itu, kunci linen ibumu, dan kalimat yang Maya ucapkan. Atau kamu bisa menyimpannya sedikit lagi, sampai kamu sendiri mengerti apa yang kamu dengar.',
        },
      ],
      options: [
        {
          id: 'cerita',
          text: 'Aku yang membuka pintu Kamar 307 malam Maya meninggal, Bim. Aku sembilan tahun.',
          effects: [{ set: 'keputusan_ingatan', to: 'cerita' }, { set: 'bima_tahu_masa_lalu' }, { note: 'note_ingatan_cerita' }],
          goto: 'cerita',
        },
        {
          id: 'simpan',
          text: 'Belum, Bim. Aku belum bisa mengatakannya.',
          effects: [{ set: 'keputusan_ingatan', to: 'simpan' }, { set: 'bima_curiga' }, { note: 'note_ingatan_simpan' }],
          goto: 'simpan',
        },
      ],
    },
    cerita: {
      lines: [
        { who: 'narator', text: 'Kamu menceritakannya dengan suara yang terdengar bukan suaramu: Pak Hadi yang menyuruh bergegas, gerendel yang kamu tarik dari dalam, kunci linen ibumu yang hangat di telapak, dan Maya yang berkata kamu yang membuka pintu itu.' },
        { who: 'bima', text: 'Kamu sembilan tahun. Siapa pun yang menyuruhmu membuka pintu itu tahu persis apa yang ia lakukan.' },
        { who: 'bima', text: 'Aku tidak akan menjauh dari kamu karena ini, Nara. Kita keluar dari sini berdua, lalu kita cari tahu siapa yang pantas menanggungnya. Jangan sendirian lagi.' },
      ],
      next,
    },
    simpan: {
      lines: [
        { who: 'bima', text: 'Baik. Aku tidak akan memaksa.' },
        { who: 'narator', text: 'Nadanya sama dengan nada waktu kalian kecil, waktu ia berhenti bertanya karena sudah tahu kamu tidak akan menjawab. Kamu tidak tahu apakah itu pengertian atau kekecewaan.' },
        { who: 'bima', text: 'Hanya satu hal. Apa pun yang kamu simpan, simpan lebih dulu sampai kita keluar dari sini. Di sini setiap rahasia bisa dipakai orang lain.' },
      ],
      next,
    },
  };
}

export const bimaLobi6 = {
  id: 'bima_lobi6',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'narator', text: 'Bima duduk di sofa lobi dengan jaket Dimas masih di bahunya. Ia lebih tegak daripada tadi. Warna kembali ke wajahnya, sedikit.' },
        { who: 'narator', text: 'Ia menatap tangga servis yang gelap, lalu menatapmu, dan baru kali ini kamu melihat ia tidak sedang menghitung langkah ke pintu.', when: { not: { flag: 'bima_cerita' } } },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'kenapa', text: 'Sekarang kamu bisa bilang kenapa kamu datang ke hotel ini?', goto: 'kenapa', when: { not: { flag: 'bima_cerita' } } },
        {
          id: 'turun',
          text: 'Ayo turun bersama ke arsip bawah. Aku ambil kaset di laci kelima.',
          goto: 'turun',
          when: { all: [{ flag: 'bima_cerita' }, { not: { has: 'ev_kaset_m5_rusak' } }] },
        },
        {
          id: 'rekaman',
          text: 'Aku sudah mendengar rekaman terakhir Maya.',
          goto: 'ingatan',
          when: { all: [{ flag: 'm5_terputar' }, { not: { flag: 'keputusan_ingatan' } }] },
        },
        {
          id: 'modem',
          text: 'Pesan itu dikirim dari modem di balik telepon dinding bertanda 3.',
          goto: 'modem',
          once: true,
          when: { has: 'ev_jalur_tiga' },
        },
        { id: 'selesai', text: 'Istirahatlah.', goto: 'selesai' },
      ],
    },
    kenapa: nodeKenapa('tanya'),
    turun: {
      lines: [
        { who: 'bima', text: 'Kunci ini tidak pernah lepas dari leherku sejak aku di bawah. Aku yang membukanya, kamu yang membawa kasetnya. Kita ke sana bersama, seperti yang kubilang.' },
        { who: 'narator', text: 'Ia berdiri pelan, menolak dipapah, dan menggenggam tali kunci di lehernya seperti orang yang hendak memutuskan sesuatu sekali lagi.' },
      ],
      effects: [{ sequence: 'ambil_salinan_bersama' }],
      end: true,
    },
    modem: {
      lines: [
        { who: 'bima', text: 'Jalur tiga. Aku tidak pernah tahu nomor itu ada, tetapi aku tahu siapa yang memegang semua kunci hotel ini.' },
        { who: 'bima', text: 'Aku tidak akan menyebut namanya. Tetapi ingat tulisanku, Nara. Terutama yang memegang kunci induk.' },
      ],
      next: 'tanya',
    },
    ...nodesIngatan('tanya'),
    selesai: {
      lines: [{ who: 'bima', text: 'Aku di sini.' }],
      end: true,
    },
  },
};

export const bimaPalka = {
  id: 'bima_palka',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'narator', text: 'Suaranya datang dari bawah lantai, teredam logam, serak dan lambat, tetapi suaranya: "Nara? Itu kamu di atas?"' },
        { who: 'narator', text: 'Kamu berlutut dan menempelkan telinga ke celah palka. Di bawahnya ada ruang sempit yang bergema, naik dan turun seperti poros, dan napas seseorang yang bersandar pada tangga besi.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'kenapa', text: 'Bim, kenapa kamu datang ke hotel ini?', goto: 'kenapa', when: { not: { flag: 'bima_cerita' } } },
        { id: 'buka', text: 'Aku akan membukakan palkanya.', goto: 'buka' },
        {
          id: 'rekaman',
          text: 'Aku sudah mendengar rekaman terakhir Maya.',
          goto: 'ingatan',
          when: { all: [{ flag: 'm5_terputar' }, { not: { flag: 'keputusan_ingatan' } }] },
        },
        {
          id: 'modem',
          text: 'Pesan itu dikirim dari modem di balik telepon dinding bertanda 3.',
          goto: 'modem',
          once: true,
          when: { has: 'ev_jalur_tiga' },
        },
        { id: 'selesai', text: 'Aku kembali.', goto: 'selesai' },
      ],
    },
    kenapa: nodeKenapa('tanya'),
    buka: {
      lines: [
        { who: 'narator', text: 'Gembok besar tergantung di kait palka. Bajanya baru, dan lubang kuncinya menghadap ke atas. Kamu tidak punya kuncinya, dan tidak ada yang cukup keras di ruangan ini untuk mematahkannya.' },
        { who: 'bima', text: 'Jangan dobrak. Jangan cari kuncinya sendirian. Yang menutup palka ini tahu kamu di atas, dan ia tidak akan membuatku mati sebelum kamu memutuskan sesuatu.' },
        { who: 'bima', text: 'Aku baik-baik saja. Ada air di sini. Dua minggu di sel, makanan hangat datang dari pintu logam tiap pagi, dan yang membawanya tidak pernah membiarkanku kelaparan. Aku akan menunggu sampai kamu punya jalan yang benar.' },
      ],
      effects: [{ set: 'palka_dicoba' }],
      next: 'tanya',
    },
    modem: {
      lines: [
        { who: 'bima', text: 'Jalur tiga. Aku tidak pernah tahu nomor itu ada, tetapi aku tahu siapa yang memegang semua kunci hotel ini.' },
        { who: 'bima', text: 'Aku tidak akan menyebut namanya, bahkan dari sini. Ingat tulisanku, Nara. Terutama yang memegang kunci induk.' },
      ],
      next: 'tanya',
    },
    ...nodesIngatan('tanya'),
    selesai: {
      lines: [{ who: 'bima', text: 'Hati-hati di atas.' }],
      end: true,
    },
  },
};

export const dekPutar = {
  id: 'dek_putar',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'narator', text: 'Dek kaset tua, lampu merahnya padam, roda-rodanya menunggu. Kamu hanya perlu memilih satu kaset.' },
        {
          who: 'narator',
          text: 'Di rak kecil di samping dek ada satu kaset lain, bertulis tangan: SAPAAN MALAM.',
          when: { all: [{ room: 'ruang_utilitas' }, { not: { has: 'ev_suara_ratna_sekarang' } }] },
        },
      ],
      next: 'pilih',
    },
    pilih: {
      lines: [],
      options: [
        { id: 'asli', text: 'Putar kaset M.W. 5 asli dari tasmu.', when: { all: [SALIN, { not: { flag: 'm5_asli_didengar' } }] }, effects: [{ sequence: 'putar_m5_asli' }], end: true },
        { id: 'asli_lagi', text: 'Putar lagi kaset M.W. 5 asli.', when: { flag: 'm5_asli_didengar' }, effects: [{ sequence: 'ulang_m5_asli' }], end: true },
        { id: 'rusak', text: 'Putar salinan rusak M.W. 5.', when: { all: [{ has: 'ev_kaset_m5_rusak' }, { not: { flag: 'm5_rusak_didengar' } }] }, effects: [{ sequence: 'putar_m5_rusak' }], end: true },
        { id: 'rusak_lagi', text: 'Putar lagi salinan rusak M.W. 5.', when: { flag: 'm5_rusak_didengar' }, effects: [{ sequence: 'ulang_m5_rusak' }], end: true },
        {
          id: 'sapaan',
          text: 'Putar kaset SAPAAN MALAM.',
          when: { all: [{ room: 'ruang_utilitas' }, { not: { has: 'ev_suara_ratna_sekarang' } }] },
          effects: [{ sequence: 'putar_sapaan' }],
          end: true,
        },
        { id: 'nanti', text: 'Nanti saja.', end: true },
      ],
    },
  },
};

export const hadiBab6 = {
  id: 'hadi_bab6',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'narator', text: 'Pak Hadi berhenti menyapu begitu kamu muncul di anak tangga. Kali ini sapunya tidak bergerak lagi, dan ia menaruhnya pelan di dinding seolah itu benda yang akan ia lepas selamanya.' },
        { who: 'hadi', text: 'Ibu sudah mendengarnya.', when: { not: { flag: 'hadi_mengaku' } } },
        { who: 'hadi', text: 'Saya di sini, Bu.', when: { flag: 'hadi_mengaku' } },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        { id: 'rekaman', text: 'Saya sudah mendengar rekaman terakhir Maya, Pak. Bapak ada di sana.', goto: 'mengaku', when: { not: { flag: 'hadi_mengaku' } } },
        {
          id: 'nona',
          text: 'Apakah Bu Ratna tahu soal malam itu?',
          goto: 'nona',
          once: true,
          when: { flag: 'hadi_mengaku' },
        },
        { id: 'selesai', text: 'Tidak apa-apa, Pak.', goto: 'selesai' },
      ],
    },
    mengaku: {
      effects: [{ set: 'hadi_mengaku' }, { evidence: 'ev_pengakuan_hadi' }, { note: 'note_pengakuan_hadi' }],
      lines: [
        { who: 'hadi', text: 'Saya sudah menunggu dua puluh dua tahun supaya ada yang menanyakannya, Bu. Dan saya berharap yang menanyakannya bukan Ibu.' },
        { who: 'hadi', text: 'Malam itu Pak Arya menahan anak saya di ruang staf. Ia bilang, bukakan jalan ke Kamar 307 tanpa bunyi, atau anak saya tidak pulang. Pintu servis lantai tiga dikunci Nona dari dalam. Saya tidak punya cara membukanya.' },
        { who: 'hadi', text: 'Waktu itu Ibu belum tidur. Ibu duduk di tangga paviliun, anak linen yang suka mengikuti saya menyiram tanaman. Saya bilang bapak lupa kunci, tolong naik lewat tangga depan dan bukakan gerendelnya dari dalam. Anak kecil di tangga depan tidak akan ditanya siapa pun. Ibu menurut, karena Ibu percaya sama saya.' },
        { who: 'hadi', text: 'Lalu saya kasih kunci linen ibu Ibu, dan saya bilang ketuk kamar 307, Nona minta handuk. Saya tahu itu bohong waktu saya mengucapkannya.' },
        { who: 'narator', text: 'Ia tidak menangis. Orang yang sudah dua puluh dua tahun menahan sesuatu kehilangan kemampuan itu.' },
        { who: 'hadi', text: 'Nona berbicara kepada Ibu dengan suara pelan sekali. Saya tidak mendengar kata-katanya, Bu. Saya sudah berbalik. Saya tidak sanggup melihat wajah Ibu waktu pintu itu terbuka.' },
        { who: 'hadi', text: 'Sisanya saya tidak lihat. Saya mendengar sesuatu jatuh di tangga. Paginya mereka bilang itu Nona Maya. Saya tidak pernah diizinkan melihat wajahnya.' },
        { who: 'narator', text: 'Kamu menyadari satu hal yang tidak ada di kaset mana pun: orang yang kamu percaya waktu itu berdiri di lorong, menunggumu membuka pintu, dan hari ini ia berdiri di depanmu dan mengatakannya sendiri.' },
        { who: 'nara', text: 'Aku tidak menyalahkan Bapak. Belum.' },
      ],
      next: 'tanya',
    },
    nona: {
      effects: [{ evidence: 'ev_ucapan_hadi' }],
      lines: [
        { who: 'hadi', text: 'Nona tahu semuanya, Bu. Dari dulu. Dialah yang menjaga agar tidak ada yang menyentuh kamar itu.' },
        { who: 'narator', text: 'Ia berhenti. Sapunya seakan bergetar di dinding walau tidak ada yang menyentuhnya.' },
        { who: 'hadi', text: 'Bu Ratna, maksud saya. Maaf, Bu. Mata saya sudah tua, lidah saya juga.' },
        { who: 'narator', text: 'Kata itu, "Nona", sama dengan kata yang ia bisikkan kepada seorang anak di lorong, dua puluh dua tahun lalu, di kaset yang baru kamu dengar. Kamu tidak menyimpulkan apa pun. Orang tua sering salah menyebut nama.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'hadi', text: 'Hati-hati, Bu. Hotel ini sudah sepi sekali.' }],
      end: true,
    },
  },
};

export const ratnaBab6 = {
  id: 'ratna_bab6',
  start: 'awal',
  nodes: {
    awal: {
      lines: [
        { who: 'narator', text: 'Bu Ratna berdiri di jendela kantornya, kardigan abu-abu, kunci-kunci di sabuknya. Ia tidak menoleh sampai kamu menutup pintu.' },
        { who: 'ratna', text: 'Saya menunggu Ibu. Hotel sudah sepi, Bu. Saya tidak akan menghalangi Ibu ke mana pun Ibu mau pergi.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [],
      options: [
        {
          id: 'jalur',
          text: 'Telepon dinding bertanda 3. Modem dengan SIM nomor lama saya, dan stiker J3 PENGELOLA.',
          goto: 'jalur',
          once: true,
          when: { has: 'ev_jalur_tiga' },
        },
        { id: 'sepi', text: 'Ke mana semua orang pergi?', goto: 'sepi', once: true },
        { id: 'selesai', text: 'Tidak apa-apa.', goto: 'selesai' },
      ],
    },
    jalur: {
      effects: [{ set: 'ratna_mengaku_jalur3' }, { note: 'note_ratna_jalur_tiga' }],
      lines: [
        { who: 'narator', text: 'Ia diam lama sekali. Lalu ia membalikkan badan, perlahan, dengan wajah orang yang sudah menyiapkan jawaban sejak lama dan baru sekarang diberi kesempatan mengucapkannya.' },
        { who: 'ratna', text: 'Saya yang memegang jalur itu, Bu. Saya yang menulis pesannya, dengan nomor lama Ibu, kepada adik Ibu.' },
        { who: 'ratna', text: 'Saya menulisnya supaya Ibu pulang. Dua puluh dua tahun hotel ini menunggu Ibu kembali. Tidak ada cara lain yang masih bisa saya pikirkan.' },
        { who: 'ratna', text: 'Saya tidak menyuruh siapa pun menukar teh itu. Saya tidak membawa Adik Ibu turun. Itu bukan saya, Bu. Tetapi saya tahu, dan saya tidak berhenti.' },
        { who: 'narator', text: 'Ia berkata dengan tenang, tanpa meminta maaf. Kamu mengingat tulisan Bima, dan kata yang tidak ia tulis di bawahnya.', kind: 'pikiran' },
      ],
      next: 'tanya',
    },
    sepi: {
      lines: [
        { who: 'ratna', text: 'Dimas pergi mencari cara membuka pintu depan dari luar, Bu. Saya tidak menahannya. Pak Hadi di tangga. Selebihnya sudah lama tidak pernah ada di sini kalau hari menjelang pagi.' },
        { who: 'ratna', text: 'Hotel ini kosong sekarang. Hanya tinggal yang perlu menyelesaikan malam ini.' },
      ],
      next: 'tanya',
    },
    selesai: {
      lines: [{ who: 'ratna', text: 'Saya di sini, Bu.' }],
      end: true,
    },
  },
};

export const bab6Dialogues = {
  bima_lobi6: bimaLobi6,
  bima_palka: bimaPalka,
  dek_putar: dekPutar,
  hadi_bab6: hadiBab6,
  ratna_bab6: ratnaBab6,
};
