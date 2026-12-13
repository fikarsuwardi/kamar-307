/*
 * Dialog Bab 2. Bentuk data: lihat src/core/dialogue.js.
 *
 * baca_buku_tamu       Nara membaca buku tamu: tujuh nama, nama kedelapan, halaman yang dirobek.
 * keputusan_rekaman    keputusan pemain Bab 2: hentikan pita atau biarkan sampai habis (flag `keputusan_rekaman`,
 *                      'hentikan' atau 'biarkan', dipakai lagi di Bab 3).
 * dimas_menghindar     Dimas kembali ke mejanya dan menghindar. Jawabannya bergantung pada `keputusan_dimas`
 *                      (Bab 1: 'sabar' atau 'ancam').
 */

export const bacaBukuTamu = {
  id: 'baca_buku_tamu',
  start: 'buka',
  onEnd: [
    { set: 'buku_tamu_dibaca' },
    { evidence: 'ev_buku_tamu' },
    { note: 'note_delapan_nama' },
    { note: 'note_santoso', when: { flag: 'lihat_papan_nama_dimas' } },
  ],
  nodes: {
    buka: {
      lines: [
        { who: 'narator', text: 'Buku tamu Hotel Aruna, sampul kulit retak. Kolomnya: tanggal, nama, umur, pekerjaan, kamar, masuk, keluar.' },
        {
          who: 'narator',
          text: 'Kamar 307 muncul di hampir setiap halaman. Di kolom keluar, hampir semua baris diparaf rapi. Hanya beberapa yang kosong, dan seseorang telah melingkari nama-namanya dengan tinta merah.',
        },
      ],
      next: 'halaman',
    },
    halaman: {
      effects: [{ audio: 'nara_baca_buku_tamu' }],
      lines: [
        { who: 'narator', text: 'Di belakangmu, sebuah halaman dibalik. Pelan, seperti pembaca yang tidak ingin kamu tahu ia ada.' },
        { who: 'nara', text: 'Aku tidak menyentuh buku ini.' },
        { who: 'narator', text: 'Kamu menoleh. Tidak ada siapa pun. Hanya rak, dan bayanganmu sendiri di kaca lemari arsip.' },
      ],
      next: 'nama',
    },
    nama: {
      lines: [
        { who: 'narator', text: 'Kamu kembali ke halaman, dari yang tertua. 2006: Hendra Pratama, 41, wartawan. 2009: Sulastri, 38, perawat. 2012: Surya Atmadja, 52, notaris.' },
        { who: 'narator', text: '2014: Wiryo Santoso, 61, kurir. 2017: Lestari Hadiwijaya, 44, auditor. 2020: Bambang Harun, 58, bekas sopir.' },
        {
          who: 'narator',
          text: 'Papan nama cadangan di laci tadi: D. SANTOSO. Nama yang umum, katamu pada dirimu sendiri. Kamu tidak sepenuhnya percaya.',
          when: { flag: 'lihat_papan_nama_dimas' },
        },
        {
          who: 'narator',
          text: '2023: Gunawan Setiadi, 49, polisi. Semua kolom keluar kosong. Suara tadi hanya membacakan enam dari tujuh nama ini. Yang terakhir tidak disebutnya.',
        },
      ],
      next: 'bima',
    },
    bima: {
      lines: [
        { who: 'narator', text: 'Halaman paling baru, tanggal 9 bulan ini, baris keempat. Tulisan tangan adikmu yang miring ke kiri: Bima Prameswari, 26, wartawan lepas, kamar 307, masuk 21.10.' },
        { who: 'narator', text: 'Kolom keluar kosong. Tidak ada paraf. Tidak dilingkari. Belum.' },
        { who: 'nara', text: 'Delapan. Berkasku hanya menyebut tujuh.' },
        { who: 'narator', text: 'Register di meja depan mencatat Bima keluar pukul 02.40. Buku ini tidak mencatat apa pun. Salah satunya salah.' },
      ],
      next: 'sobekan',
    },
    sobekan: {
      lines: [
        { who: 'narator', text: 'Tepat setelah halaman Bima ada sisa sobekan yang bergerigi. Satu halaman dirobek dari sini, belum lama ini. Kamu menyimpan kata-kata itu di kepalamu: belum lama.' },
      ],
    },
  },
};

