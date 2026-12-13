/*
 * Peristiwa linimasa yang disusun pemain di Catatan Kasus, tab Linimasa (src/ui/casebookPanel.js).
 *
 * order = urutan kanonik (kebenaran), dari yang paling lama. Pemain menyusun sendiri; checkTimeline membandingkan.
 * requires = bukti yang harus dimiliki agar peristiwa terbuka.
 * source = bukti yang menjadi sandaran peristiwa. Bila bukti itu palsu atau terkontaminasi,
 *          peristiwa ditandai tidak andal (tetap boleh disusun).
 * label memuat waktunya, supaya urutan bisa disimpulkan dari bacaan.
 *
 * Bab 3 menambah satu peristiwa di awal (t_maya_bangun, dibuka oleh buku catatan Maya); urutan lainnya bergeser satu.
 * Bab 4 menambah tiga peristiwa: panggilan Bu Ratna ke polisi (Maret 2004), surat Dimas (Oktober 2024), dan wafatnya
 * Pak Arya (Desember 2024). Yang lain bergeser menurut kronologi sebenarnya, jadi sebelas peristiwa seluruhnya.
 *
 * Bab 5 menambah tiga peristiwa wajib (pesan dari nomor lama Nara kepada Bima, teh sambutan yang rasanya biasa, Bima dibawa
 * turun) dan satu peristiwa opsional yang hanya terbuka bagi yang membaca buku besar (pemakaman "Ratna", Maret 2004).
 * Urutan kanonik 3,5 menyelipkan peristiwa opsional itu di antara panggilan ke polisi dan hilangnya tamu pertama.
 *
 * Bab 6 (Tahap A) menambah dua peristiwa wajib dari malam 14 Maret 2004, dibuka oleh pengakuan Pak Hadi (`ev_pengakuan_hadi`):
 * Pak Arya memaksa Pak Hadi membuka jalan ke Kamar 307 dengan menahan anaknya (urutan 2,5, sebelum panggilan polisi pukul
 * 03.00), dan Nara kecil membuka gerendel pintu servis lalu kunci Kamar 307 untuk orang yang ia percaya (urutan 3,2, beberapa
 * menit sesudah panggilan itu terputus). Sudut pandangnya Nara kecil. Keputusan 44 di docs/story-bible.md memuat kebenaran
 * malam itu menit demi menit.
 *
 * Tahun-tahun di sini mengikuti usulan di docs/story-bible.md (bagian 10 dan 11): usulan, bisa diubah.
 */
