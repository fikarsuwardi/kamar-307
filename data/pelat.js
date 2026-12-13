/*
 * Pelat tujuh nama di dinding Kamar 307 (teka-teki Bab 3). Satu sumber kebenaran untuk urutan dan tata letak:
 * dipakai story/bab3/rooms.js (logika paku) dan src/ui/art.js (gambar pelat).
 *
 * urut:   urutan yang benar = urutan tahun hilangnya tiap orang di buku tamu (docs/story-bible.md, bagian 10).
 *         Pemain menyimpulkannya dari buku tamu, linimasa, atau ingatan akan suara yang membacakan daftar
 *         nama di Bab 1. Satu nama (Gunawan) tidak pernah dibacakan suara itu, hanya ada di buku tamu.
 * x, y:   titik tengah paku dalam persen panggung (juga titik tengah hotspot). Tata letak sengaja diacak
 *         terhadap urutan supaya pemain tidak bisa menekan dari kiri ke kanan.
 * nama:   yang tergores di pelat (nama depan saja). lengkap: label hotspot untuk pembaca layar.
 */
export const PELAT = [
  { id: 'hendra', nama: 'Hendra', lengkap: 'Hendra Pratama', urut: 1, x: 40, y: 36 },
  { id: 'sulastri', nama: 'Sulastri', lengkap: 'Sulastri', urut: 2, x: 70, y: 66 },
  { id: 'surya', nama: 'Surya', lengkap: 'Surya Atmadja', urut: 3, x: 80, y: 36 },
  { id: 'wiryo', nama: 'Wiryo', lengkap: 'Wiryo Kusnadi', urut: 4, x: 30, y: 66 },
  { id: 'lestari', nama: 'Lestari', lengkap: 'Lestari Anggraini', urut: 5, x: 20, y: 36 },
  { id: 'bambang', nama: 'Bambang', lengkap: 'Bambang Harun', urut: 6, x: 50, y: 66 },
  { id: 'gunawan', nama: 'Gunawan', lengkap: 'Gunawan Setiadi', urut: 7, x: 60, y: 36 },
];

export const PELAT_JUMLAH = PELAT.length;
