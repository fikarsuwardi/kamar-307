/*
 * Ruangan Bab 1: lobi, lorong lantai 3, dan Kamar 307.
 * Bentuk data: lihat src/core/scene.js. Koordinat hotspot dalam persen panggung (x, y = titik tengah).
 * Gambar ruangan ada di src/ui/art.js dan membaca `artState` dari varian di bawah.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

// ---------------------------------------------------------------------------------------------
// Lobi
// ---------------------------------------------------------------------------------------------
const lobi = {
  id: 'lobi',
  title: 'Lobi Hotel Aruna',
  art: 'lobi',
  variants: [
    { when: { flag: 'malam1_selesai' }, state: { receptionist: false, clock: '03.13', dim: true } },
    { when: { any: [{ not: { flag: 'punya_kunci_307' } }, { flag: 'masuk_307' }] }, state: { key307: true } },
  ],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Lobi Hotel Aruna. Hujan memukul kaca jendela. Lampu meja resepsionis satu-satunya yang menyala.',
    },
    {
      when: { flag: 'malam1_selesai' },
      text: 'Lobi yang sama, tetapi lebih sunyi. Meja resepsionis kosong dan lampunya padam. Jam dinding berhenti.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_lobi' } },
      do: [
        { set: 'intro_lobi' },
        n('Hotel Aruna. Pukul 23.40.'),
        n('Hujan masih menempel di bahu mantelmu. Lobi ini terlalu tenang untuk hotel yang menurut catatan selalu penuh.'),
        n('Tujuh orang menginap di Kamar 307 lalu hilang. Adikmu menginap di kamar yang sama dua minggu lalu, dan sejak itu tidak pernah menjawab teleponmu.'),
      ],
    },
    {
      when: { all: [{ flag: 'malam1_selesai' }, { not: { flag: 'lobi_sepi_dilihat' } }] },
      do: [
        { set: 'lobi_sepi_dilihat' },
        n('Kamu turun ke lobi. Dimas tidak ada di mejanya. Cangkir tehnya masih mengepul.'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_resepsionis',
      labels: [
        { when: { flag: 'malam1_selesai' }, text: 'Kursi resepsionis (kosong)' },
        { text: 'Dimas, resepsionis malam' },
      ],
      x: 60.6,
      y: 42,
      w: 31,
      h: 20,
      on: [
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Kursi itu kosong. Cangkir teh di meja masih hangat, tetapi tidak ada langkah kaki yang menjauh. Dimas seperti tidak pernah di sana.')],
        },
        { when: { flag: 'dialog_dimas_selesai' }, do: [{ say: 'dimas_lagi' }] },
        { do: [{ say: 'dimas_checkin' }] },
      ],
    },
    {
      id: 'h_register',
      label: 'Buku register',
      x: 67.5,
      y: 60,
      w: 12,
      h: 12,
      on: [
        {
          when: {
            all: [{ any: [{ flag: 'dimas_tahu_bima' }, { flag: 'dialog_dimas_selesai' }] }, { not: { has: 'ev_catatan_checkout' } }],
          },
          do: [
            n('Kamu membalik halaman register ke tanggal 9. Baris ke-4: Bima Prameswari, Kamar 307, masuk 21.10, keluar 02.40.'),
            n('Tulisan tangan resepsionis, rapi. Tinta di kolom "keluar" sedikit lebih hitam dari baris-baris lain.'),
            { evidence: 'ev_catatan_checkout' },
          ],
        },
        {
          when: { has: 'ev_catatan_checkout' },
          do: [n('Register tanggal 9. Nama adikmu masih di sana, bersama jam keluar yang rapi dan terlalu tenang.')],
        },
        {
          do: [n('Dimas menutup buku register sebelum kamu sempat membaca halamannya. "Itu data tamu, Bu."')],
        },
      ],
    },
    {
      id: 'h_papan_kunci',
      label: 'Papan kunci',
      x: 60.6,
      y: 23,
      w: 26,
      h: 18,
      on: [
        {
          when: { all: [{ flag: 'masuk_307' }, { not: { has: 'ev_kunci_kembali' } }] },
          do: [
            n('Kamu mengangkat kuncimu ke arah papan. Kait nomor 307 terisi lagi: kunci kuningan, tag yang sama, berdebu.'),
            n('Kuncimu sendiri masih di genggamanmu. Dua kunci. Satu kamar.'),
            { evidence: 'ev_kunci_kembali' },
          ],
        },
        {
          when: { flag: 'masuk_307' },
          do: [n('Dua kunci 307. Satu di tanganmu, satu di papan. Tidak ada yang mengembalikannya.')],
        },
        {
          when: { flag: 'punya_kunci_307' },
          do: [n('Kait nomor 307 kosong sekarang. Kunci yang tadi tergantung di sana ada di sakumu.')],
        },
        {
          do: [n('Kunci-kunci tergantung rapi menurut nomor. Kunci 307 tepat di tengah, tagnya lebih mengilap dari yang lain. Yang paling sering disentuh.')],
        },
      ],
    },
    {
      id: 'h_jam_lobi',
      label: 'Jam dinding',
      x: 84.4,
      y: 22,
      w: 11.5,
      h: 18,
      on: [
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Jam dinding berhenti di 03.13. Jarumnya tidak bergerak, tetapi kamu masih mendengar bunyi tik, entah dari mana.', 'suara')],
        },
        { do: [n('23.40. Detik jam terdengar sangat keras di lobi yang kosong.')] },
      ],
    },
    {
      id: 'h_lift',
      label: 'Lift',
      x: 35,
      y: 47,
      w: 12.5,
      h: 42,
      on: [
        {
          when: { flag: 'lift_ditekan' },
          do: [
            n('Lift tetap diam. Di dalam dindingnya, kabel baja mengeluh sebentar, lalu hening.'),
            { audio: 'lift_jauh_tak_dijelaskan' },
          ],
        },
        {
          do: [
            { set: 'lift_ditekan' },
            n('Papan kecil di pintu lift: RUSAK. Kamu tetap menekan tombolnya. Tidak ada yang bergerak, tetapi jauh di atas sana sesuatu yang besar mulai turun perlahan.', 'suara'),
            { audio: 'lift_jauh_tak_dijelaskan' },
          ],
        },
      ],
    },
    {
      id: 'h_tangga',
      label: 'Tangga ke lantai 3',
      x: 89.4,
      y: 54,
      w: 16,
      h: 32,
      on: [
        { when: { flag: 'izin_naik' }, do: [{ goto: 'lorong_3' }] },
        {
          do: [n('Dimas mengangkat wajah dari bukunya. "Maaf, Bu. Tamu yang belum terdaftar tidak boleh naik."')],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Lorong lantai 3
// ---------------------------------------------------------------------------------------------
const lorong3 = {
  id: 'lorong_3',
  title: 'Lorong Lantai 3',
  art: 'lorong_3',
  variants: [{ when: { flag: 'malam1_selesai' }, state: { flicker: true, door307Ajar: true } }],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Lorong lantai 3. Karpet merah yang menelan langkah, lampu dinding yang berdengung pelan.',
    },
    {
      when: { flag: 'malam1_selesai' },
      text: 'Lorong lantai 3. Lampu dinding berkedip tidak beraturan. Pintu 307 terbuka sedikit, padahal kamu yakin menutupnya.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_lorong' } },
      do: [
        { set: 'intro_lorong' },
        n('Lantai 3. Lorongnya lebih panjang dari yang kamu bayangkan dari bawah, dan seluruhnya menghadap satu ujung.'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_pintu_307',
      labels: [{ when: { flag: 'masuk_307' }, text: 'Pintu 307' }, { text: 'Pintu 307 (terkunci)' }],
      x: 21.3,
      y: 51,
      w: 8,
      h: 56,
      on: [
        { when: { flag: 'masuk_307' }, do: [{ goto: 'kamar_307' }] },
        {
          when: { flag: 'punya_kunci_307' },
          do: [
            { audio: 'nara_masuk_307' },
            { set: 'masuk_307' },
            n('Kuncimu masuk ke lubang dengan mudah, seolah lubang itu sudah menunggu. Kamu memutarnya pelan. Setiap pegas di dalam kunci terdengar jelas.', 'suara'),
            { goto: 'kamar_307' },
          ],
        },
        { do: [n('Pintu kayu gelap dengan angka kuningan: 307. Terkunci. Kuncinya ada di meja resepsionis.')] },
      ],
    },
    {
      id: 'h_pintu_lain',
      label: 'Pintu 306',
      x: 90.6,
      y: 53,
      w: 8.75,
      h: 66,
      on: [
        {
          do: [n('Kamar 306. Dari celah di bawah pintunya tidak ada cahaya. Tidak ada suara. Terlalu tidak ada.')],
        },
      ],
    },
    {
      id: 'h_lukisan',
      label: 'Lukisan kabut',
      x: 77.5,
      y: 41,
      w: 8,
      h: 17,
      on: [
        {
          do: [
            { set: 'lukisan_miring_dilihat' },
            n('Lukisan pegunungan berkabut. Bingkainya miring sedikit ke kiri, sementara semua bingkai lain di lorong ini lurus.'),
            n('Di dinding di bawahnya ada gesekan halus, seperti seseorang sering menurunkan lukisan ini.'),
          ],
        },
      ],
    },
    {
      id: 'h_utilitas',
      label: 'Pintu ruang utilitas',
      x: 50,
      y: 50,
      w: 7.5,
      h: 24,
      on: [
        {
          do: [
            { set: 'utilitas_dilihat' },
            n('Pintu besi abu-abu di ujung lorong. Gembok baru, karat lama. Terlalu bersih untuk gembok yang katanya tidak pernah dibuka.'),
          ],
        },
      ],
    },
    {
      id: 'h_turun',
      label: 'Tangga turun ke lobi (di belakangmu)',
      x: 50,
      y: 91,
      w: 26,
      h: 12,
      on: [{ do: [{ goto: 'lobi' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Kamar 307
// ---------------------------------------------------------------------------------------------
const kamar307 = {
  id: 'kamar_307',
  title: 'Kamar 307',
  art: 'kamar_307',
  variants: [
    { when: { flag: 'malam1_selesai' }, state: { wallTorn: true } },
    { when: { has: 'ev_daftar_tamu_lama' }, state: { gapEmpty: true } },
  ],
  description: [
    {
      when: { not: { flag: 'malam1_selesai' } },
      text: 'Kamar 307. Bau sabun tua dan debu hangat. Ranjang besi, lemari, jendela yang dibasahi hujan.',
    },
    {
      when: { flag: 'malam1_selesai' },
      text: 'Kamar 307. Dingin yang bukan dari hujan. Kertas dinding di belakang ranjang mengelupas di satu sudut.',
    },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_kamar' } },
      do: [
        { set: 'intro_kamar' },
        n('Kamar 307. Kamu menutup pintu dan memutar kunci dari dalam. Dua kali. Tidak ada yang bisa masuk. Seharusnya.'),
        n('Di kamar ini adikmu terakhir kali tidur. Tempat tidurnya sudah dirapikan, rapi sekali, seperti kamar yang tidak pernah dipakai.'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_jendela',
      label: 'Jendela',
      x: 23.1,
      y: 27,
      w: 19,
      h: 30,
      on: [
        {
          do: [n('Hujan di kaca, lampu jalan pecah menjadi garis-garis. Tirai di sisi kiri bergerak sedikit, padahal jendelanya tertutup rapat.')],
        },
      ],
    },
    {
      id: 'h_lemari',
      label: 'Lemari',
      x: 40,
      y: 42,
      w: 10,
      h: 44,
      on: [
        {
          do: [
            n('Lemari kosong. Dua gantungan baju masih bergoyang pelan. Di dasar lemari ada bekas lingkaran, seolah sesuatu yang bundar lama sekali diletakkan di sini.'),
          ],
        },
      ],
    },
    {
      id: 'h_lampu',
      label: 'Meja samping dan lampu',
      x: 49.4,
      y: 58,
      w: 7,
      h: 20,
      on: [
        {
          do: [n('Lampu meja berkap kuning. Saat kamu menyentuh sakelarnya, dengungnya naik satu nada, lalu turun lagi seperti napas.')],
        },
      ],
    },
    {
      id: 'h_ranjang',
      label: 'Ranjang',
      x: 70,
      y: 60,
      w: 32,
      h: 22,
      on: [
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Seprainya dingin. Kamu tidak ingin duduk lagi di sana.')],
        },
        {
          when: { has: 'ev_jam_bima' },
          do: [{ sequence: 'malam_pertama' }],
        },
        {
          do: [n('Ranjang besi dengan seprai putih yang terlalu kencang. Kamu belum selesai memeriksa kamar ini. Kolong ranjang, misalnya.')],
        },
      ],
    },
    {
      id: 'h_kolong',
      label: 'Kolong ranjang',
      x: 70,
      y: 77,
      w: 28,
      h: 10,
      on: [
        {
          when: { has: 'ev_jam_bima' },
          do: [n('Hanya debu dan bekas lingkaran di lantai. Tidak ada lagi.')],
        },
        {
          do: [
            n('Kamu berlutut dan melihat ke bawah. Debu, gumpalan kain, dan di rangka besi, tersangkut: sebuah jam tangan pria.'),
            n('Kamu mengenal tali kulit itu. Kamu yang membelikannya. Di punggungnya terukir B.P.'),
            { evidence: 'ev_jam_bima' },
          ],
        },
      ],
    },
    {
      id: 'h_dinding',
      label: 'Dinding di belakang ranjang',
      x: 65,
      y: 14,
      w: 26,
      h: 22,
      on: [
        {
          when: { flag: 'malam1_selesai' },
          do: [n('Dinding itu diam lagi. Terlalu diam.')],
        },
        {
          do: [n('Kertas dinding bunga-bunga yang pudar. Kamu menempelkan telinga. Tidak ada apa-apa. Belum.')],
        },
      ],
    },
    {
      id: 'h_celah',
      label: 'Sudut kertas dinding yang mengelupas',
      when: { flag: 'malam1_selesai' },
      x: 80,
      y: 18,
      w: 8,
      h: 10,
      on: [
        {
          when: { not: { has: 'ev_daftar_tamu_lama' } },
          do: [
            n('Kamu menarik sudut kertas dinding. Di baliknya, terselip selembar kertas kuning yang dilipat kecil.'),
            n('Daftar nama dengan dua kolom. Tulisannya pudar. Di baris paling bawah, kamu membaca sebuah nama dan darahmu terasa lebih dingin: namamu.'),
            { evidence: 'ev_daftar_tamu_lama' },
          ],
        },
        { do: [n('Celah di balik kertas dinding itu kosong sekarang.')] },
      ],
    },
    {
      id: 'h_telepon',
      label: 'Meja dan telepon',
      x: 93.75,
      y: 60,
      w: 12,
      h: 20,
      on: [
        {
          do: [
            n('Telepon putar hitam. Kamu mengangkat gagangnya. Tidak ada nada sambung. Hanya statis halus, seperti ruangan lain yang sedang menahan napas di ujung sana.'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_keluar',
      label: 'Pintu ke lorong',
      x: 5.6,
      y: 63,
      w: 9,
      h: 58,
      on: [{ do: [{ goto: 'lorong_3' }] }],
    },
  ],
};

export const bab1Rooms = {
  lobi,
  lorong_3: lorong3,
  kamar_307: kamar307,
};
