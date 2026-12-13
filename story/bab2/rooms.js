/*
 * Ruangan baru di Bab 2: ruang arsip di balik papan kunci. Lobi dan lorong lantai 3 diubah di
 * story/bab1/rooms.js lewat cabang `chapter >= 2`. Bentuk data: lihat src/core/scene.js.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

const ruangArsip = {
  id: 'ruang_arsip',
  title: 'Ruang Arsip',
  art: 'ruang_arsip',
  variants: [
    { when: { flag: 'rekaman_diputar' }, state: { tapeRan: true } },
    { when: { has: 'ev_transkrip_rekaman' }, state: { folderTaken: true } },
  ],
  description: [
    {
      when: { not: { flag: 'rekaman_diputar' } },
      text: 'Ruang arsip kecil di belakang meja resepsionis. Bau kertas lembap dan lem tua. Satu lampu meja, satu pemutar kaset.',
    },
    { when: { flag: 'rekaman_diputar' }, text: 'Ruang arsip yang sama. Lampu mejanya terasa lebih redup sejak pita itu berputar.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'masuk_arsip' } },
      do: [
        { set: 'masuk_arsip' },
        n('Kuncinya berputar dengan mudah. Ruangan sempit: rak sampai langit-langit di satu sisi, meja kerja di sisi lain, dan tidak ada penjaga.'),
        n('Di atas meja, buku besar bersampul kulit retak terbuka di tengah. Di sebelahnya, pemutar kaset tua dengan satu kaset di dalamnya.'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_rak',
      label: 'Rak arsip',
      x: 21,
      y: 47,
      w: 30,
      h: 56,
      on: [
        {
          when: { has: 'ev_transkrip_rekaman' },
          do: [n('Laci bawah rak sudah kamu buka. Kotak-kotak berlabel tahun berderet sampai tahun lalu. Satu kotak berlabel 2004 kosong.')],
        },
        {
          do: [
            n('Rak sampai langit-langit, kotak-kotak berlabel tahun, tertata rapi. Satu kotak berlabel 2004 kosong.'),
            n('Di laci paling bawah terselip map kuning dengan tulisan tangan rapi: "Transkrip 1". Isinya satu halaman ketikan, dengan catatan di bawahnya: dua suara saja, tidak ada gangguan.'),
            { evidence: 'ev_transkrip_rekaman' },
          ],
        },
      ],
    },
    {
      id: 'h_buku_tamu',
      label: 'Buku tamu tua',
      x: 53.75,
      y: 60,
      w: 14,
      h: 12,
      on: [
        {
          when: { flag: 'buku_tamu_dibaca' },
          do: [n('Buku tamu terbuka di halaman terakhir. Tujuh nama dilingkari merah, satu belum. Tepi halaman yang dirobek masih bergerigi.')],
        },
        { do: [{ say: 'baca_buku_tamu' }] },
      ],
    },
    {
      id: 'h_pemutar',
      label: 'Pemutar kaset',
      x: 69.4,
      y: 52,
      w: 13,
      h: 12,
      on: [
        {
          when: { all: [{ has: 'ev_rekaman_pertama' }, { flag: 'keputusan_rekaman', is: 'hentikan' }] },
          do: [n('Pemutar itu macet. Kaset "M.W. 1" tertahan di dalamnya, pitanya tersangkut di rol, dan tombolnya tidak mau ditekan.')],
        },
        {
          when: { has: 'ev_rekaman_pertama' },
          do: [n('Kaset "M.W. 1" sudah berhenti. Pitanya terpotong rapi dan menjuntai keluar. Angka di penghitung: 13.00.')],
        },
        { when: { flag: 'buku_tamu_dibaca' }, do: [{ sequence: 'putar_rekaman' }] },
        {
          do: [
            n('Pemutar kaset tua. Kasetnya berlabel "M.W. 1, 13 menit". Tombol PLAY-nya mengilap, satu-satunya yang mengilap di ruangan ini.'),
            n('Kamu menahan diri. Buku di atas meja itu lebih dulu.'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_keluar',
      label: 'Pintu ke lobi',
      x: 88.75,
      y: 56,
      w: 12.5,
      h: 58,
      on: [{ do: [{ goto: 'lobi' }] }],
    },
  ],
};

export const bab2Rooms = {
  ruang_arsip: ruangArsip,
};
