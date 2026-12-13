/*
 * Tujuan Bab 2, berurutan. Tujuan saat ini = yang pertama belum selesai.
 * Bab 2 dimulai lewat Game.beginNextChapter() dari akhir Bab 1 (efek `enter` di story/chapters.js).
 */
export const bab2Objectives = [
  { id: 'o_laci', text: 'Cari kunci arsip. Dimas tidak ada di mejanya, tetapi mejanya punya laci.', done: { flag: 'punya_kunci_arsip' } },
  { id: 'o_arsip', text: 'Buka pintu arsip di dinding sebelah papan kunci dan masuk.', done: { flag: 'masuk_arsip' } },
  { id: 'o_buku', text: 'Baca buku tamu di meja arsip.', done: { flag: 'buku_tamu_dibaca' } },
  { id: 'o_lukisan', text: 'Naik ke lorong lantai 3. Lukisan yang miring itu menyimpan sesuatu.', done: { has: 'ev_kertas_lukisan' } },
  { id: 'o_rekaman', text: 'Putar kaset di pemutar ruang arsip, lalu putuskan apa yang kamu lakukan dengannya.', done: { flag: 'rekaman_selesai' } },
  { id: 'o_rak', text: 'Periksa rak arsip. Ada yang tertinggal di sana.', done: { has: 'ev_transkrip_rekaman' } },
  { id: 'o_lorong', text: 'Ada yang terasa berubah di atas. Periksa lorong lantai 3.', done: { flag: 'lorong_diperiksa_ulang' } },
  {
    id: 'o_bandingkan',
    text: 'Buka panel Bukti (tombol B). Bandingkan buku tamu, kertas dari lukisan, berkas polisi, transkrip, dan rekaman.',
    done: {
      all: [
        { status: { id: 'ev_buku_tamu', is: 'terverifikasi' } },
        { status: { id: 'ev_transkrip_rekaman', is: 'palsu' } },
      ],
    },
  },
  {
    id: 'o_linimasa',
    text: 'Buka Catatan Kasus (tombol C), tab Linimasa. Susun peristiwa dari yang paling lama sampai yang paling baru.',
    done: { timeline: { complete: true, ordered: true, min: 5 } },
  },
];

// Bab 2 selesai bila semua kejadian kunci sudah lewat, bukti penting sudah dibandingkan, dan linimasa tersusun.
export const bab2CompleteWhen = {
  all: [
    { flag: 'buku_tamu_dibaca' },
    { flag: 'rekaman_selesai' },
    { flag: 'lorong_diperiksa_ulang' },
    { status: { id: 'ev_buku_tamu', is: 'terverifikasi' } },
    { status: { id: 'ev_transkrip_rekaman', is: 'palsu' } },
    { timeline: { complete: true, ordered: true, min: 5 } },
  ],
};
