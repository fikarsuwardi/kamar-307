/*
 * Ruangan baru Bab 5: pintu besi ke bawah (dua gembok), lorong bawah, pintu sel ketujuh (teka-teki pelat nama), sel Bima,
 * dan ruang arsip bawah. Lobi, Kamar 307, tangga servis, dan kantor Bu Ratna diubah di story/bab1/rooms.js dan
 * story/bab4/rooms.js lewat cabang `chapter >= 5` (satu ruangan, satu berkas). Bentuk data: lihat src/core/scene.js.
 *
 * Alur ruangan:
 *   tangga_servis -> pintu_bawah -> (urutan turun_ke_bawah) -> lorong_bawah
 *   lorong_bawah <-> pintu_sel (teka-teki) -> (urutan sel_terbuka_seq) -> sel_bima
 *   lorong_bawah <-> arsip_bawah
 *
 * Kunci jalan ke bawah: pintu besi GUDANG dikunci dua kali. Gembok tua di badan pintu terbuka dengan kunci cadangan Bima
 * (`ev_kunci_cadangan_bima`, dari Bab 4). Gembok baru berantai terbuka dengan kunci dari jalur Bab 4:
 *   jalur Ratna: Bu Ratna membuka dengan kunci induknya dan menyertai (dialog `ratna_buka_pintu`, flag `ratna_ikut`)
 *   jalur Dimas: Nara membuka sendiri dengan salinan kunci kakek Dimas, kaku, tiga percobaan, waktu berjalan
 * Jalur dibaca dari `keputusan_percaya` (bukan `ratna_beri_akses` atau `dimas_beri_kunci`), supaya simpanan di tengah
 * urutan tidak kehilangan jalurnya.
 *
 * Teka-teki pelat sel (satu jawaban, tiga petunjuk bertingkat, bisa dengan sentuhan atau keyboard):
 *   tujuh pelat nama, tata letak diacak. Jawabannya satu-satunya nama yang tidak bercap SELESAI di papan lorong
 *   (Gunawan Setiadi). Kemajuan di flag `papan_dilihat`, `ps_salah` (kesalahan), `ps_petunjuk` (petunjuk yang sudah
 *   diminta), dan `sel_terbuka`, jadi simpanan di tengah teka-teki tidak kehilangan apa pun.
 */
import { PELAT_SEL, PELAT_SEL_BENAR } from '../../data/pelat_sel.js';

const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

const JALUR_RATNA = { flag: 'keputusan_percaya', is: 'ratna' };
const JALUR_DIMAS = { flag: 'keputusan_percaya', is: 'dimas' };
const SEMUA_GEMBOK = { all: [{ flag: 'gembok_tua_terbuka' }, { flag: 'gembok_baru_terbuka' }] };

