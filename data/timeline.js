/*
 * Peristiwa linimasa yang bisa disusun pemain (UI menyusul, struktur dan API sudah siap).
 *
 * order = urutan kanonik (kebenaran). Pemain menyusun sendiri; checkTimeline membandingkan.
 * requires = bukti yang harus dimiliki agar peristiwa terbuka.
 * source = bukti yang menjadi sandaran peristiwa. Bila bukti itu palsu atau terkontaminasi,
 *          peristiwa ditandai tidak andal.
 */
export const TIMELINE = [
  {
    id: 't_bima_masuk',
    label: 'Bima check-in di Kamar 307 (tanggal 9, pukul 21.10).',
    at: '21.10',
    order: 1,
    requires: ['ev_catatan_checkout'],
    source: 'ev_catatan_checkout',
    mystery: 'bima',
  },
  {
    id: 't_bima_keluar_register',
    label: 'Register mencatat Bima check-out pukul 02.40.',
    at: '02.40',
    order: 2,
    requires: ['ev_catatan_checkout'],
    source: 'ev_catatan_checkout',
    mystery: 'bima',
  },
  {
    id: 't_jam_berhenti',
    label: 'Jam tangan Bima berhenti di dalam kamar pukul 03.13.',
    at: '03.13',
    order: 3,
    requires: ['ev_jam_bima'],
    source: 'ev_jam_bima',
    mystery: 'bima',
  },
];
