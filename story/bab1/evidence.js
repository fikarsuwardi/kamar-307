/*
 * Bukti Bab 1. Lima bukti, supaya keempat tingkat reliabilitas bisa terlihat:
 *
 *   ev_berkas_polisi      mulai Tidak stabil, menjadi Terverifikasi setelah dibandingkan dengan jam dan kunci
 *   ev_jam_bima           Tidak stabil (satu benda), tetapi kredibel: ia yang membongkar catatan palsu
 *   ev_catatan_checkout   tampak Tidak stabil, menjadi Palsu setelah dibandingkan dengan jam Bima
 *   ev_daftar_tamu_lama   Terkontaminasi sejak ditemukan (ingatan dan rasa takut Nara)
 *   ev_kunci_kembali      Tidak stabil, tetapi menjadi pendukung kedua bagi berkas
 *
 * Tiga misteri bersilang pada kelimanya; tiap bukti dari sumber berbeda (field `source`).
 */
export const bab1Evidence = [
  {
    id: 'ev_berkas_polisi',
    title: 'Berkas Kasus: Tujuh Tamu Hilang',
    kind: 'dokumen',
    source: 'kepolisian',
    summary: 'Berkas yang kamu bawa. Tujuh tamu check-in di Kamar 307 dan hilang, semuanya sekitar pukul 03.13.',
    detail:
      'Tujuh laporan orang hilang dalam dua puluh dua tahun, tersebar di tiga kantor polisi yang berbeda. Semuanya check-in di Kamar 307 Hotel Aruna. Semuanya terakhir terlihat pada malam yang sama dengan check-in, sekitar pukul 03.13. Di margin, tulisan tanganmu sendiri: "Kunci 307 selalu ditemukan kembali di papan resepsionis keesokan paginya."',
    mysteries: ['tamu'],
    entry: 'Tujuh tamu check-in di Kamar 307 lalu hilang, semuanya sekitar pukul 03.13. Adikku menginap di kamar yang sama.',
    unstableReason: 'Ini tulisan resmi, tetapi baru satu sumber. Belum ada yang menguatkannya.',
    links: [
      {
        to: 'ev_jam_bima',
        type: 'supports',
        note: 'Jam tangan Bima berhenti tepat pukul 03.13, jam yang sama dengan tujuh laporan di berkas. Dua sumber yang tidak saling mengenal menyebut jam yang sama.',
      },
      {
        to: 'ev_kunci_kembali',
        type: 'supports',
        note: 'Berkas mencatat kunci 307 selalu kembali ke papan setelah tamu hilang. Kunci di tanganmu baru saja melakukan hal yang sama.',
      },
    ],
  },
  {
    id: 'ev_jam_bima',
    title: 'Jam Tangan Bima',
    kind: 'benda',
    source: 'barang_bima',
    summary: 'Jam tangan pria di kolong ranjang Kamar 307. Kacanya retak, jarumnya berhenti pukul 03.13.',
    detail:
      'Tali kulitnya sudah retak. Di punggung jam terukir "B.P.": hadiah ulang tahun yang kamu berikan tujuh tahun lalu. Kacanya retak seperti terbentur. Jarumnya berhenti tepat pukul 03.13. Bima tidak pernah melepasnya.',
    mysteries: ['bima'],
    entry: 'Jam tangan Bima ditemukan di kolong ranjang Kamar 307. Kacanya retak, jarumnya berhenti pukul 03.13.',
    unstableReason: 'Satu benda. Berhentinya jam ini belum terbukti berarti apa-apa.',
  },
  {
    id: 'ev_catatan_checkout',
    title: 'Register: Check-out Bima',
    kind: 'dokumen',
    source: 'register_hotel',
    nature: 'fake',
    summary: 'Halaman register resepsionis. Bima Prameswari tercatat check-out pukul 02.40 pada tanggal 9.',
    detail:
      'Buku register tamu, halaman tanggal 9. Baris ke-4: Bima Prameswari, Kamar 307, masuk 21.10, keluar 02.40, paraf petugas jaga. Tinta di kolom "keluar" lebih hitam dari tinta di baris-baris lain.',
    mysteries: ['bima'],
    entry: 'Register hotel mencatat Bima check-out pukul 02.40 pada tanggal 9. Aku belum punya alasan untuk membantahnya, selain firasat.',
    unstableReason: 'Hanya satu sumber, dan sumbernya hotel sendiri.',
    fakeReason:
      'Jam tangan Bima berhenti pukul 03.13 di dalam Kamar 307, tiga puluh tiga menit setelah "check-out" ini. Kolom keluar ditulis ulang supaya Bima tampak sudah pergi dengan selamat.',
    links: [
      {
        to: 'ev_jam_bima',
        type: 'contradicts',
        note: 'Register bilang Bima keluar pukul 02.40. Jam tangannya berhenti pukul 03.13 di kolong ranjang kamar yang sama. Keduanya tidak mungkin benar.',
      },
    ],
  },
  {
    id: 'ev_daftar_tamu_lama',
    title: 'Daftar Tamu Lama (Tulisan Pudar)',
    kind: 'dokumen',
    source: 'kertas_dinding',
    summary: 'Selembar kertas kuning dari balik dinding. Di baris terakhir, kamu membaca namamu sendiri.',
    detail:
      'Kertas kuning bergaris dengan dua kolom: "Masuk" dan "Keluar". Hampir semua tulisannya pudar. Kamu bisa membaca beberapa nama yang tadi dibacakan suara itu. Di baris terakhir: "N. Prameswari, anak, Kamar 307". Kolom "Keluar" kosong.',
    mysteries: ['nara'],
    entry: 'Namaku tertulis di daftar tamu lama Kamar 307, sebagai anak. Aku tidak ingat pernah menginap di sini.',
    taint: {
      reason:
        'Tintanya pudar. Kamu membaca namamu karena sudah lebih dulu mendengarnya dibacakan, dan mata mudah mengisi huruf yang hilang. Bukti ini dipengaruhi ingatan dan rasa takutmu sendiri.',
    },
  },
  {
    id: 'ev_kunci_kembali',
    title: 'Kunci 307 di Papan',
    kind: 'kunci',
    source: 'papan_kunci',
    summary: 'Kunci 307 menggantung lagi di papan resepsionis, padahal kuncinya ada di sakumu.',
    detail:
      'Dua kunci kuningan dengan tag yang sama: 307. Satu di sakumu, satu di papan. Tag di papan lebih berdebu daripada tag di tanganmu.',
    mysteries: ['tamu'],
    entry: 'Kunci 307 kembali ke papan, padahal kuncinya ada padaku. Sama seperti catatan di berkas tentang tujuh tamu.',
    unstableReason: 'Mungkin hanya kunci duplikat. Satu benda belum membuktikan apa pun.',
  },
];