// ---------------------------------------------------------------------------------------------
// Pintu besi ke bawah
// ---------------------------------------------------------------------------------------------
const pintuBawah = {
  id: 'pintu_bawah',
  title: 'Pintu Besi GUDANG',
  art: 'pintu_bawah',
  variants: [
    { when: { flag: 'gembok_tua_terbuka' }, state: { oldOpen: true } },
    { when: { flag: 'gembok_baru_terbuka' }, state: { newOpen: true } },
    { when: { flag: 'pintu_bawah_terbuka' }, state: { doorOpen: true } },
    { when: { all: [JALUR_RATNA, { not: { flag: 'ratna_ikut' } }] }, state: { ratna: true } },
  ],
  description: [
    { text: 'Pintu besi GUDANG dari dekat: cat putih ditimpa dua kali, dua gembok, dan udara dingin yang merembes dari celah di bawahnya.' },
    { when: SEMUA_GEMBOK, text: 'Kedua gembok terbuka. Tinggal menarik pintunya.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'intro_pintu_bawah' } },
      do: [
        { set: 'intro_pintu_bawah' },
        { set: 'tahu_pintu_bawah' },
        n('Dari dekat, pintu besi di dasar tangga servis itu punya dua gembok, bukan satu. Di badan pintu ada gembok tua dengan lubang kunci kuningan, hitam oleh karat. Di atasnya melingkar rantai tebal dengan gembok baru yang mengilap.'),
        n('Orang yang memasang yang kedua tahu yang pertama tidak cukup, dan tahu akan ada yang datang membawa kunci tua.', 'pikiran'),
        { ...n('Bu Ratna sudah menunggu di sana, berdiri tegak dengan kunci-kunci di sabuknya. Ia tidak menyebut apa pun tentang tas kainmu atau malam tadi.', 'aksi'), when: JALUR_RATNA },
        { ...n('Tidak ada siapa pun di sini. Kunci kecil dari Dimas terasa lebih berat di sakumu daripada ukurannya.'), when: JALUR_DIMAS },
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_gembok_tua',
      labels: [{ when: { flag: 'gembok_tua_terbuka' }, text: 'Gembok tua (terbuka)' }, { text: 'Gembok tua di badan pintu' }],
      x: 28,
      y: 50,
      w: 18,
      h: 26,
      on: [
        {
          when: { flag: 'gembok_tua_terbuka' },
          do: [n('Gembok tua itu sudah terbuka dan tergantung miring di pengaitnya. Karatnya meninggalkan debu jingga di jarimu.')],
        },
        {
          when: { has: 'ev_kunci_cadangan_bima' },
          do: [
            { audio: 'gembok_terbuka_klik' },
            { set: 'gembok_tua_terbuka' },
            n('Kunci kuningan dengan tag benang merah itu masuk ke lubang gembok tua tanpa dipaksa, seperti kunci yang sudah sering dipakai. Satu putaran, dan gembok itu terlepas.'),
            n('Bima menyimpan kunci ini di tempat yang tidak dipikirkan siapa pun. Kamu bertanya-tanya sejak kapan ia tahu pintu ini ada.', 'pikiran'),
            { note: 'note_dua_gembok' },
          ],
        },
        {
          do: [
            n('Gembok tua dengan lubang kunci kuningan, kecil, ujungnya aus oleh bertahun-tahun disentuh. Kunci yang cocok pasti sepanjang jari.'),
            n('Sekering yang terlepas di kotak ruang utilitas lantai 3 bukan kebetulan. Kalau Bima menyembunyikan sesuatu di hotel ini, di sana tempat yang paling mungkin, dan kamu belum memeriksa balik kotak itu.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_gembok_baru',
      labels: [{ when: { flag: 'gembok_baru_terbuka' }, text: 'Gembok baru (terbuka)' }, { text: 'Gembok baru berantai' }],
      x: 52,
      y: 56,
      w: 18,
      h: 26,
      on: [
        {
          when: { flag: 'gembok_baru_terbuka' },
          do: [n('Gembok baru itu sudah terbuka. Rantainya terkulai di lantai, mengilap, tanpa tahu apa yang baru saja dilepasnya.')],
        },
        { when: JALUR_RATNA, do: [{ say: 'ratna_buka_pintu' }] },
        // Jalur Dimas: kunci salinan kakeknya kaku. Tiga percobaan, dan waktu berjalan sementara kamu bekerja sendiri.
        {
          when: { flag: 'salinan_coba', gte: 2 },
          do: [
            { audio: 'gembok_terbuka_klik' },
            { inc: 'salinan_coba' },
            { set: 'gembok_baru_terbuka' },
            { time: '06.17' },
            n('Percobaan ketiga. Kamu menahan kunci itu miring dengan ibu jari, mendorong sambil memutar pelan, dan sesuatu di dalam gembok menyerah. Satu klik berat. Rantainya merosot ke lantai.'),
            n('Kunci itu dibuat tangan yang tidak ahli, kakek Dimas, dari kunci yang pernah dipercayakan kepadanya. Dua belas tahun menunggu di saku seorang cucu, dan masih bekerja.', 'pikiran'),
            { note: 'note_dua_gembok' },
          ],
        },
        {
          when: { flag: 'salinan_coba', is: 1 },
          do: [
            { inc: 'salinan_coba' },
            { time: '06.11' },
            n('Percobaan kedua. Kunci itu berputar seperempat, lalu tertahan. Rantainya berdenting. Kamu mencabutnya dan meniup debu dari alurnya, dan mendengarkan: tidak ada langkah di atas.'),
          ],
        },
        {
          do: [
            { inc: 'salinan_coba' },
            { time: '06.04' },
            n('Kunci salinan dari Dimas masuk setengah dan macet. Dibuat tangan, tidak persis, dan kaku seperti pintu yang lama tidak dibuka. Gembok baru ini mengilap, tetapi lubang kuncinya bermodel tua, seri yang sama dengan gembok karatan di badan pintu: badan gemboknya diganti, alurnya tidak. Kamu menariknya keluar dan mencoba lagi. Tidak ada yang membantumu memegang rantai ini.'),
          ],
        },
      ],
    },
    {
      id: 'h_ratna_pintu',
      label: 'Bu Ratna, menunggu di pintu besi',
      when: { all: [JALUR_RATNA, { not: { flag: 'ratna_ikut' } }] },
      x: 83,
      y: 58,
      w: 16,
      h: 56,
      on: [{ do: [{ say: 'ratna_buka_pintu' }] }],
    },
    {
      id: 'h_buka_pintu',
      labels: [{ when: { flag: 'pintu_bawah_terbuka' }, text: 'Pintu besi (terbuka)' }, { text: 'Pintu besi GUDANG' }],
      x: 66,
      y: 30,
      w: 12.2,
      h: 20,
      on: [
        { when: { flag: 'masuk_lorong_bawah' }, do: [{ goto: 'lorong_bawah' }] },
        { when: SEMUA_GEMBOK, do: [{ sequence: 'turun_ke_bawah' }] },
        {
          when: { flag: 'gembok_tua_terbuka' },
          do: [n('Gembok tua terbuka, tetapi rantai dan gembok baru masih menahan pintu. Daun pintunya tidak bergerak sedikit pun.')],
        },
        {
          when: { flag: 'gembok_baru_terbuka' },
          do: [n('Gembok baru terbuka, tetapi pintunya tetap diam: gembok tua di badan pintu masih memegangnya.')],
        },
        { do: [n('Pintu besi itu dikunci dua kali. Menarik gagangnya hanya membuat rantai berdenting.')] },
      ],
    },
    {
      id: 'h_mundur_pintu',
      label: 'Kembali ke tangga servis',
      x: 50,
      y: 91,
      w: 30,
      h: 14,
      on: [{ do: [{ goto: 'tangga_servis' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Lorong bawah
// ---------------------------------------------------------------------------------------------
const lorongBawah = {
  id: 'lorong_bawah',
  title: 'Lorong Bawah',
  art: 'lorong_bawah',
  variants: [
    { when: { flag: 'sel_terbuka' }, state: { selOpen: true } },
    { when: { flag: 'ratna_ikut' }, state: { ratna: true } },
  ],
  description: [
    { text: 'Lorong beton basah dengan satu bohlam di langit-langit, pipa di sepanjang atap, enam ceruk di kedua sisi, papan di ujung, dan dua pintu: sel dan arsip.' },
    { when: { flag: 'sel_terbuka' }, text: 'Pintu sel ketujuh terbuka, dan cahaya kuning menumpahkan diri ke lantai lorong.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'lorong_dilihat' } },
      do: [
        { set: 'lorong_dilihat' },
        n('Lorong ini tidak ada di denah mana pun yang kamu lihat di lobi. Kamu berdiri di tengahnya dan, tanpa menghitung, tahu bahwa panjangnya sama dengan lorong lantai 3 di atas, persis, seperti bayangan yang digantung terbalik.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_papan_selesai',
      label: 'Papan di ujung lorong',
      x: 50,
      y: 20,
      w: 28,
      h: 20,
      on: [
        {
          when: { has: 'ev_daftar_selesai' },
          do: [n('Papan itu masih sama: enam nama bercap merah SELESAI, dan satu baris, Gunawan Setiadi 2023, yang kolom capnya kosong. "Kolom ketujuh menunggu persetujuan."')],
        },
        {
          do: [
            { set: 'papan_dilihat' },
            n('Papan kayu yang digantung rapi, huruf-hurufnya ditulis dengan tangan yang teliti. Tujuh baris, masing-masing satu nama dan satu tahun. Enam baris di bagian atas bercap SELESAI dengan tinta merah: Hendra Pratama 2006, Sulastri 2009, Surya Atmadja 2012, Wiryo Kusnadi 2014, Lestari Anggraini 2017, Bambang Harun 2020.'),
            n('Baris ketujuh, Gunawan Setiadi 2023, tidak bercap. Di bawahnya, dengan pensil: "Kolom ketujuh menunggu persetujuan."'),
            n('Itu enam nama yang dibacakan suara di dinding malam tadi, dan nama yang tidak ikut dibacakan. Daftar ini bukan daftar tamu. Ini daftar rekaman yang sudah selesai.', 'pikiran'),
            { evidence: 'ev_daftar_selesai' },
            { note: 'note_papan_selesai' },
          ],
        },
      ],
    },
    {
      id: 'h_ceruk_a',
      label: 'Tiga ceruk di dinding kiri',
      x: 14,
      y: 46,
      w: 22,
      h: 40,
      on: [
        {
          when: { flag: 'ceruk_a_dilihat' },
          do: [n('Tiga ceruk di dinding kiri: kartu pers, tas perawat, stempel notaris, masing-masing dalam kotak berlabel tahun. Disimpan rapi, tidak berdebu.')],
        },
        {
          do: [
            { set: 'ceruk_a_dilihat' },
            n('Tiga ceruk berderet di dinding kiri, tiap ceruk sebesar lemari kecil, dengan satu kotak karton di dalamnya. Label di tutupnya ditulis tangan: 2006, 2009, 2012.'),
            n('Kartu pers dengan foto laki-laki empat puluhan dan sebuah kamera tua. Tas perawat bersampul kain dengan stetoskop dan buku saku kecil yang diselipkan terlipat. Stempel notaris dan bantalan tintanya, kering. Tidak ada yang lain, tidak ada yang rusak.'),
            n('Di dalam tas perawat, buku saku itu terlipat pada satu halaman: Sulastri menulis dengan rapi, seperti seseorang yang belum tahu apa yang menunggunya lima tahun kemudian.'),
            n('Barang-barang ini disimpan seperti barang yang menunggu diambil. Tidak ada yang ingin menghancurkannya, dan tidak ada yang ingin orang menemukannya.', 'pikiran'),
            { evidence: 'ev_catatan_perawat' },
            { note: 'note_ceruk' },
            { note: 'note_perawat_luka' },
          ],
        },
      ],
    },
    {
      id: 'h_ceruk_b',
      label: 'Tiga ceruk di dinding kanan',
      x: 86,
      y: 44,
      w: 22,
      h: 36,
      on: [
        {
          when: { flag: 'ceruk_b_dilihat' },
          do: [n('Tiga ceruk di dinding kanan: tas kurir, kalkulator dan map audit, sarung tangan sopir. Dengan label 2014, 2017, 2020.')],
        },
        {
          do: [
            { set: 'ceruk_b_dilihat' },
            n('Tiga ceruk lagi di dinding kanan, dengan kotak-kotak yang sama. 2014, 2017, 2020. Tas kurir dari kulit retak dengan inisial W.K. di klepnya, kalkulator saku dan map audit bergaris, sepasang sarung tangan sopir yang lututnya aus.'),
            { ...n('Kamu menyentuh inisial W.K. dengan ujung jari. Kunci kecil di sakumu dari Dimas terasa hangat, padahal tidak mungkin.', 'pikiran'), when: JALUR_DIMAS },
            { ...n('Kamu menyentuh inisial W.K. dengan ujung jari. Wiryo Kusnadi, kakek Dimas, kurir, 2014. Nama itu pernah kamu baca di papan nama cadangan di laci meja resepsi.', 'pikiran'), when: JALUR_RATNA },
            n('Enam orang, enam kotak. Tidak ada yang hidup di antara barang-barang ini. Lorong ini lebih mirip makam yang masih diurus daripada penjara.', 'pikiran'),
            { note: 'note_ceruk' },
          ],
        },
      ],
    },
    {
      id: 'h_pintu_sel',
      labels: [{ when: { flag: 'sel_terbuka' }, text: 'Pintu sel ketujuh (terbuka)' }, { text: 'Pintu sel ketujuh' }],
      x: 40,
      y: 56,
      w: 14,
      h: 46,
      on: [{ when: { flag: 'sel_terbuka' }, do: [{ goto: 'sel_bima' }] }, { do: [{ goto: 'pintu_sel' }] }],
    },
    {
      id: 'h_pintu_arsip',
      label: 'Pintu ruang arsip',
      x: 60,
      y: 56,
      w: 14,
      h: 46,
      on: [{ do: [{ goto: 'arsip_bawah' }] }],
    },
    {
      id: 'h_ratna_bawah',
      label: 'Bu Ratna, menunggu di lorong',
      when: { flag: 'ratna_ikut' },
      x: 80,
      y: 80,
      w: 14,
      h: 30,
      on: [{ do: [{ say: 'ratna_bawah' }] }],
    },
    {
      id: 'h_ke_atas',
      label: 'Naik ke tangga servis',
      x: 30,
      y: 90,
      w: 24,
      h: 20,
      on: [
        {
          do: [
            n('Kamu menaiki tangga besi sempit dan keluar lewat pintu GUDANG yang masih terbuka.'),
            { goto: 'tangga_servis' },
          ],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Pintu sel ketujuh (teka-teki pelat nama)
// ---------------------------------------------------------------------------------------------
function pelat(p) {
  const benar = p.id === PELAT_SEL_BENAR;
  return {
    id: `h_pelat_${p.id}`,
    label: `Pelat nama: ${p.lengkap}, ${p.tahun}`,
    when: { not: { flag: 'sel_terbuka' } },
    x: p.x,
    y: p.y,
    w: 20,
    h: 20,
    on: benar
      ? [{ do: [{ sequence: 'sel_terbuka_seq' }] }]
      : [
          {
            do: [
              { audio: 'pelat_sel_salah' },
              { inc: 'ps_salah' },
              n(`Kamu menekan pelat ${p.lengkap}. Pelat itu turun satu klik, tertahan sebentar, lalu melenting kembali dengan bunyi buntu. Bukan yang ini.`),
              {
                ...n(`${p.lengkap} bercap SELESAI di papan lorong. Pintu ini tidak menunggu nama yang sudah ditutup.`, 'pikiran'),
                when: { flag: 'papan_dilihat' },
              },
              {
                ...n('Kamu mulai menebak. Papan di ujung lorong memuat tujuh nama yang sama dengan pelat-pelat ini, dan kamu belum membacanya dengan teliti.', 'pikiran'),
                when: { all: [{ flag: 'ps_salah', gte: 3 }, { not: { flag: 'papan_dilihat' } }] },
              },
            ],
          },
        ],
  };
}

const pintuSel = {
  id: 'pintu_sel',
  title: 'Pintu Sel Ketujuh',
  art: 'pintu_sel',
  variants: [{ when: { flag: 'sel_terbuka' }, state: { open: true } }],
  description: [
    { text: 'Pintu besi bercat abu-abu dengan tujuh pelat nama kuningan di tengahnya, dalam dua baris yang tidak berurutan.' },
    { when: { flag: 'sel_terbuka' }, text: 'Pelat-pelat itu sudah turun, dan pintunya terbuka sedikit.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'pelat_sel_dilihat' } },
      do: [
        { set: 'pelat_sel_dilihat' },
        n('Satu-satunya pintu di lorong ini yang tidak punya lubang kunci. Di tengahnya, tujuh pelat kuningan sebesar telapak tangan, dan tiap pelat bertulis satu nama dan satu tahun. Kamu mengenali semuanya.'),
        n('Mereka disusun tanpa urutan: tahun 2012, 2017, 2023, 2006, di atas, dan 2020, 2009, 2014 di bawahnya. Pintu ini dikunci oleh sebuah nama, dan nama itu bukan yang kamu hafal.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    ...PELAT_SEL.map(pelat),
    {
      id: 'h_periksa_pelat',
      label: 'Periksa pelat-pelat itu (petunjuk)',
      when: { not: { flag: 'sel_terbuka' } },
      x: 28,
      y: 80,
      w: 36,
      h: 20,
      on: [
        {
          when: { flag: 'ps_petunjuk', gte: 3 },
          do: [n('Kamu memeriksa pelat-pelat itu lagi. Satu-satunya nama yang tidak bercap SELESAI di papan lorong adalah Gunawan Setiadi, 2023.', 'pikiran')],
        },
        {
          when: { flag: 'ps_petunjuk', gte: 2 },
          do: [
            { inc: 'ps_petunjuk' },
            n('Enam nama bercap SELESAI, satu tidak. Pintu ini dibuat untuk satu tamu yang masih "menunggu persetujuan": Gunawan Setiadi, polisi, 2023. Itu pelatnya.', 'pikiran'),
          ],
        },
        {
          when: { flag: 'ps_petunjuk', gte: 1 },
          do: [
            { inc: 'ps_petunjuk' },
            {
              ...n('Papan di ujung lorong memuat tujuh nama yang sama dengan pelat-pelat ini. Enam bercap merah. Pintu sel tidak dibuat untuk yang sudah selesai.', 'pikiran'),
              when: { flag: 'papan_dilihat' },
            },
            {
              ...n('Ada papan di ujung lorong yang belum kamu baca teliti. Nama-nama di papan itu pasti sama dengan nama-nama di pelat ini, dan papan itu pasti memuat sesuatu tentang mereka.', 'pikiran'),
              when: { not: { flag: 'papan_dilihat' } },
            },
          ],
        },
        {
          do: [
            { inc: 'ps_petunjuk' },
            n('Tujuh nama yang sama dengan tujuh baris di buku tamu, tahun-tahunnya sama, tetapi susunannya diacak. Menekan nama yang kamu hafal tidak akan membuka apa-apa. Pintu ini menunggu satu nama yang cocok dengan sesuatu yang kamu lihat di lorong tadi.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_masuk_sel',
      label: 'Masuk ke sel ketujuh',
      when: { flag: 'sel_terbuka' },
      x: 57.5,
      y: 80,
      w: 20,
      h: 20,
      on: [{ do: [{ goto: 'sel_bima' }] }],
    },
    {
      id: 'h_mundur_sel',
      label: 'Mundur ke lorong',
      x: 82,
      y: 80,
      w: 26,
      h: 20,
      on: [{ do: [{ goto: 'lorong_bawah' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Sel Bima
// ---------------------------------------------------------------------------------------------
const selBima = {
  id: 'sel_bima',
  title: 'Sel Ketujuh',
  art: 'sel_bima',
  variants: [
    { when: { flag: 'bima_naik' }, state: { bima: false } },
    { when: { flag: 'bima_hilang' }, state: { bima: false, backDoorAjar: true } },
  ],
  description: [
    { text: 'Sel beton sempit dengan satu bohlam, ranjang lipat, rak kecil, goresan di dinding, dan pintu logam kecil di dinding belakang.' },
    { when: { flag: 'bima_hilang' }, text: 'Sel itu kosong, dan pintu logam kecil di dinding belakang terbuka sedikit.' },
    { when: { flag: 'bima_naik' }, text: 'Sel itu kosong sejak Bima kamu bawa naik.' },
  ],
  hotspots: [
    {
      id: 'h_bima',
      label: 'Bima',
      when: { all: [{ not: { flag: 'bima_naik' } }, { not: { flag: 'bima_hilang' } }] },
      x: 62,
      y: 52,
      w: 22,
      h: 50,
      on: [{ do: [{ say: 'bima_bab5' }] }],
    },
    {
      id: 'h_nampan',
      label: 'Nampan makanan',
      x: 22,
      y: 74,
      w: 18,
      h: 22,
      on: [
        {
          when: { flag: 'nampan_dilihat' },
          do: [n('Nampan di rak kecil itu: nasi, tempe goreng, dan teh dalam gelas plastik. Masih hangat. Tidak ada yang lewat di lorong dalam waktu lama.')],
        },
        {
          do: [
            { set: 'nampan_dilihat' },
            n('Nampan plastik di atas rak kecil, dengan sepiring nasi, tempe goreng, dan teh dalam gelas plastik. Uapnya masih naik tipis. Masih hangat.'),
            n('Tidak ada yang berjalan di lorong ini sejak kamu turun. Makanan ini datang dari arah lain, dan seseorang yang tahu jadwal makan Bima membawanya baru saja.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_goresan',
      label: 'Goresan di dinding',
      x: 22,
      y: 30,
      w: 20,
      h: 28,
      on: [
        {
          do: [
            n('Goresan paku di dinding beton, dikelompokkan lima-lima. Empat belas yang paling baru, lurus dan rapi: tangan yang masih punya kekuatan untuk menekan.'),
            n('Di bawahnya, jauh lebih banyak, lebih tua dan lebih dangkal. Seseorang pernah menghitung hari di sel ini jauh lebih lama daripada dua minggu. Hitungannya berhenti di tengah kelompok.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_barang_gunawan',
      label: 'Barang di rak',
      x: 86,
      y: 68,
      w: 16,
      h: 24,
      on: [
        {
          do: [
            n('Rak kecil di sisi ranjang, dengan satu lencana polisi yang dilap, jaket yang dilipat, dan beberapa buku murah dengan sampul menguning. G. SETIADI tertulis di kerah jaketnya, dengan spidol, rapi.'),
            n('Sel ini dirawat. Ada rak, ada selimut yang diganti, ada buku. Berbeda dari ceruk-ceruk di lorong yang hanya menyimpan barang. Seseorang diperlakukan berbeda di sini, dan lebih lama, sampai ada yang menutup catatannya.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_pintu_belakang_sel',
      labels: [{ when: { flag: 'bima_hilang' }, text: 'Pintu logam kecil (terbuka sedikit)' }, { text: 'Pintu logam kecil di dinding belakang' }],
      x: 84,
      y: 32,
      w: 14,
      h: 28,
      on: [
        {
          when: { flag: 'bima_hilang' },
          do: [
            { set: 'tahu_poros_belakang' },
            n('Pintu logam kecil itu terbuka sedikit. Di baliknya poros sempit dengan tangga besi yang naik lurus ke dalam gelap, ke arah yang kamu hitung sebagai dinding Kamar 307. Tangga itu berhenti di langit-langit besi yang hanya terbuka dari atas.'),
            n('Seseorang membawa Bima naik lewat sini, hidup atau tidak, dan menutup jalan itu dari atas. Kamu tidak punya cara menyusulnya dari bawah.', 'pikiran'),
          ],
        },
        {
          do: [
            { set: 'tahu_pintu_belakang' },
            n('Pintu logam setinggi pinggang di dinding belakang, dengan engsel yang berminyak dan tanpa gagang di sisi ini. Terkunci dari sebelah sana.'),
            n('Dari situ nampan makanan datang. Kamu mendengarkan dengan telinga di logam, dan di baliknya ada ruang yang sempit dan bergema, naik, bukan lorong datar.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_keluar_sel',
      label: 'Keluar ke lorong',
      x: 48,
      y: 90,
      w: 28,
      h: 14,
      on: [{ do: [{ goto: 'lorong_bawah' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Ruang arsip bawah
// ---------------------------------------------------------------------------------------------
const arsipBawah = {
  id: 'arsip_bawah',
  title: 'Ruang Arsip Bawah',
  art: 'arsip_bawah',
  variants: [
    { when: { has: 'ev_buku_besar' }, state: { ledgerTaken: true } },
    { when: { has: 'ev_bekas_luka' }, state: { boxTaken: true } },
    { when: { flag: 'm5_diambil' }, state: { drawerEmpty: true } },
  ],
  description: [{ text: 'Ruang arsip kecil di ujung lorong: meja dengan buku besar, rak kotak foto, lemari kaset lima laci, dan telepon dinding.' }],
  onEnter: [
    {
      when: { not: { flag: 'intro_arsip_bawah' } },
      do: [
        { set: 'intro_arsip_bawah' },
        n('Pintu arsip tidak dikunci. Ruangan di baliknya kecil dan kering, lebih kering dari lorong. Seseorang masih datang ke sini setiap hari: lampunya tidak berdebu, kursinya digeser.'),
        n('Satu meja kerja dengan buku besar bersampul hitam, satu rak penuh kotak foto, satu lemari kaset bertulis M.W., dan satu telepon dinding. Ini bukan gudang. Ini kantor.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_buku_besar',
      label: 'Buku besar di atas meja',
      x: 30,
      y: 62,
      w: 22,
      h: 24,
      on: [
        {
          when: { has: 'ev_buku_besar' },
          do: [n('Buku besar yang sama: tujuh nama dan uangnya, dan satu baris Maret 2004 yang tidak ingin kamu baca dua kali.')],
        },
        {
          do: [
            { set: 'tahu_kusnadi_kurir' },
            n('Buku besar bersampul hitam, diisi dengan satu tangan yang tegas, sama dengan tulisan di tanda tangan di surat-surat lama. Tujuh nama yang kamu kenal ada di dalamnya, masing-masing dengan angka biaya dan satu kata di sampingnya: selesai. Kecuali yang terakhir: menunggu persetujuan.'),
            n('Wiryo Kusnadi tercatat bukan hanya sebagai tamu. Sejak 2009: kurir kecil. 2014: "ingin keluar, tidak diizinkan." Kakek Dimas bukan hanya orang yang hilang. Ia ikut sebelum ia hilang.', 'pikiran'),
            n('Maret 2004: biaya pemakaman atas nama "Ratna", dibayar tunai. Di bawahnya, jasa seorang perawat "S." untuk luka robek di wajah seorang perempuan muda. Mulai Mei 2004, gaji "Ratna" dibayar tiap bulan, dengan tanda terima ditandatangani huruf g berekor panjang.'),
            n('Kamu mencatat apa yang tertulis, bukan artinya. Artinya belum bisa kamu pastikan dari satu buku.', 'pikiran'),
            { evidence: 'ev_buku_besar' },
            { note: 'note_buku_besar' },
            { note: 'note_kusnadi_kurir' },
          ],
        },
      ],
    },
    {
      id: 'h_kotak_foto',
      label: 'Rak kotak foto pegawai',
      x: 16,
      y: 28,
      w: 20,
      h: 26,
      on: [
        {
          when: { has: 'ev_bekas_luka' },
          do: [n('Kartu pegawai Ratna 2003 sudah di sakumu. Kotak-kotak lain berisi kartu pegawai yang sama, tahun demi tahun, tanpa yang lebih baru dari 2004.')],
        },
        {
          do: [
            n('Rak kotak foto pegawai hotel, disusun menurut tahun. Kamu mencari satu nama, dan menemukannya di kotak 2003: kartu pegawai berfoto pas, selebar prangko, bertuliskan RATNA, RESEPSIONIS.'),
            n('Perempuan muda, rambut disanggul, tersenyum tipis. Wajahnya bersih. Tidak ada garis luka di pelipis atau rahang. Kamu memikirkan garis tipis yang memutih di wajah Bu Ratna sekarang, hampir tersembunyi di balik rambutnya.'),
            n('Foto sebelum, ingatan sesudah. Kamu tidak punya foto Bu Ratna sekarang, hanya penglihatanmu, dan itu tidak cukup untuk menyimpulkan apa pun.', 'pikiran'),
            { evidence: 'ev_bekas_luka' },
            { note: 'note_foto_ratna' },
          ],
        },
      ],
    },
    {
      id: 'h_lemari_tape',
      labels: [{ when: { flag: 'm5_diambil' }, text: 'Lemari kaset (laci kelima kosong)' }, { text: 'Lemari kaset lima laci' }],
      x: 70,
      y: 48,
      w: 26,
      h: 56,
      on: [
        {
          when: { flag: 'm5_diambil' },
          do: [n('Laci kelima kosong. Di dasarnya ada cetakan persegi bersih di debu, bekas kotak kaset yang baru kamu ambil.')],
        },
        // Bab 6, jalur bawa_naik: Bima membukakan laci bersamamu, jadi tidak ada yang menghilang (story/bab6/sequences.js).
        {
          when: { all: [{ chapter: { gte: 6 } }, { flag: 'bima_naik' }, { flag: 'punya_kunci_laci' }] },
          do: [
            { set: 'm5_diambil' },
            n('Kunci kecil dari leher Bima masuk ke lubang laci kelima dan berputar tanpa suara. Empat laci lain berisi kaset kosong dan pita cadangan. Laci kelima hanya berisi satu kaset di kotaknya yang baru.'),
            n('Labelnya ditulis dengan huruf yang sama seperti lima kaset di rak Maya: M.W. 5, SALINAN. Pitanya kusut dan sebagian putus, disambung kasar dengan selotip. Tidak ada dek di ruangan ini. Kamu harus memutarnya di tempat lain.'),
            { ...n('Kaset M.W. 5 yang asli ada di tasmu, tidak pernah kamu putar. Yang ini bukan kaset yang sama. Dua kaset berlabel sama, dan salah satunya sudah diubah.', 'pikiran'), when: { all: [{ flag: 'punya_salinan' }, { not: { flag: 'm5_asli_didengar' } }] } },
            { ...n('Kaset M.W. 5 yang asli ada di tasmu, dan kamu sudah mendengarnya sampai habis. Yang ini bukan kaset yang sama. Dua kaset berlabel sama, dan salah satunya sudah diubah.', 'pikiran'), when: { flag: 'm5_asli_didengar' } },
            { ...n('Kaset M.W. 5 yang asli ada di tas kain Bu Ratna, di brankasnya, sejak kamu menyerahkannya. Satu-satunya M.W. 5 yang bisa kamu putar sekarang adalah yang ini, dan ia rusak.', 'pikiran'), when: { not: { flag: 'punya_salinan' } } },
            { evidence: 'ev_kaset_m5_rusak' },
            { note: 'note_kaset_m5' },
            { sequence: 'kembali_naik_bersama' },
          ],
        },
        {
          when: { flag: 'punya_kunci_laci' },
          do: [
            { set: 'm5_diambil' },
            n('Kunci kecil dari tali Bima masuk ke lubang laci kelima dan berputar tanpa suara. Empat laci lain berisi kaset kosong dan pita cadangan. Laci kelima hanya berisi satu kaset di kotaknya yang baru.'),
            n('Labelnya ditulis dengan huruf yang sama seperti lima kaset di rak Maya: M.W. 5, SALINAN. Pitanya kusut dan sebagian putus, disambung kasar dengan selotip. Tidak ada dek di ruangan ini. Kamu tidak bisa mendengarnya sekarang.'),
            { ...n('Kaset M.W. 5 yang asli ada di tasmu, tidak pernah kamu putar. Yang ini bukan kaset yang sama. Dua kaset berlabel sama, dan salah satunya sudah diubah.', 'pikiran'), when: { flag: 'punya_salinan' } },
            { ...n('Kaset M.W. 5 yang asli ada di tas kain Bu Ratna, di brankasnya, sejak kamu menyerahkannya. Satu-satunya M.W. 5 yang bisa kamu putar sekarang adalah yang ini, dan ia rusak.', 'pikiran'), when: { not: { flag: 'punya_salinan' } } },
            { evidence: 'ev_kaset_m5_rusak' },
            { note: 'note_kaset_m5' },
            { sequence: 'bima_hilang_seq' },
          ],
        },
        {
          when: { flag: 'rekaman_disebut' },
          do: [n('Lemari besi dengan lima laci berlabel M.W. 1 sampai M.W. 5. Laci kelima punya lubang kunci kecil dan tertutup. Kuncinya ada di leher Bima.')],
        },
        {
          do: [n('Lemari besi dengan lima laci, berlabel M.W. 1 sampai M.W. 5. Laci kelima punya lubang kunci kecil dan tertutup rapat. Kamu tidak punya kuncinya.')],
        },
      ],
    },
    {
      id: 'h_telepon_dinding',
      label: 'Telepon dinding bertanda 3',
      x: 46,
      y: 28,
      w: 12.2,
      h: 22,
      on: [
        // Bab 6: telepon itu hanya kedok. Di baliknya ada modem yang mengirim pesan palsu ke Bima.
        {
          when: { all: [{ chapter: { gte: 6 } }, { has: 'ev_jalur_tiga' }] },
          do: [n('Telepon hitam bertanda 3 dengan rongga di dinding di belakangnya. Modemnya masih di tempatnya, lampu kecilnya berkedip hijau sekali tiap beberapa detik, seperti orang yang menunggu dihubungi.')],
        },
        {
          when: { chapter: { gte: 6 } },
          do: [
            { set: 'telepon_bawah_dicoba' },
            n('Kamu tidak mengangkat gagangnya kali ini. Kamu menggeser telepon itu dari dinding. Hanya dua sekrup yang menahannya, dan di belakangnya ada rongga persegi dengan sebuah kotak hitam kecil: modem, dengan satu lampu hijau berkedip pelan.'),
            n('Di dalam modem itu ada kartu SIM dengan label pensil: nomor lamamu, nomor yang kamu putus dua tahun lalu. Layar kecilnya mencatat satu pesan keluar ke nomor Bima pada tanggal 3 bulan ini, dan satu panggilan masuk dari nomor Bima pada tanggal 8 yang tidak diangkat.'),
            n('Kabelnya tidak turun ke papan PABX. Ia naik lurus ke langit-langit, ke arah kantor pengelola, dan di tutup kotaknya ada stiker bertulisan tangan ringkas: J3, PENGELOLA.', 'pikiran'),
            n('Pesan "dari Nara" tidak dikirim dari ponselmu. Dari sini.', 'pikiran'),
            { evidence: 'ev_jalur_tiga' },
            { note: 'note_jalur_tiga' },
          ],
        },
        {
          do: [
            { set: 'telepon_bawah_dicoba' },
            n('Telepon hitam bergagang dengan satu tanda di bawahnya, ditulis pensil: 3. Papan PABX di atas tidak punya jalur berlabel 3.'),
            n('Kamu mengangkat gagangnya. Tidak ada nada sambung, hanya nada putus yang panjang, rata, dan terlalu tenang, seperti nada orang yang sudah menunggumu menyentuhnya.', 'suara'),
            { note: 'note_telepon_bawah' },
          ],
        },
      ],
    },
    {
      id: 'h_keluar_arsip',
      label: 'Keluar ke lorong',
      x: 50,
      y: 90,
      w: 28,
      h: 14,
      on: [{ do: [{ goto: 'lorong_bawah' }] }],
    },
  ],
};

export const bab5Rooms = {
  pintu_bawah: pintuBawah,
  lorong_bawah: lorongBawah,
  pintu_sel: pintuSel,
  sel_bima: selBima,
  arsip_bawah: arsipBawah,
};
