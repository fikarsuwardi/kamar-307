/*
 * Ruangan baru Bab 4: tangga servis, kantor Bu Ratna, gembok ruang utilitas (teka-teki sandi), dan ruang utilitas.
 * Lobi, lorong lantai 3, dan Kamar 307 diubah di story/bab1/rooms.js lewat cabang `chapter >= 4`
 * (satu ruangan, satu berkas). Bentuk data: lihat src/core/scene.js.
 *
 * Alur ruangan:
 *   lobi <-> tangga_servis <-> lorong_3 (setelah lift mati, tangga utama gelap: hanya tangga servis yang terbuka)
 *   tangga_servis <-> kantor_ratna        (pintu "Pengelola" di dinding tangga)
 *   lorong_3 -> gembok_utilitas -> ruang_utilitas   (sandi pintu 300, "307 > 300" dari Bab 2)
 *
 * Bab 5 memakai ruangan-ruangan ini lagi lewat cabang `chapter >= 5` (pintu besi ke bawah, Pak Hadi, kantor Bu Ratna). Cabang
 * Bab 5 selalu ditulis paling depan, supaya perilaku Bab 4 tidak berubah.
 *
 * Teka-teki gembok (satu jawaban, tiga petunjuk bertingkat, bisa dengan sentuhan atau keyboard):
 *   empat tombol angka ditekan lalu dinilai sekaligus (tidak ada umpan balik per angka), jadi tidak bisa ditebak
 *   satu per satu. Sandinya 0313: jam yang berhenti di lobi dan di jam tangan Bima. Hanya tombol 0, 1, dan 3 yang
 *   mengilap karena sering disentuh. Kemajuan di flag `gk_n` (jumlah angka sudah ditekan), `gk_d1` sampai `gk_d3`
 *   (angka-angkanya), kesalahan di `gk_salah`, petunjuk yang sudah diminta di `gk_petunjuk`.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

export const KODE_GEMBOK = [0, 3, 1, 3];

// ---------------------------------------------------------------------------------------------
// Tangga servis
// ---------------------------------------------------------------------------------------------
const tanggaServis = {
  id: 'tangga_servis',
  title: 'Tangga Servis',
  art: 'tangga_servis',
  variants: [
    { when: { not: { flag: 'hadi_pergi' } }, state: { hadi: true } },
    { when: { flag: 'pintu_bawah_terbuka' }, state: { doorOpen: true } },
  ],
  description: [{ text: 'Tangga beton dengan satu bohlam telanjang di langit-langit. Bau pel basah dan karat.' }],
  onEnter: [
    {
      when: { not: { flag: 'masuk_tangga_servis' } },
      do: [
        { set: 'masuk_tangga_servis' },
        n('Pintu servis di sebelah tangga utama terbuka sedikit, dan cahaya kuning keluar dari celahnya. Kamu masuk.'),
        n('Tangga beton, pegangan besi yang dicat berkali-kali, bau pel basah. Tangga utama gelap karena satu aliran dengan lift. Tangga ini punya lampunya sendiri, bohlam telanjang yang bergoyang pelan walau tidak ada angin.'),
        n('Tanganmu menyentuh pegangan besinya dan kamu tahu, tanpa melihat, di mana catnya mengelupas. Kamu belum pernah ke sini.', 'pikiran'),
        { audio: 'tangis_jauh' },
        n('Dari atas, jauh, ada suara anak menangis. Pendek, lalu berhenti. Tidak ada anak di lantai tiga.', 'suara'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_hadi',
      label: 'Pak Hadi, tukang kebun',
      when: { not: { flag: 'hadi_pergi' } },
      x: 52,
      y: 56,
      w: 11,
      h: 38,
      on: [
        // Bab 6: sesudah rekaman terakhir didengar, Pak Hadi mengaku. Sebelumnya ia menunggu dengan diam.
        { when: { all: [{ chapter: { gte: 6 } }, { flag: 'm5_terputar' }] }, do: [{ say: 'hadi_bab6' }] },
        {
          when: { chapter: { gte: 6 } },
          do: [n('Pak Hadi menyapu anak tangga yang sudah bersih, dan tidak menatapmu. Ia seperti sedang menunggu sesuatu yang bukan darimu. Kamu tahu kamu belum tahu cukup untuk menanyakannya.')],
        },
        { when: { chapter: { gte: 5 } }, do: [{ say: 'hadi_bab5' }] },
        { when: { flag: 'hadi_bicara' }, do: [n('Pak Hadi menyapu anak tangga yang sudah bersih. Ia mengangguk padamu tanpa berhenti.')] },
        { do: [{ say: 'hadi_tangga' }] },
      ],
    },
    {
      id: 'h_pintu_bawah',
      labels: [{ when: { flag: 'pintu_bawah_terbuka' }, text: 'Pintu besi ke bawah (terbuka)' }, { text: 'Pintu besi ke bawah (terkunci)' }],
      x: 14.4,
      y: 60,
      w: 14,
      h: 46,
      on: [
        // Bab 5: pintu itu menjadi jalan ke bawah (dua gembok, lihat story/bab5/rooms.js).
        { when: { flag: 'masuk_lorong_bawah' }, do: [{ goto: 'lorong_bawah' }] },
        { when: { chapter: { gte: 5 } }, do: [{ goto: 'pintu_bawah' }] },
        {
          when: { flag: 'tahu_pintu_bawah' },
          do: [
            n('Pintu besi dengan rantai dan gembok yang masih mengilap. GUDANG, tertulis di cat putih yang sudah ditimpa dua kali. Dari celah di bawahnya ada udara lembap yang naik, dingin, dan berbau tanah.'),
          ],
        },
        {
          do: [
            { set: 'tahu_pintu_bawah' },
            n('Pintu besi di dasar tangga, dengan rantai dan gembok baru. GUDANG. Terkunci. Gemboknya mengilap, terlalu mengilap untuk ruangan yang katanya tidak pernah dikunjungi.'),
            n('Kamu tidak punya kuncinya. Belum.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_kantor',
      label: 'Pintu kantor pengelola',
      x: 37.5,
      y: 58,
      w: 11,
      h: 46,
      on: [{ do: [{ goto: 'kantor_ratna' }] }],
    },
    {
      id: 'h_ke_lorong',
      label: 'Naik ke lantai 3',
      x: 79.4,
      y: 42,
      w: 22,
      h: 36,
      on: [{ do: [{ goto: 'lorong_3' }] }],
    },
    {
      id: 'h_ke_lobi',
      label: 'Pintu ke lobi',
      x: 50,
      y: 92,
      w: 28,
      h: 14,
      on: [{ do: [{ goto: 'lobi' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Kantor Bu Ratna
// ---------------------------------------------------------------------------------------------
const kantorRatna = {
  id: 'kantor_ratna',
  title: 'Kantor Pengelola',
  art: 'kantor_ratna',
  variants: [
    { when: { flag: 'lemari_dibuka' }, state: { drawerOpen: true } },
    { when: { flag: 'ratna_dingin' }, state: { turned: true } },
    // Bab 5, jalur Ratna: ia menunggu di pintu besi di dasar tangga, jadi kantornya kosong.
    // Bab 6: ia kembali ke kantornya (hotel kosong, tinggal yang perlu menyelesaikan malam ini).
    { when: { all: [{ chapter: { gte: 5 } }, { not: { chapter: { gte: 6 } } }, { flag: 'keputusan_percaya', is: 'ratna' }] }, state: { ratna: false } },
    // Bab 6, Tahap B: ia menunggu di lobi untuk keputusan akhir.
    { when: { flag: 'akhir_dimulai' }, state: { ratna: false } },
  ],
  description: [{ text: 'Kantor kecil dan rapi. Jendela berhujan, lemari arsip, rak berkas, brankas hijau, dan satu lampu meja.' }],
  onEnter: [
    {
      when: { not: { flag: 'intro_kantor' } },
      do: [
        { set: 'intro_kantor' },
        n('Pintu bertulisan PENGELOLA mengayun ke dalam tanpa suara. Ruangan di baliknya kecil, rapi, dan berbau kertas yang disimpan lama.'),
        n('Satu lemari arsip, satu brankas hijau, satu rak berkas, dan satu meja yang ditata seperti tidak ada yang pernah bekerja di sana. Bu Ratna berdiri di dekat jendela dan tidak menoleh sampai kamu menutup pintu.'),
      ],
    },
    {
      when: { all: [{ chapter: { gte: 5 } }, { not: { chapter: { gte: 6 } } }, { flag: 'keputusan_percaya', is: 'ratna' }, { not: { flag: 'kantor_kosong_dilihat' } }] },
      do: [
        { set: 'kantor_kosong_dilihat' },
        {
          ...n('Kantor itu kosong. Lampu mejanya masih menyala dan cangkir tehnya masih hangat, tetapi jendela tempat Bu Ratna biasa berdiri hanya memantulkan wajahmu. Ia sudah pergi ke pintu besi di dasar tangga, menunggu.'),
          when: { not: { flag: 'ratna_ikut' } },
        },
        {
          ...n('Kantor itu kosong. Lampu mejanya masih menyala dan cangkir tehnya masih hangat, tetapi jendela tempat Bu Ratna biasa berdiri hanya memantulkan wajahmu. Ia sedang di bawah sana, menunggu di lorong.'),
          when: { flag: 'ratna_ikut' },
        },
      ],
    },
    {
      when: { all: [{ flag: 'akhir_dimulai' }, { not: { flag: 'kantor_kosong_akhir' } }] },
      do: [
        { set: 'kantor_kosong_akhir' },
        n('Kantor itu kosong. Lampu mejanya padam dan cangkir tehnya dingin. Jendela tempat Bu Ratna selalu berdiri hanya memantulkan wajahmu. Ia sudah turun ke lobi.'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_ratna',
      label: 'Bu Ratna, pengelola hotel',
      when: { all: [{ not: { all: [{ chapter: { gte: 5 } }, { not: { chapter: { gte: 6 } } }, { flag: 'keputusan_percaya', is: 'ratna' }] } }, { not: { flag: 'akhir_dimulai' } }] },
      x: 25,
      y: 50,
      w: 12,
      h: 36,
      on: [
        // Bab 6: ia mengakui jalur 3 bila kamu menunjukkan modemnya (story/bab6/dialogues.js).
        { when: { chapter: { gte: 6 } }, do: [{ say: 'ratna_bab6' }] },
        {
          when: { all: [{ chapter: { gte: 5 } }, { flag: 'ratna_dingin' }] },
          do: [n('Bu Ratna tidak berbalik dari jendela. "Pintu bawah itu dikunci dua kali, Bu. Yang satu bukan urusan saya, dan saya tidak akan menghalangi Ibu. Tetapi saya tidak akan menemani Ibu juga."')],
        },
        {
          when: { flag: 'ratna_dingin' },
          do: [n('Bu Ratna berdiri membelakangimu, menghadap jendela. "Saya sudah bilang apa yang bisa saya bilang, Bu." Ia tidak menoleh.')],
        },
        {
          when: { flag: 'ratna_beri_akses' },
          do: [n('Bu Ratna mengangguk padamu. "Pintu ini tidak akan saya kunci untuk Ibu, Bu Nara. Selama Ibu menutupnya pelan-pelan."')],
        },
        {
          when: { flag: 'ratna_wawancara' },
          do: [n('Bu Ratna menunduk ke bloknotnya. "Saya sudah bilang apa yang bisa saya bilang, Bu. Sisanya, Ibu cari sendiri."')],
        },
        { do: [{ say: 'ratna_bab4' }] },
      ],
    },
    {
      id: 'h_rak_berkas',
      label: 'Rak berkas',
      x: 49,
      y: 26,
      w: 15,
      h: 16,
      on: [
        {
          when: { has: 'ev_laporan_2004' },
          do: [n('Map merah di rak itu sudah kamu baca. Cap pada halaman pertamanya masih hitam dan basah, seolah baru kemarin ditekan.')],
        },
        {
          do: [
            n('Rak itu penuh map bersampul kain, berlabel tahun dengan spidol. Satu map merah di ujung bertuliskan KEJADIAN 2004 dan tidak berdebu seperti yang lain.'),
            n('Dua halaman berkop kepolisian, diketik, bernomor register, dengan cap yang masih hitam pekat. Kematian Maya Wijayakusuma, 14 Maret 2004, jenazah ditemukan pukul 03.40 di dasar tangga servis. Pihak hotel tidak menghubungi kepolisian malam itu. Penyebab: terjatuh.'),
            { note: 'note_laporan_2004' },
            { evidence: 'ev_laporan_2004' },
            n('Rapi sekali. Terlalu rapi untuk berkas dua puluh dua tahun yang tersimpan di ruangan lembap.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_meja_kantor',
      label: 'Meja dan bloknot',
      x: 47,
      y: 66,
      w: 26,
      h: 14,
      on: [
        {
          when: { has: 'ev_tulisan_ratna' },
          do: [n('Bloknot di tepi meja itu masih terbuka pada halaman daftar piket. Huruf g-nya berekor panjang, melengkung ke kiri.')],
        },
        {
          do: [
            n('Meja yang ditata terlalu rapi. Pena, kaca pembesar, gelas kosong, dan satu bloknot yang terbuka di tepi, daftar piket minggu ini dan catatan belanja, ditulis dengan pensil.'),
            n('Kamu mengenali bentuk huruf g-nya sebelum kamu tahu dari mana: ekor panjang yang melengkung ke kiri. Huruf yang sama ada di buku catatan Maya dan di balik foto itu.'),
            { evidence: 'ev_tulisan_ratna' },
            { note: 'note_tulisan_ratna' },
            n('Banyak orang menulis begitu. Kamu mencatatnya, dan tidak akan menyimpulkan apa pun.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_lemari_arsip',
      labels: [{ when: { flag: 'lemari_dibuka' }, text: 'Lemari arsip (laci kedua terbuka)' }, { text: 'Lemari arsip' }],
      x: 67.5,
      y: 50,
      w: 12,
      h: 46,
      on: [
        {
          when: { all: [{ flag: 'lemari_dibuka' }, { not: { has: 'ev_surat_ancaman_dimas' } }] },
          do: [
            n('Laci kedua lemari itu berisi map-map surat, diurutkan menurut tahun, semuanya berstempel TERIMA. Di map 2024 ada satu amplop tanpa perangko dan tanpa balasan.'),
            n('Surat tiga paragraf, diketik, ditandatangani tangan: D. Kusnadi, Oktober 2024. Kalimat terakhirnya membuat tengkukmu dingin: "Saya tahu di mana kasetnya."'),
            { evidence: 'ev_surat_ancaman_dimas' },
            { note: 'note_surat_dimas' },
            n('Surat itu dibuka, dibaca, dan disimpan. Tidak pernah dibuang, tidak pernah dilaporkan.', 'pikiran'),
          ],
        },
        {
          when: { has: 'ev_surat_ancaman_dimas' },
          do: [n('Laci kedua lemari itu berisi map-map surat berstempel TERIMA. Yang kamu cari sudah kamu ambil.')],
        },
        {
          when: { flag: 'lead_lemari_dimas' },
          do: [
            n('Lemari arsip itu terkunci. Kuncinya ada di sabuk Bu Ratna, di antara kunci-kunci lain. "Surat untuk Pak Arya," kata Dimas. Kamu mengingatnya baik-baik.'),
          ],
        },
        {
          do: [n('Lemari arsip besi abu-abu, empat laci, dikunci. Label di laci kedua: KORESPONDENSI. Kuncinya tidak ada padamu.')],
        },
      ],
    },
    {
      id: 'h_brankas',
      label: 'Brankas hijau',
      x: 87.5,
      y: 62,
      w: 13,
      h: 36,
      on: [
        {
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
          do: [
            n('Brankas besi hijau dengan roda sandi di pintunya. Tas kainmu ada di dalamnya, kamu tahu dari cara Bu Ratna menutup pintunya tadi, terlalu pelan. Sandinya tidak pernah ia sebut, dan kuncinya hanya ia yang pegang.'),
          ],
        },
        {
          do: [n('Brankas besi hijau dengan roda sandi. Isinya bukan urusanmu: tasmu ada di bahumu, dan kamu tidak menitipkannya pada siapa pun.')],
        },
      ],
    },
    {
      id: 'h_keluar_kantor',
      label: 'Pintu ke tangga servis',
      x: 50,
      y: 92,
      w: 26,
      h: 14,
      on: [{ do: [{ goto: 'tangga_servis' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Gembok ruang utilitas
// ---------------------------------------------------------------------------------------------
const TOMBOL = [
  { d: 1, x: 18, y: 47 },
  { d: 2, x: 34, y: 47 },
  { d: 3, x: 50, y: 47 },
  { d: 4, x: 66, y: 47 },
  { d: 5, x: 82, y: 47 },
  { d: 6, x: 18, y: 68 },
  { d: 7, x: 34, y: 68 },
  { d: 8, x: 50, y: 68 },
  { d: 9, x: 66, y: 68 },
  { d: 0, x: 82, y: 68 },
];

function tombol(t) {
  const klik = { audio: 'gembok_ditekan' };
  const on = [
    { when: { flag: 'utilitas_terbuka' }, do: [n('Gembok itu sudah terbuka. Tombol-tombolnya tidak bergerak lagi.')] },
    { when: { flag: 'gk_n', lte: 0 }, do: [klik, { set: 'gk_d1', to: t.d }, { set: 'gk_n', to: 1 }] },
    { when: { flag: 'gk_n', is: 1 }, do: [klik, { set: 'gk_d2', to: t.d }, { set: 'gk_n', to: 2 }] },
    { when: { flag: 'gk_n', is: 2 }, do: [klik, { set: 'gk_d3', to: t.d }, { set: 'gk_n', to: 3 }] },
  ];
  // Angka keempat menilai semuanya sekaligus.
  if (t.d === KODE_GEMBOK[3]) {
    on.push({
      when: {
        all: [
          { flag: 'gk_n', is: 3 },
          { flag: 'gk_d1', is: KODE_GEMBOK[0] },
          { flag: 'gk_d2', is: KODE_GEMBOK[1] },
          { flag: 'gk_d3', is: KODE_GEMBOK[2] },
        ],
      },
      do: [klik, { set: 'gk_n', to: 4 }, { sequence: 'gembok_terbuka' }],
    });
  }
  on.push({
    do: [
      { audio: 'gembok_salah' },
      { set: 'gk_n', to: 0 },
      { inc: 'gk_salah' },
      n('Gembok mengeluarkan bunyi buntu, dan keempat tombol melenting kembali. Bukan sandinya.'),
      {
        ...n('Kamu mulai hafal rasa jengkelnya. Ada yang bisa diraba di tombol-tombol itu. Periksa saja.', 'pikiran'),
        when: { flag: 'gk_salah', gte: 2 },
      },
    ],
  });
  return { id: `h_tombol_${t.d}`, label: `Tombol ${t.d}`, x: t.x, y: t.y, w: 12, h: 18, on };
}

const gembokUtilitas = {
  id: 'gembok_utilitas',
  title: 'Gembok Pintu Utilitas',
  art: 'gembok_utilitas',
  variants: [
    { when: { flag: 'gk_n', gte: 1 }, state: { entered: 1 } },
    { when: { flag: 'gk_n', gte: 2 }, state: { entered: 2 } },
    { when: { flag: 'gk_n', gte: 3 }, state: { entered: 3 } },
    { when: { flag: 'utilitas_terbuka' }, state: { entered: 4, open: true } },
  ],
  description: [
    { text: 'Pintu besi abu-abu tanpa nomor, dengan gembok sandi sepuluh tombol dan empat lubang tampilan.' },
    { when: { flag: 'gk_n', gte: 1 }, text: 'Sebagian angka sudah tertekan.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'gembok_dilihat' } },
      do: [
        { set: 'gembok_dilihat' },
        n('Kamu mendekatkan wajah ke gembok pintu tanpa nomor itu. Gembok sandi, sepuluh tombol dua baris, empat lubang tampilan. Gemboknya baru. Pelat di bawahnya sudah berkarat sejak sebelum kamu lahir.'),
        n('Empat angka. Salah satu tombolnya akan mengembalikan semuanya ke awal, tetapi tidak ada yang memberi tahu angka mana yang benar sebelum keempatnya ditekan.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    ...TOMBOL.map(tombol),
    {
      id: 'h_periksa_tombol',
      label: 'Periksa tombol-tombolnya (petunjuk)',
      x: 30,
      y: 90,
      w: 34,
      h: 18,
      on: [
        {
          when: { flag: 'gk_petunjuk', gte: 3 },
          do: [n('Kamu memeriksa tombol-tombol itu lagi. Tidak ada yang berubah: yang mengilap tetap 0, 1, dan 3, dan jam yang berhenti itu tetap 03.13.', 'pikiran')],
        },
        {
          when: { flag: 'gk_petunjuk', gte: 2 },
          do: [
            { inc: 'gk_petunjuk' },
            n('Empat angka, tiga tombol mengilap, jadi salah satunya dipakai dua kali. Jam di lobi berhenti pukul 03.13 dan jam tangan Bima berhenti di angka yang sama. 0, 3, 1, 3.', 'pikiran'),
          ],
        },
        {
          when: { flag: 'gk_petunjuk', gte: 1 },
          do: [
            { inc: 'gk_petunjuk' },
            n('Yang mengilap hanya tiga: 0, 1, dan 3. Siapa pun yang memasang gembok ini memilih angka yang sering ia sentuh, dan angka yang paling sering dipikirkan semua orang di hotel ini hanya satu.', 'pikiran'),
          ],
        },
        {
          do: [
            { inc: 'gk_petunjuk' },
            n('Tombol-tombol itu hampir seragam kotornya, kecuali tiga. Beberapa mengilap, bekas jari yang menyentuhnya berulang-ulang. Yang lain berdebu tebal, tidak pernah ditekan.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_mundur_gembok',
      label: 'Mundur ke lorong',
      x: 78,
      y: 90,
      w: 26,
      h: 18,
      on: [{ do: [{ goto: 'lorong_3' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Ruang utilitas
// ---------------------------------------------------------------------------------------------
const ruangUtilitas = {
  id: 'ruang_utilitas',
  title: 'Ruang Utilitas',
  art: 'ruang_utilitas',
  variants: [
    { when: { has: 'ev_rekaman_panggilan' }, state: { deckEmpty: true } },
    { when: { has: 'ev_log_panggilan' }, state: { logTaken: true } },
    { when: { has: 'ev_kunci_cadangan_bima' }, state: { boxOpen: true } },
  ],
  description: [{ text: 'Ruangan sempit, pesawat PABX tua di dinding, dek perekam, kotak sekering. Dengung mesin dan bau minyak.' }],
  onEnter: [
    {
      when: { not: { flag: 'masuk_utilitas' } },
      do: [
        { set: 'masuk_utilitas' },
        n('Pintu besi itu berat dan mengayun ke dalam. Di baliknya bukan gudang. Ruangan sempit berbau minyak mesin dan debu panas, penuh kabel, dan satu dengung rendah yang kamu kira bagian dari hujan.'),
        n('Papan PABX hotel menempel di dinding, ratusan lubang kecil dan kabel jingga yang menggantung seperti akar. Di sampingnya sebuah dek perekam kaset terpasang pada kabel yang disambung rapi, dan di dinding seberang kotak sekering abu-abu.'),
        n('Pintu 300 dikunci bukan karena ruangan ini berbahaya, tetapi karena ruangan ini menyimpan sesuatu.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_papan_pabx',
      label: 'Papan PABX',
      x: 28,
      y: 36,
      w: 28,
      h: 36,
      on: [
        {
          when: { flag: 'kabel_utilitas_dilihat' },
          do: [n('Papan PABX dengan label pensil di tiap jalur. Jalur 2 bertuliskan 307, dan kabel tebal yang naik dari lubangnya masuk ke langit-langit, ke arah Kamar 307.')],
        },
        {
          do: [
            { set: 'kabel_utilitas_dilihat' },
            n('Papan PABX tua, dengan label kertas di tiap jalur, ditulis tangan dan sudah memudar. Jalur 0 RESEPSI. Jalur 1 RESEPSI. Jalur 2 KAMAR 307. Jalur 4 KANTOR P, dan huruf terakhirnya tertutup noda.'),
            n('Dari lubang jalur 2, satu kabel tebal naik lurus ke langit-langit, masuk ke saluran, ke arah ujung lorong dan Kamar 307. Kabel yang sama dengan cabang yang naik dari dek Maya di balik dinding. Ia tidak hanya mendengarkan kamar. Ia mendengarkan telepon hotel.'),
            { note: 'note_kabel_utilitas' },
          ],
        },
      ],
    },
    {
      id: 'h_dek_pita',
      labels: [
        { when: { chapter: { gte: 6 } }, text: 'Dek perekam kaset' },
        { when: { has: 'ev_rekaman_panggilan' }, text: 'Dek perekam (kosong)' },
        { text: 'Dek perekam jalur 1' },
      ],
      x: 58,
      y: 60,
      w: 18,
      h: 20,
      on: [
        // Bab 6: dek ini bisa memutar kaset M.W. 5 dan kaset SAPAAN MALAM (story/bab6/dialogues.js dek_putar).
        { when: { chapter: { gte: 6 } }, do: [{ say: 'dek_putar' }] },
        {
          when: { has: 'ev_rekaman_panggilan' },
          do: [n('Dek itu kosong sejak kasetnya kamu ambil. Roda-rodanya masih hangat, seperti baru berhenti berputar.')],
        },
        { do: [{ sequence: 'putar_pita_pabx' }] },
      ],
    },
    {
      id: 'h_log_pabx',
      labels: [{ when: { has: 'ev_log_panggilan' }, text: 'Papan klip (kosong)' }, { text: 'Cetakan di papan klip' }],
      x: 75,
      y: 34,
      w: 10,
      h: 22,
      on: [
        {
          when: { has: 'ev_log_panggilan' },
          do: [n('Papan klip kosong sejak kamu mengambil lembarnya. Di bawahnya tinggal lembar-lembar cetakan tahun lain yang tidak penting.')],
        },
        {
          do: [
            n('Lembaran cetakan berlubang di tepi, bergantung di paku. Kebanyakan sudah menguning tanpa bisa dibaca, kecuali satu yang diberi tanda silang pensil merah: 13 sampai 14 Maret 2004.'),
            n('Baris-barisnya pendek dan jelas. 02.58 jalur 2, Kamar 307, ke jalur 0, resepsi, 21 detik. 03.00 jalur 1, resepsi, ke nomor 110, 38 detik, PUTUS. 03.00 jalur 4, KANTOR P, masuk ke jalur 1, 4 detik. Sesudah itu, tidak ada catatan lagi untuk Kamar 307 sampai pagi.'),
            n('Nomor 110 adalah nomor polisi. Seseorang menelepon polisi malam itu, dan seseorang memutusnya dari jalur lain.', 'pikiran'),
            { evidence: 'ev_log_panggilan' },
            { note: 'note_log_panggilan' },
          ],
        },
      ],
    },
    {
      id: 'h_kotak_sekering',
      labels: [{ when: { has: 'ev_kunci_cadangan_bima' }, text: 'Kotak sekering (terbuka)' }, { text: 'Kotak sekering' }],
      x: 88.8,
      y: 34,
      w: 12,
      h: 30,
      on: [
        {
          when: { has: 'ev_kunci_cadangan_bima' },
          do: [n('Kotak sekering itu terbuka, sekering tengahnya masih terlepas. Tidak ada lagi di baliknya selain debu dan satu bekas jari.')],
        },
        {
          do: [
            n('Kotak sekering abu-abu dengan satu sekering terlepas dari dudukannya, padahal semua yang lain terpasang rapat. Kamu menyentuhnya dan merasakan di baliknya ada sesuatu yang kecil.'),
            n('Kunci kuningan sepanjang jari, tag kertasnya diikat benang merah, dan satu huruf B ditulis dengan pensil yang ditekan sampai menembus kertas. Ia terselip di sini oleh orang yang sengaja menyembunyikannya dan berniat kembali.'),
            n('Kamu mengenali cara Bima menekan pensil sampai menembus kertas. Sejak kecil ia begitu.', 'pikiran'),
            { evidence: 'ev_kunci_cadangan_bima' },
            { note: 'note_kunci_cadangan' },
          ],
        },
      ],
    },
    {
      id: 'h_keluar_utilitas',
      label: 'Keluar ke lorong',
      x: 50,
      y: 92,
      w: 26,
      h: 14,
      on: [{ do: [{ goto: 'lorong_3' }] }],
    },
  ],
};

export const bab4Rooms = {
  tangga_servis: tanggaServis,
  kantor_ratna: kantorRatna,
  gembok_utilitas: gembokUtilitas,
  ruang_utilitas: ruangUtilitas,
};

// Temuan fisik di ruang utilitas yang dibutuhkan keputusan (log dan pita).
export const TEMUAN_PANGGILAN = ['ev_log_panggilan', 'ev_rekaman_panggilan'];
