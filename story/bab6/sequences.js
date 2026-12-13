/*
 * Urutan berwaktu Bab 6, Tahap A. Bentuk: lihat story/bab1/sequences.js (tiap langkah { at: ms, do: [efek] }).
 * Waktu langkah yang tersambung ke audio dikunci oleh tes (test/bab6.flow.test.js).
 *
 * Kaset M.W. 5 diputar lewat dialog `dek_putar` (story/bab6/dialogues.js) di dua dek yang masih berfungsi: meja kerja
 * ruang rekam dan dek perekam ruang utilitas (pemutar ruang arsip macet). Urutannya sama di kedua dek.
 *
 * putar_m5_asli (hanya jalur `salin`; Nara membawa kaset asli di tasnya)
 *
 *      0 ms   hening 2,8 detik (`hening_sebelum_rekaman_terakhir`): semua suara berhenti sebelum pita bergerak
 *   3000 ms   bagian pembuka (`rekaman_terakhir_pembuka`, 11,4 detik): Pak Hadi berbisik, kunci diputar, pintu terbuka,
 *             Maya berkata "Kamu yang membuka pintu itu."
 *  15400 ms   kaset asli bersambung (`rekaman_terakhir_asli_lanjut`, 7,2 detik): "Bukan salahmu. Pulanglah ke ibumu."
 *  24000 ms   catatan, bukti, dan keputusan cerita yang bergantung pada yang sudah didengar
 *  27000 ms   jam dinding lobi berdetak lagi, hanya satu kali (`jam_berdetak_lagi`)
 *
 * putar_m5_rusak (jalur `cari_rekaman`, `serahkan`, dan `salin` bila ingin membandingkan)
 *
 *      0 ms   hening 2,8 detik
 *   3000 ms   bagian pembuka yang sama
 *  14700 ms   pita terpotong tepat sesudah kata "itu" (`rekaman_terakhir_rusak_potong`)
 *  15500 ms   suara anak kecil: "Kamu yang membuka pintu." (`nara_temukan_rekaman_kecil`, tanpa kata "itu")
 *  18700 ms   pita habis (`rekaman_terakhir_rusak_habis`)
 *  21300 ms   catatan, bukti, dan jam dinding berdetak lagi
 *
 * ulang_m5_asli dan ulang_m5_rusak: putar ulang tanpa mengubah apa pun selain mendengar.
 *
 * Simpanan di tengah urutan hanya menyimpan keadaan saat itu, bukan langkah yang belum jalan. Semua efeknya idempoten
 * (flag, bukti, catatan, pindah ruangan), jadi memutar ulang dengan aman. Jika dilewati, efek non-audio tetap jalan
 * dan suara dihentikan.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

const SALIN = { flag: 'keputusan_salinan', is: 'salin' };
const BELUM_JAM = { not: { flag: 'jam_berdetak' } };

// ---------------------------------------------------------------------------------------------
// Rekaman terakhir: bagian bersama
// ---------------------------------------------------------------------------------------------
function bukaPutar(narasi) {
  return {
    at: 0,
    do: [{ audio: 'hening_sebelum_rekaman_terakhir' }, n(narasi)],
  };
}

function pembuka(at) {
  return [
    {
      at,
      do: [
        { audio: 'rekaman_terakhir_pembuka' },
        n('Desis pita, lalu satu bisikan di lorong yang sempit. Kamu mengenali suara itu sebelum kamu mengenali katanya: Pak Hadi. "Cepat, Nak. Nona sudah menunggu."', 'suara'),
      ],
    },
    {
      at: at + 4600,
      do: [n('Kunci Kamar 307 diputar dari luar, pelan, oleh tangan yang tidak cukup kuat untuk memutarnya sekali jalan. Kamu merasakan telapak tanganmu sendiri mengingat gerakan itu.', 'suara')],
    },
    {
      at: at + 11500,
      do: [n('Pintu itu terbuka, dan Maya baru saja berkata: "Kamu yang membuka pintu itu." Di depannya berdiri seorang anak. Kamu tahu siapa anak itu sebelum rekaman memberitahumu.', 'suara')],
    },
  ];
}

// Akhir bersama: jam lobi berdetak lagi, hanya sekali, dan catatan hotel yang kosong.
function jamBerdetak(at) {
  return {
    at,
    do: [
      { audio: 'jam_berdetak_lagi', when: BELUM_JAM },
      { set: 'jam_berdetak' },
      { note: 'note_jam_berdetak' },
      n('Dari jauh, dari lobi, kamu mendengar jam dinding yang berhenti di 03.13 sejak malam pertama. Tik. Tik. Berdetak lagi, satu demi satu, seolah hotel ini menunggu sampai seseorang mendengar semuanya.', 'suara'),
    ],
  };
}

// ---------------------------------------------------------------------------------------------
export const bab6Sequences = {
  bab6_pembuka: {
    id: 'bab6_pembuka',
    steps: [
      {
        at: 0,
        do: [
          { set: 'bab6_dimulai' },
          { note: 'note_hotel_kosong' },
          { note: 'note_dimas_pergi' },
          n('Pukul 07.05. Hujan akhirnya berhenti, dan lobi Hotel Aruna lebih sunyi daripada saat hujan. Dimas tidak ada di mejanya. Kursinya miring, cangkir tehnya dingin, dan satu lembar kertas terselip di bawah cangkir itu.'),
        ],
      },
      {
        at: 3600,
        do: [
          n('"Maaf soal kakek saya. Saya pergi mencari cara membuka pintu depan dari luar. Jangan percaya yang bilang pintu ini bisa dibuka dari dalam." Tidak ada tanda tangan. Tulisan tangan orang yang menulis sambil berdiri.'),
          { ...n('Bima menegakkan punggungnya di sofa saat kamu mendekat. Lampu lobi masih padam. Hanya cahaya kelabu dari kaca yang jatuh di lantai.'), when: { flag: 'bima_naik' } },
          { ...n('Tidak ada yang menunggu di lobi. Bima masih di bawah, di balik dinding yang kamu tinggalkan, dan kamu tidak tahu lagi di mana tepatnya. Hotel ini tidak berbisik padamu kali ini. Ia hanya menunggu.', 'pikiran'), when: { flag: 'bima_hilang' } },
        ],
      },
      {
        at: 7400,
        do: [n('Hotel ini kosong, dan kamu tahu kosong tidak sama dengan tidak ada siapa-siapa. Satu rekaman terakhir masih harus kamu dengar sampai habis.', 'pikiran')],
      },
    ],
  },

  // Jalur `bawa_naik`: turun bersama Bima ke arsip bawah untuk mengambil salinan kaset dari laci kelima.
  ambil_salinan_bersama: {
    id: 'ambil_salinan_bersama',
    steps: [
      {
        at: 0,
        do: [
          { set: 'punya_kunci_laci' },
          n('Bima menolak dipapah. Ia menuruni tangga besi sendirian, satu tangan di pagar dan satu di tali kunci di lehernya, dan kamu berjalan di belakangnya seperti saat ia kecil belajar menuruni tangga rumah.'),
        ],
      },
      {
        at: 3600,
        do: [
          { time: '07.20' },
          { goto: 'arsip_bawah' },
          n('Ruang arsip bawah. Lampunya masih menyala dan buku besar masih di mejanya. Bima berhenti di depan lemari kaset dan menaruh kuncinya di telapak tanganmu: "Kamu yang tahu apa yang dicari."'),
        ],
      },
    ],
  },

  // Sesudah salinan diambil di jalur `bawa_naik`: naik lagi bersama.
  kembali_naik_bersama: {
    id: 'kembali_naik_bersama',
    steps: [
      {
        at: 0,
        do: [n('Bima menunggu di ambang pintu arsip, tidak bertanya apa isi kotak itu. Ia hanya mengangguk, dan kalian menaiki tangga besi dengan kecepatannya.')],
      },
      {
        at: 3600,
        do: [
          { time: '07.38' },
          { goto: 'lobi' },
          n('Bima kembali ke sofa lobi, sementara kamu memegang kaset yang labelnya ditulis dengan huruf tangan Maya.'),
        ],
      },
    ],
  },

  putar_m5_asli: {
    id: 'putar_m5_asli',
    steps: [
      bukaPutar('Kamu memasukkan kaset M.W. 5 asli yang kamu bawa dari rak Maya dan menekan PLAY. Semua suara hilang sebelum rodanya berputar: dengung dinding, tetes air dari pipa, bahkan napasmu sendiri.'),
      ...pembuka(3000),
      {
        at: 15400,
        do: [
          { audio: 'rekaman_terakhir_asli_lanjut' },
          n('Kaset ini tidak berhenti di kata itu. Maya menarik napas, dan suaranya turun menjadi sesuatu yang belum pernah kamu dengar darinya.'),
        ],
      },
      {
        at: 24000,
        do: [
          { set: 'm5_terputar' },
          { set: 'm5_asli_didengar' },
          { set: 'twist3_pembebasan' },
          { set: 'm5_banding', when: { flag: 'm5_rusak_didengar' } },
          { evidence: 'ev_rekaman_terakhir_asli' },
          { note: 'note_kaset_diputar' },
          { note: 'note_twist_pembebasan' },
          { note: 'note_dua_kaset', when: { flag: 'm5_rusak_didengar' } },
          n('Pita berhenti di tengah napas Maya. Kamu duduk lama tanpa mematikan dek. Kamu yang membuka pintu itu, dan itu benar. Tetapi "bukan salahmu" juga benar, dan kamu tidak tahu apa yang harus kamu lakukan dengan dua-duanya sekaligus.'),
          { ...n('Dua kaset berlabel sama. Satu berhenti di "itu". Satu bersambung. Seseorang memotong kalimat Maya supaya terdengar seperti tuduhan.', 'pikiran'), when: { flag: 'm5_rusak_didengar' } },
        ],
      },
      jamBerdetak(27000),
    ],
  },

  ulang_m5_asli: {
    id: 'ulang_m5_asli',
    steps: [
      bukaPutar('Kamu memutar kaset M.W. 5 asli sekali lagi. Kamu sudah hafal tiap jeda, dan tetap berharap ia berakhir berbeda.'),
      ...pembuka(3000).slice(0, 1),
      { at: 15400, do: [{ audio: 'rekaman_terakhir_asli_lanjut' }] },
      { at: 24000, do: [n('Pita berhenti di tengah napas Maya. Tidak ada yang berubah, dan kamu tidak yakin itu kabar buruk.')] },
    ],
  },

  putar_m5_rusak: {
    id: 'putar_m5_rusak',
    steps: [
      bukaPutar('Kamu memasukkan salinan rusak itu. Pitanya kusut dan selotipnya menempel di gigi dek, tetapi rodanya berputar. Semua suara hilang sebelum desis pertama.'),
      ...pembuka(3000),
      { at: 14700, do: [{ audio: 'rekaman_terakhir_rusak_potong' }] },
      {
        at: 15500,
        do: [
          { audio: 'nara_temukan_rekaman_kecil' },
          n('Satu klik tajam, tepat sesudah kata "itu". Lalu satu suara anak kecil yang jernih, jauh lebih jernih daripada seluruh pita: "Kamu yang membuka pintu." Tidak ada napas. Tidak ada Maya lagi.', 'suara'),
        ],
      },
      { at: 18700, do: [{ audio: 'rekaman_terakhir_rusak_habis' }] },
      {
        at: 21300,
        do: [
          { set: 'm5_terputar' },
          { set: 'm5_rusak_didengar' },
          { set: 'twist3_tuduhan' },
          { set: 'm5_banding', when: { flag: 'm5_asli_didengar' } },
          { evidence: 'ev_rekaman_terakhir_rusak' },
          { note: 'note_kaset_diputar' },
          { note: 'note_twist_tuduhan', when: { not: { flag: 'm5_asli_didengar' } } },
          { note: 'note_dua_kaset', when: { flag: 'm5_asli_didengar' } },
          n('Suara itu terdengar seperti suaramu waktu kecil. Kamu tidak pernah mengatakan kalimat itu, dan tetap saja ia terdengar seperti pengakuan.'),
          { ...n('Hanya salinan ini yang bisa kamu putar. Aslinya ada di tas kain Bu Ratna, di brankasnya, sejak kamu menyerahkannya. Kamu tidak punya pembanding, dan kalimat Maya berhenti tepat di tempat yang paling menyakitkan.', 'pikiran'), when: { not: SALIN } },
          { ...n('Kamu punya yang asli di tasmu. Sekarang kamu tahu kamu harus mendengarkannya juga, dan membandingkan keduanya dengan telinga yang tidak lagi gemetar.', 'pikiran'), when: { all: [SALIN, { not: { flag: 'm5_asli_didengar' } }] } },
          { ...n('Dua kaset berlabel sama. Satu berhenti di "itu". Satu bersambung. Yang berhenti itu telah dipotong, dan kamu mendengar di mana.', 'pikiran'), when: { flag: 'm5_asli_didengar' } },
        ],
      },
      jamBerdetak(24000),
    ],
  },

  ulang_m5_rusak: {
    id: 'ulang_m5_rusak',
    steps: [
      bukaPutar('Kamu memutar salinan rusak itu sekali lagi. Kali ini kamu mendengarkan sambungan di antara dua kalimat, bukan isinya.'),
      ...pembuka(3000).slice(0, 1),
      { at: 14700, do: [{ audio: 'rekaman_terakhir_rusak_potong' }] },
      { at: 15500, do: [{ audio: 'nara_temukan_rekaman_kecil' }] },
      { at: 18700, do: [{ audio: 'rekaman_terakhir_rusak_habis' }] },
      { at: 21300, do: [n('Klik di antara dua suara itu masih ada. Kamu tidak salah dengar.')] },
    ],
  },

  putar_sapaan: {
    id: 'putar_sapaan',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'sapaan_malam_diputar' },
          n('Kamu memasukkan kaset bertulis SAPAAN MALAM ke dek perekam. Desis saluran telepon, lalu suara seorang perempuan yang sangat kamu kenal.'),
        ],
      },
      {
        at: 7600,
        do: [
          { evidence: 'ev_suara_ratna_sekarang' },
          n('"Selamat malam. Hotel Aruna. Resepsi dibuka kembali pukul enam pagi." Suara Bu Ratna, tepat seperti tiap kali kamu lewat di depan mejanya. Kamu memutarnya sekali lagi, hanya untuk mendengar nada yang turun di ujung kalimat dan jeda sebelum kata terakhir.'),
          n('Kamu pernah mendengar jeda itu di tempat lain, dari pita yang jauh lebih tua. Dua suara bisa saja mirip. Kamu mencatatnya tanpa menyimpulkan apa pun.', 'pikiran'),
        ],
      },
    ],
  },
};
