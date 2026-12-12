/*
 * Tujuan Bab 1, berurutan. Tujuan saat ini = yang pertama belum selesai.
 */
export const bab1Objectives = [
  { id: 'o_minta_kunci', text: 'Minta Kamar 307 di meja resepsionis.', done: { flag: 'punya_kunci_307' } },
  { id: 'o_naik', text: 'Naik ke lantai 3 lewat tangga dan masuk Kamar 307.', done: { flag: 'masuk_307' } },
  { id: 'o_periksa', text: 'Periksa Kamar 307. Cari apa yang tertinggal di sini.', done: { has: 'ev_jam_bima' } },
  { id: 'o_tunggu', text: 'Duduk di ranjang dan tunggu sampai pukul 03.13.', done: { flag: 'malam1_selesai' } },
  { id: 'o_celah', text: 'Cari asal suara itu di dinding.', done: { has: 'ev_daftar_tamu_lama' } },
  { id: 'o_lobi', text: 'Turun ke lobi. Ada yang berubah di sana.', done: { has: 'ev_kunci_kembali' } },
  {
    id: 'o_bandingkan',
    text: 'Buka panel Bukti (tombol B). Bandingkan bukti yang mungkin berkaitan dan perhatikan status mana yang berubah.',
    done: { status: { id: 'ev_berkas_polisi', is: 'terverifikasi' } },
  },
];

// Potongan Bab 1 selesai bila malam pertama lewat, daftar ditemukan, dan berkas sudah terverifikasi.
export const bab1CompleteWhen = {
  all: [
    { flag: 'malam1_selesai' },
    { has: 'ev_daftar_tamu_lama' },
    { status: { id: 'ev_berkas_polisi', is: 'terverifikasi' } },
  ],
};