export const TIMELINE = [
  {
    id: 't_maya_bangun',
    label: 'Maya membangun ruang rekam di balik dinding Kamar 307, sendirian dan tanpa sepengetahuan ayahnya (Januari 2004, sebelum kaset pertamanya).',
    at: 'Januari 2004',
    order: 1,
    requires: ['ev_catatan_maya'],
    source: 'ev_catatan_maya',
    mystery: 'maya',
  },
  {
    id: 't_maya_rekam',
    label: 'Maya merekam percakapannya dengan Pak Arya di Kamar 307 (tahun 2004, dua puluh dua tahun lalu).',
    at: '2004',
    order: 2,
    requires: ['ev_rekaman_pertama'],
    source: 'ev_rekaman_pertama',
    mystery: 'maya',
  },
  {
    id: 't_hadi_dipaksa',
    label: 'Pak Arya menahan anak Pak Hadi dan memaksa Pak Hadi membuka jalan ke Kamar 307 (malam 14 Maret 2004, sekitar pukul 02.45).',
    at: 'Maret 2004',
    order: 2.5,
    requires: ['ev_pengakuan_hadi'],
    source: 'ev_pengakuan_hadi',
    mystery: 'maya',
  },
  {
    id: 't_ratna_menelepon',
    label: 'Bu Ratna, waktu itu resepsionis muda, menelepon polisi dari meja resepsi pukul 03.00 pada malam Maya meninggal. Sambungannya terputus setelah tiga puluh delapan detik (Maret 2004).',
    at: 'Maret 2004',
    order: 3,
    requires: ['ev_log_panggilan'],
    source: 'ev_log_panggilan',
    mystery: 'maya',
  },
  {
    id: 't_nara_membuka_pintu',
    label: 'Nara kecil, sembilan tahun, membuka gerendel pintu servis lantai tiga dari dalam dan kunci Kamar 307 dengan kunci linen ibunya, untuk orang yang ia percaya (malam 14 Maret 2004, beberapa menit sesudah pukul 03.00).',
    at: 'Maret 2004',
    order: 3.2,
    requires: ['ev_pengakuan_hadi'],
    source: 'ev_pengakuan_hadi',
    mystery: 'nara',
  },
  {
    id: 't_ratna_dimakamkan',
    label: 'Buku besar mencatat biaya pemakaman atas nama "Ratna", dibayar tunai (Maret 2004).',
    at: 'Maret 2004',
    order: 3.5,
    requires: ['ev_buku_besar'],
    source: 'ev_buku_besar',
    mystery: 'maya',
  },
  {
    id: 't_hilang_pertama',
    label: 'Hendra Pratama, wartawan, check-in di Kamar 307 dan tidak pernah check-out (tahun 2006).',
    at: '2006',
    order: 4,
    requires: ['ev_buku_tamu'],
    source: 'ev_buku_tamu',
    mystery: 'tamu',
  },
  {
    id: 't_hilang_wiryo',
    label: 'Wiryo Kusnadi, kurir, check-in di Kamar 307 dan tidak pernah check-out (tahun 2014).',
    at: '2014',
    order: 5,
    requires: ['ev_buku_tamu'],
    source: 'ev_buku_tamu',
    mystery: 'tamu',
  },
  {
    id: 't_hilang_ketujuh',
    label: 'Gunawan Setiadi, polisi, check-in di Kamar 307 dan tidak pernah check-out (tahun 2023).',
    at: '2023',
    order: 6,
    requires: ['ev_buku_tamu'],
    source: 'ev_buku_tamu',
    mystery: 'tamu',
  },
  {
    id: 't_surat_dimas',
    label: 'Dimas mengirim surat kepada Pak Arya: jelaskan sendiri nasib Wiryo Kusnadi, atau Dimas yang akan menjelaskannya (Oktober 2024).',
    at: 'Oktober 2024',
    order: 7,
    requires: ['ev_surat_ancaman_dimas'],
    source: 'ev_surat_ancaman_dimas',
    mystery: 'tamu',
  },
  {
    id: 't_arya_meninggal',
    label: 'Pak Arya Wijayakusuma meninggal, menurut Bu Ratna dan Dimas (Desember 2024, dua tahun lalu).',
    at: 'Desember 2024',
    order: 8,
    requires: ['ev_kesaksian_ratna'],
    source: 'ev_kesaksian_ratna',
    mystery: 'maya',
  },
  {
    id: 't_pesan_bima',
    label: 'Bima menerima pesan dari nomor lama Nara: ia diminta datang ke Hotel Aruna dan mengambil Kamar 307 (beberapa hari sebelum tanggal 9 bulan ini).',
    at: 'Sebelum tanggal 9',
    order: 9,
    requires: ['ev_pesan_bima'],
    source: 'ev_pesan_bima',
    mystery: 'bima',
  },
  {
    id: 't_bima_masuk',
    label: 'Bima check-in di Kamar 307 (tanggal 9, pukul 21.10).',
    at: '21.10',
    order: 10,
    requires: ['ev_catatan_checkout'],
    source: 'ev_catatan_checkout',
    mystery: 'bima',
  },
  {
    id: 't_teh_bima',
    label: 'Bima meminum teh sambutan di Kamar 307, dan rasanya biasa saja (tanggal 9, sekitar pukul 21.30).',
    at: '21.30',
    order: 11,
    requires: ['ev_kesaksian_bima'],
    source: 'ev_kesaksian_bima',
    mystery: 'bima',
  },
  {
    id: 't_bima_keluar_register',
    label: 'Register mencatat Bima check-out pukul 02.40 (dini hari, tanggal 10).',
    at: '02.40',
    order: 12,
    requires: ['ev_catatan_checkout'],
    source: 'ev_catatan_checkout',
    mystery: 'bima',
  },
  {
    id: 't_jam_berhenti',
    label: 'Jam tangan Bima berhenti di dalam kamar pukul 03.13 (dini hari, tanggal 10).',
    at: '03.13',
    order: 13,
    requires: ['ev_jam_bima'],
    source: 'ev_jam_bima',
    mystery: 'bima',
  },
  {
    id: 't_bima_dipindah',
    label: 'Dua orang membawa Bima turun ke ruang bawah tanah dalam keadaan hidup, sesudah pukul 03.13 (dini hari, tanggal 10).',
    at: 'Sesudah 03.13',
    order: 14,
    requires: ['ev_kesaksian_bima'],
    source: 'ev_kesaksian_bima',
    mystery: 'bima',
  },
];
