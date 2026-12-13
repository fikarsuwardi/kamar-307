/*
 * Tujuan Bab 4, berurutan. Tujuan saat ini = yang pertama belum selesai.
 * Bab 4 dimulai lewat Game.beginNextChapter() dari akhir Bab 3 (efek `enter` di story/chapters.js).
 *
 * Urutan wawancara boleh dibalik: tujuan hanya menunjuk bagian yang belum dikerjakan. Kantor Bu Ratna,
 * ruang utilitas, dan wawancara masing-masing bisa dikerjakan lebih dulu, asal sampai ke keputusan.
 */
import { TEMUAN_PANGGILAN } from './rooms.js';

// Syarat keputusan Bab 4: kedua wawancara selesai, surat dipegang, log dan pita panggilan dipegang.
export const KEPUTUSAN_SIAP = {
  all: [{ flag: 'dimas_wawancara' }, { flag: 'ratna_wawancara' }, { has: 'ev_surat_ancaman_dimas' }, { has: TEMUAN_PANGGILAN }],
};

export const bab4Objectives = [
  {
    id: 'o_turun',
    text: 'Lift mati dan tangga utama gelap. Turun lewat tangga servis (pintu di belakangmu di lorong lantai 3) dan cari tahu apa yang terjadi malam Maya meninggal.',
    done: { flag: 'masuk_tangga_servis' },
  },
  {
    id: 'o_dimas',
    text: 'Dimas ada di meja resepsi. Tanyakan kepadanya tentang malam Maya meninggal.',
    done: { flag: 'dimas_wawancara' },
  },
  {
    id: 'o_ratna',
    text: 'Bu Ratna ada di kantor pengelola, di dasar tangga servis. Tanyakan hal yang sama kepadanya.',
    done: { flag: 'ratna_wawancara' },
  },
  {
    id: 'o_surat',
    text: 'Dimas dan Bu Ratna sama-sama menyebut surat yang pernah ditulis kepada Pak Arya. Cari suratnya. Siapa yang terbuka kepadamu menentukan siapa yang memegangnya.',
    done: { has: 'ev_surat_ancaman_dimas' },
  },
  {
    id: 'o_pabx',
    text: 'Salah satu dari mereka berbohong tentang telepon malam itu. Catatan sambungan ada di PABX, di ruang utilitas ujung lorong lantai 3 (pintu tanpa nomor, gembok sandi). Ambil lembar catatan dan putar pita jalur 1.',
    done: { has: TEMUAN_PANGGILAN },
  },
  {
    id: 'o_kantor',
    text: 'Periksa rak berkas di kantor Bu Ratna. Sebuah map merah ada di ujungnya.',
    done: { has: 'ev_laporan_2004' },
  },
  {
    id: 'o_bandingkan',
    text: 'Buka panel Bukti (tombol B). Bandingkan surat Dimas dengan buku tamu dan pelat nama, lalu laporan polisi 2004 dengan cetakan log PABX.',
    done: {
      all: [
        { status: { id: 'ev_surat_ancaman_dimas', is: 'terverifikasi' } },
        { status: { id: 'ev_laporan_2004', is: 'palsu' } },
      ],
    },
  },
  {
    id: 'o_putuskan',
    text: 'Kembali ke meja resepsi. Dimas dan Bu Ratna menunggu. Putuskan siapa yang kamu percaya sebagai saksi utama, dan siapa yang kamu beri tahu tentang rekaman.',
    done: { flag: 'keputusan_percaya' },
  },
  {
    id: 'o_linimasa',
    text: 'Buka Catatan Kasus (tombol C), tab Linimasa. Susun semua peristiwa dari yang paling lama sampai yang paling baru, dari Januari 2004 sampai 03.13 tadi malam.',
    done: { timeline: { complete: true, ordered: true, min: 11 } },
  },
];

// Bab 4 selesai bila keputusan sudah diambil, surat Dimas terverifikasi, laporan 2004 terbongkar palsu,
// dan linimasa (sebelas peristiwa) tersusun benar.
export const bab4CompleteWhen = {
  all: [
    { flag: 'keputusan_percaya' },
    { status: { id: 'ev_surat_ancaman_dimas', is: 'terverifikasi' } },
    { status: { id: 'ev_laporan_2004', is: 'palsu' } },
    { timeline: { complete: true, ordered: true, min: 11 } },
  ],
};