export const keputusanRekaman = {
  id: 'keputusan_rekaman',
  start: 'tanya',
  nodes: {
    tanya: {
      lines: [
        { who: 'narator', text: 'Pitanya masih berputar. Angka di penghitung pemutar terus naik.' },
        { who: 'nara', text: 'Itu suaraku. Aku tidak pernah mengucapkan kalimat itu di sini.' },
        { who: 'narator', text: 'Kalau kuhentikan sekarang, mungkin ada yang terpotong. Kalau kubiarkan, mungkin ada yang kuingat.' },
      ],
      options: [
        {
          id: 'stop',
          text: 'Tekan STOP sekarang.',
          effects: [{ set: 'keputusan_rekaman', to: 'hentikan' }, { sequence: 'rekaman_hentikan' }],
          end: true,
        },
        {
          id: 'biar',
          text: 'Biarkan pitanya berputar sampai habis.',
          effects: [{ set: 'keputusan_rekaman', to: 'biarkan' }, { sequence: 'rekaman_biarkan' }],
          end: true,
        },
      ],
    },
  },
};

export const dimasMenghindar = {
  id: 'dimas_menghindar',
  start: 'halo',
  onEnd: [
    { set: 'dimas_pergi' },
    { note: 'note_dimas_menghindar' },
    { narrate: 'Dimas berdiri, mengambil cangkirnya, dan menghilang ke balik pintu pantri. Ia tidak menoleh. Kursinya masih bergoyang pelan.' },
  ],
  nodes: {
    halo: {
      lines: [
        {
          who: 'narator',
          text: 'Dimas tidak berani menatapmu. Tangannya merapikan tumpukan kertas yang sudah rapi.',
          when: { flag: 'keputusan_dimas', is: 'ancam' },
        },
        {
          who: 'narator',
          text: 'Dimas mengangguk padamu, terlalu cepat, lalu membuang pandang ke jam yang berhenti.',
          when: { not: { flag: 'keputusan_dimas', is: 'ancam' } },
        },
        { who: 'dimas', text: 'Kuncinya sudah Ibu bawa. Saya tidak punya apa-apa lagi untuk Ibu.', when: { flag: 'keputusan_dimas', is: 'ancam' } },
        { who: 'dimas', text: 'Bu, saya sudah bilang jangan dijawab. Saya tidak bisa membantu lebih jauh.', when: { not: { flag: 'keputusan_dimas', is: 'ancam' } } },
      ],
      options: [
        { id: 'buku', text: 'Buku tamu di arsip. Tujuh nama dilingkari merah. Kamu tahu soal itu.', goto: 'buku', once: true },
        {
          id: 'santoso',
          text: 'Wiryo Santoso, kurir, hilang tahun 2014. Namamu Dimas Santoso.',
          goto: 'santoso',
          once: true,
          when: { all: [{ flag: 'lihat_papan_nama_dimas' }, { flag: 'buku_tamu_dibaca' }] },
        },
        { id: 'cukup', text: 'Cukup. Terima kasih.', end: true },
      ],
    },
    buku: {
      lines: [
        { who: 'dimas', text: 'Buku itu sudah ada sebelum saya bekerja di sini, Bu. Saya tidak pernah membukanya.' },
        { who: 'nara', text: 'Seseorang melingkari tujuh nama. Siapa?' },
        { who: 'dimas', text: 'Saya tidak tahu. Tolong jangan paksa saya lagi.', when: { flag: 'keputusan_dimas', is: 'ancam' } },
        { who: 'dimas', text: 'Saya tidak tahu, Bu. Sungguh. Dan saya tidak mau tahu.', when: { not: { flag: 'keputusan_dimas', is: 'ancam' } } },
      ],
      next: 'halo',
    },
    santoso: {
      lines: [
        { who: 'narator', text: 'Pena di tangannya berhenti bergerak.' },
        { who: 'dimas', text: 'Santoso itu nama yang sangat umum, Bu.' },
        { who: 'nara', text: 'Itu bukan jawaban.' },
        { who: 'dimas', text: 'Saya harus ke pantri.' },
      ],
      effects: [{ set: 'dimas_santoso_ditanya' }],
    },
  },
};

export const bab2Dialogues = {
  baca_buku_tamu: bacaBukuTamu,
  keputusan_rekaman: keputusanRekaman,
  dimas_menghindar: dimasMenghindar,
};
