/*
 * Tujuan Bab 3, berurutan. Tujuan saat ini = yang pertama belum selesai.
 * Bab 3 dimulai lewat Game.beginNextChapter() dari akhir Bab 2 (efek `enter` di story/chapters.js).
 */
import { SEMUA_TEMUAN_RUANG_REKAM } from './rooms.js';

export const bab3Objectives = [
  {
    id: 'o_dinding',
    text: 'Periksa dinding di belakang ranjang Kamar 307. Ketukan itu datang dari sana, dan kertas dindingnya sudah mengelupas.',
    done: { flag: 'pelat_ditemukan' },
  },
  {
    id: 'o_pelat',
    text: 'Pelat di balik kertas dinding punya tujuh paku dan tujuh nama. Tekan paku-paku itu dalam urutan yang benar. Meraba tepi pelat memberi petunjuk.',
    done: { flag: 'dinding_terbuka' },
  },
  {
    id: 'o_masuk',
    text: 'Dinding sudah terbuka. Masuk ke ruangan di baliknya.',
    done: { flag: 'masuk_ruang_rekam' },
  },
  {
    id: 'o_periksa',
    text: 'Periksa seisi ruang rekam: mikrofon, rak kaset, papan foto, meja kerja, buku catatan, dan lemari berkas.',
    done: { has: SEMUA_TEMUAN_RUANG_REKAM },
  },
  {
    id: 'o_keluar',
    text: 'Kembali ke Kamar 307. Ada yang mengetuk.',
    done: { flag: 'ratna_datang' },
  },
  {
    id: 'o_putuskan',
    text: 'Bu Ratna menawarkan diri menyimpan semuanya. Putuskan: serahkan kepadanya, atau simpan dan salin sendiri.',
    done: { flag: 'keputusan_salinan' },
  },
  {
    id: 'o_bandingkan',
    text: 'Buka panel Bukti (tombol B). Bandingkan ruang rekam dengan buku catatan Maya dan foto, lalu periksa berita acara dari lemari berkas dengan catatan Maya.',
    done: {
      all: [
        { status: { id: 'ev_ruang_rekam', is: 'terverifikasi' } },
        { status: { id: 'ev_surat_izin_ruang', is: 'palsu' } },
      ],
    },
  },
  {
    id: 'o_linimasa',
    text: 'Buka Catatan Kasus (tombol C), tab Linimasa. Susun peristiwa dari yang paling lama sampai yang paling baru, termasuk saat Maya membangun ruang rekam.',
    done: { timeline: { complete: true, ordered: true, min: 5 } },
  },
];

// Bab 3 selesai bila dinding sudah terbuka, keputusan sudah diambil, Twist 1 terverifikasi, jebakan terbongkar,
// dan linimasa tersusun.
export const bab3CompleteWhen = {
  all: [
    { flag: 'dinding_terbuka' },
    { flag: 'keputusan_salinan' },
    { status: { id: 'ev_ruang_rekam', is: 'terverifikasi' } },
    { status: { id: 'ev_surat_izin_ruang', is: 'palsu' } },
    { timeline: { complete: true, ordered: true, min: 5 } },
  ],
};
