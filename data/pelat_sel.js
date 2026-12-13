/*
 * Pelat tujuh nama di pintu sel ketujuh (teka-teki Bab 5). Satu sumber kebenaran untuk tata letak dan jawaban:
 * dipakai story/bab5/rooms.js (logika pelat) dan src/ui/art.js (gambar pintu).
 *
 * benar:  satu-satunya nama yang tidak bercap SELESAI di papan lorong bawah (docs/story-bible.md, keputusan 12 dan 36).
 *         Pintu sel ketujuh dikunci oleh nama yang belum ditutup. Enam yang lain sudah selesai.
 * x, y:   titik tengah pelat dalam persen panggung (juga titik tengah hotspot). Tata letak sengaja diacak terhadap
 *         urutan tahun supaya pemain tidak bisa menekan dari kiri ke kanan atau menebak dari posisi.
 * lengkap: label hotspot untuk pembaca layar dan tulisan di pelat.
 */
export const PELAT_SEL = [
  { id: 'surya', lengkap: 'Surya Atmadja', tahun: 2012, x: 15, y: 32 },
  { id: 'lestari', lengkap: 'Lestari Anggraini', tahun: 2017, x: 38, y: 32 },
  { id: 'gunawan', lengkap: 'Gunawan Setiadi', tahun: 2023, x: 61, y: 32 },
  { id: 'hendra', lengkap: 'Hendra Pratama', tahun: 2006, x: 84, y: 32 },
  { id: 'bambang', lengkap: 'Bambang Harun', tahun: 2020, x: 26, y: 54 },
  { id: 'sulastri', lengkap: 'Sulastri', tahun: 2009, x: 50, y: 54 },
  { id: 'wiryo', lengkap: 'Wiryo Kusnadi', tahun: 2014, x: 74, y: 54 },
];

export const PELAT_SEL_BENAR = 'gunawan';
