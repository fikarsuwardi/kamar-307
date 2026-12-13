/*
 * Tujuan Bab 6, Tahap A, berurutan. Tujuan saat ini = yang pertama belum selesai.
 * Bab 6 dimulai lewat Game.beginNextChapter() dari akhir Bab 5 (efek `enter` di story/chapters.js).
 *
 * Teks tujuan sama untuk semua jalur (keputusan_bima x keputusan_salinan), jadi ia menunjuk tempat dan bukan
 * jalur: Bima ada di sofa lobi bila kamu membawanya naik, dan di bawah palka lantai ruang rekam bila kamu meninggalkannya.
 *
 * Sembilan tujuan pertama adalah Tahap A. Tujuan kesepuluh (`o_temui_ratna`) membuka Tahap B: keputusan akhir di lobi
 * (story/bab6/keputusan.js). `tuduhan_dibuat` dipasang oleh Game.accuse begitu tuduhan pertama berhasil dicatat.
 */

// Salinan kaset yang bisa diputar: salinan rusak dari laci kelima (jalur mana pun), atau kaset asli di tas (jalur `salin`).
export const BISA_PUTAR_M5 = { any: [{ has: 'ev_kaset_m5_rusak' }, { flag: 'keputusan_salinan', is: 'salin' }] };

export const bab6Objectives = [
  {
    id: 'o_bima',
    text: 'Pagi di hotel yang mulai kosong. Cari Bima dan dengarkan mengapa ia datang. Kalau kamu membawanya naik, ia di sofa lobi. Kalau tidak, dengarkan ketukan dari bawah lantai di ruang rekam, di balik dinding Kamar 307.',
    done: { flag: 'bima_cerita' },
  },
  {
    id: 'o_salinan',
    text: 'Dapatkan satu kaset M.W. 5 yang bisa diputar. Salinan rusak ada di laci kelima lemari kaset di ruang arsip bawah. Kaset asli ada di tasmu bila kamu menyalinnya di Bab 3.',
    done: BISA_PUTAR_M5,
  },
  {
    id: 'o_putar',
    text: 'Putar rekaman terakhir Maya di salah satu dek yang masih berfungsi: meja kerja di ruang rekam atau dek perekam di ruang utilitas. Pemutar di ruang arsip sudah macet.',
    done: { flag: 'm5_terputar' },
  },
  {
    id: 'o_putuskan',
    text: 'Bicaralah dengan Bima tentang apa yang baru kamu dengar. Putuskan sekarang: ceritakan semuanya, atau simpan sendiri.',
    done: { flag: 'keputusan_ingatan' },
  },
  {
    id: 'o_hadi',
    text: 'Pak Hadi masih di tangga servis. Rekaman itu menyebut suaranya. Temui dia.',
    done: { has: 'ev_pengakuan_hadi' },
  },
  {
    id: 'o_gerendel',
    text: 'Pak Hadi bilang pintu servis lantai 3 hanya bisa dibuka dari sisi lorong. Naik ke lantai 3 lewat tangga servis, lalu periksa pintu besi di belakangmu.',
    done: { has: 'ev_gerendel_servis' },
  },
  {
    id: 'o_jalur_tiga',
    text: 'Pesan yang membawa Bima ke hotel dikirim dari suatu tempat. Papan PABX tidak punya jalur berlabel 3, tetapi ada telepon dinding bertanda 3 di ruang arsip bawah. Periksa baliknya.',
    done: { has: 'ev_jalur_tiga' },
  },
  {
    id: 'o_linimasa',
    text: 'Buka Catatan Kasus (tombol C), tab Linimasa. Susun semua peristiwa dari yang paling lama sampai yang paling baru, sampai malam 14 Maret 2004 dan Bima dibawa turun.',
    done: { timeline: { complete: true, ordered: true, min: 16 } },
  },
  {
    id: 'o_tuduh',
    text: 'Buka Catatan Kasus (tombol C), tab Pembunuh Maya, lalu tuduh seseorang dengan bukti yang kamu pegang. Kamu boleh mengubah tuduhanmu sampai kamu mengambil keputusan terakhir di lobi.',
    done: { flag: 'tuduhan_dibuat' },
  },
  // Tahap B. Bukan syarat tuntasnya Tahap A (`tuntas_bab6` tetap berarti "jalan ke keputusan akhir terbuka").
  {
    id: 'o_temui_ratna',
    text: 'Temui Bu Ratna di lobi. Ia menunggu dengan kunci induk dan satu tawaran. Sebelum menjawab, tuduhanmu masih bisa diubah di Catatan Kasus. Sesudahnya terkunci.',
    done: { flag: 'keputusan_akhir' },
  },
];

// Tahap A selesai bila rekaman terakhir sudah diputar, keputusan ingatan diambil, pengakuan Pak Hadi, jalur 3, dan pesan
// terakhir Bima dipegang, linimasa tersusun benar, dan satu tuduhan sudah dicatat.
export const bab6CompleteWhen = {
  all: [
    { flag: 'm5_terputar' },
    { flag: 'keputusan_ingatan' },
    { has: 'ev_pengakuan_hadi' },
    { has: 'ev_gerendel_servis' },
    { has: 'ev_jalur_tiga' },
    { has: 'ev_pesan_terakhir_bima' },
    { timeline: { complete: true, ordered: true, min: 16 } },
    { flag: 'tuduhan_dibuat' },
  ],
};
