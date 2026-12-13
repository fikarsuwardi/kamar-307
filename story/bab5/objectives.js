/*
 * Tujuan Bab 5, berurutan. Tujuan saat ini = yang pertama belum selesai.
 * Bab 5 dimulai lewat Game.beginNextChapter() dari akhir Bab 4 (efek `enter` di story/chapters.js).
 *
 * Jalur ke bawah memakai kedua kunci dari Bab 4: kunci cadangan Bima untuk gembok tua dan kunci dari jalur percaya
 * (kunci induk Bu Ratna, atau salinan kunci kakek Dimas) untuk gembok baru. Jalur ditentukan oleh `keputusan_percaya`
 * (bukan flag akses) supaya simpanan di tengah urutan tidak kehilangan jalurnya.
 *
 * Bukti opsional (buku besar, kotak foto, catatan perawat, daftar) tidak masuk syarat selesai.
 */

export const bab5Objectives = [
  {
    id: 'o_pintu_depan',
    text: 'Lampu lobi padam dan seseorang mengunci sesuatu di sisi luar. Periksa pintu depan di lobi.',
    done: { any: [{ flag: 'pintu_depan_dicoba' }, { flag: 'intro_pintu_bawah' }, { flag: 'masuk_lorong_bawah' }] },
  },
  {
    id: 'o_kunci_tua',
    text: 'Pintu depan tidak akan terbuka dari dalam. Jalan lain yang tersisa adalah pintu besi GUDANG di dasar tangga servis. Gembok tuanya butuh kunci kuningan yang disembunyikan Bima di balik sekering di ruang utilitas lantai 3.',
    done: { any: [{ has: 'ev_kunci_cadangan_bima' }, { flag: 'gembok_tua_terbuka' }] },
  },
  {
    id: 'o_gembok',
    text: 'Pintu besi GUDANG di dasar tangga servis punya dua gembok: yang tua dan yang baru. Buka keduanya. Gembok baru butuh kunci dari orang yang kamu percaya di Bab 4.',
    done: { flag: 'pintu_bawah_terbuka' },
  },
  {
    id: 'o_turun',
    text: 'Turun ke bawah lewat pintu besi itu dan susuri lorongnya.',
    done: { flag: 'masuk_lorong_bawah' },
  },
  {
    id: 'o_sel',
    text: 'Di lorong ada papan nama dan pintu-pintu. Cari sel ketujuh, dan temukan cara membuka pintunya. Papan nama di dinding lorong memuat petunjuk.',
    done: { flag: 'bima_ditemukan' },
  },
  {
    id: 'o_bicara',
    text: 'Bicara dengan Bima. Tanyakan mengapa ia ada di hotel ini, tunjukkan pesan yang ia terima, dan dengar ceritanya tentang malam ia dibawa turun.',
    done: { all: [{ has: 'ev_pesan_bima' }, { has: 'ev_kesaksian_bima' }, { flag: 'bima_bicara' }, { flag: 'rekaman_disebut' }] },
  },
  {
    id: 'o_bandingkan',
    text: 'Buka panel Bukti (tombol B). Bandingkan pesan di ponsel Bima dengan riwayat ponselmu sendiri.',
    done: { status: { id: 'ev_pesan_bima', is: 'palsu' } },
  },
  {
    id: 'o_putuskan',
    text: 'Putuskan sekarang di sel: bawa Bima naik, atau ambil rekaman terakhir lebih dulu dan biarkan Bima menunggu.',
    done: { flag: 'keputusan_bima' },
  },
  {
    id: 'o_linimasa',
    text: 'Buka Catatan Kasus (tombol C), tab Linimasa. Susun semua peristiwa dari yang paling lama sampai yang paling baru, dari Januari 2004 sampai Bima dibawa turun.',
    done: { timeline: { complete: true, ordered: true, min: 14 } },
  },
];

// Bab 5 selesai bila keputusan sudah diambil, pesan di ponsel Bima terbongkar palsu, kesaksian Bima dipegang,
// dan linimasa (empat belas peristiwa, ditambah satu bila buku besar dibaca) tersusun benar.
export const bab5CompleteWhen = {
  all: [
    { flag: 'keputusan_bima' },
    { status: { id: 'ev_pesan_bima', is: 'palsu' } },
    { has: 'ev_kesaksian_bima' },
    { timeline: { complete: true, ordered: true, min: 14 } },
  ],
};
