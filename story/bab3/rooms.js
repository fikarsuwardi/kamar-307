/*
 * Ruangan baru di Bab 3: pelat di dinding (teka-teki membuka dinding) dan ruang rekam di baliknya.
 * Kamar 307 dan lorong lantai 3 diubah di story/bab1/rooms.js lewat cabang `chapter >= 3`.
 * Bentuk data: lihat src/core/scene.js.
 *
 * Teka-teki pelat: tujuh paku tekan, tujuh nama (data/pelat.js). Paku harus ditekan menurut urutan tahun
 * hilangnya tiap orang. Kemajuan disimpan di flag `pelat_langkah` (jumlah paku benar berturut-turut),
 * kesalahan di `pelat_salah`, petunjuk yang sudah diminta di `pelat_petunjuk`. Tidak ada bentuk state baru.
 */
import { BISA_PUTAR_M5 } from '../bab6/objectives.js';
import { PELAT, PELAT_JUMLAH } from '../../data/pelat.js';

const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

// Semua yang harus diperiksa di ruang rekam sebelum Bu Ratna datang.
export const SEMUA_TEMUAN_RUANG_REKAM = [
  'ev_ruang_rekam',
  'ev_catatan_maya',
  'ev_foto_maya_nara',
  'ev_kaset_terhapus',
  'ev_potongan_pita',
  'ev_surat_izin_ruang',
];

// ---------------------------------------------------------------------------------------------
// Pelat di dinding
// ---------------------------------------------------------------------------------------------
function paku(p) {
  const salah = [
    { audio: 'pelat_melenting' },
    { set: 'pelat_langkah', to: 0 },
    { inc: 'pelat_salah' },
    n(`Paku ${p.nama} masuk, lalu semua paku melenting kembali sekaligus dengan bunyi logam. Urutannya salah.`),
    {
      ...n('Kamu mulai hafal rasa jengkelnya. Mungkin ada petunjuk di tepi pelat. Raba saja.', 'pikiran'),
      when: { flag: 'pelat_salah', gte: 2 },
    },
  ];
  const on = [];
  if (p.urut === 1) {
    on.push({
      when: { not: { flag: 'pelat_langkah' } },
      do: [{ audio: 'pelat_ditekan' }, { inc: 'pelat_langkah' }, n(`Klik. Paku ${p.nama} masuk dan menahan.`)],
    });
    // Menekan paku pertama lagi di tengah urutan berarti mulai dari awal, bukan kesalahan.
    on.push({
      when: { flag: 'pelat_langkah', gte: 1 },
      do: [{ audio: 'pelat_melenting' }, { set: 'pelat_langkah', to: 1 }, n(`Kamu mulai lagi dari paku ${p.nama}. Paku yang lain melenting kembali.`)],
    });
  } else if (p.urut < PELAT_JUMLAH) {
    on.push({
      when: { flag: 'pelat_langkah', is: p.urut - 1 },
      do: [{ audio: 'pelat_ditekan' }, { inc: 'pelat_langkah' }, n(`Klik. Paku ${p.nama} masuk dan menahan.`)],
    });
    on.push({ do: salah });
  } else {
    on.push({
      when: { flag: 'pelat_langkah', is: p.urut - 1 },
      do: [
        { audio: 'pelat_ditekan' },
        { inc: 'pelat_langkah' },
        n(`Klik. Paku ${p.nama} masuk, dan ketujuhnya tertahan bersamaan. Di dalam dinding, sesuatu yang berat mulai bergerak.`),
        { sequence: 'panel_terbuka' },
      ],
    });
    on.push({ do: salah });
  }
  return { id: `h_paku_${p.id}`, label: `Paku di samping nama ${p.lengkap}`, x: p.x, y: p.y, w: 16, h: 24, on };
}

const pelatDinding = {
  id: 'pelat_dinding',
  title: 'Pelat di Dinding',
  art: 'pelat_dinding',
  variants: Array.from({ length: PELAT_JUMLAH }, (_, i) => ({ when: { flag: 'pelat_langkah', gte: i + 1 }, state: { pressed: i + 1 } })),
  description: [
    { text: 'Pelat kuningan sebesar telapak tangan, rata dengan dinding. Tujuh paku tekan, tujuh nama.' },
    { when: { flag: 'pelat_langkah', gte: 1 }, text: 'Sebagian paku sudah menahan di dalam.' },
  ],
  onEnter: [
    {
      when: { not: { flag: 'pelat_dilihat' } },
      do: [
        { set: 'pelat_dilihat' },
        n('Kamu mendekatkan wajah ke pelat itu. Tujuh paku tekan berkepala bulat, dan di samping tiap paku, nama yang digoreskan dengan alat yang berbeda-beda: satu dalam dan tegas, satu tipis seperti ditulis dengan jarum.'),
        n('Yang paling tua sudah berkarat. Yang paling baru masih mengilap. Tidak satu pun dari nama-nama ini ada di rekaman Maya tahun 2004. Seseorang menambahkannya kemudian, satu demi satu.', 'pikiran'),
        n('Ini bukan tombol angka. Paku-paku ini pasti harus ditekan dalam urutan tertentu, dan salah satu kesalahan mungkin membuat semuanya melenting kembali.'),
      ],
    },
  ],
  hotspots: [
    ...PELAT.map(paku),
    {
      id: 'h_raba',
      label: 'Raba tepi pelat (petunjuk)',
      x: 50,
      y: 91,
      w: 34,
      h: 14,
      on: [
        {
          when: { flag: 'pelat_petunjuk', gte: 3 },
          do: [
            n('Kamu meraba tepi pelat lagi. Goresan terakhir masih sama: urutannya dari tahun yang paling lama, dan Gunawan di akhir.', 'pikiran'),
          ],
        },
        {
          when: { flag: 'pelat_petunjuk', gte: 2 },
          do: [
            { inc: 'pelat_petunjuk' },
            n('Kamu meraba lebih teliti. Kamu tahu urutannya, tinggal menyusunnya: Hendra, Sulastri, Surya, Wiryo, Lestari, Bambang. Satu nama terakhir tidak pernah dibacakan suara itu, tetapi ada di buku tamu dengan tahun 2023: Gunawan.', 'pikiran'),
          ],
        },
        {
          when: { flag: 'pelat_petunjuk', gte: 1 },
          do: [
            { inc: 'pelat_petunjuk' },
            n('Buku tamu dari ruang arsip ada di panel Bukti (tombol B), lengkap dengan tahun tiap orang menghilang. Suara di dinding membaca menurut tahun itu, dari yang paling lama ke yang paling baru.', 'pikiran'),
          ],
        },
        {
          do: [
            { inc: 'pelat_petunjuk' },
            n('Kamu meraba tepi pelat. Tidak ada tulisan lain, hanya nama-nama itu. Kamu ingat suara perempuan di dinding malam pertama: ia membaca nama-nama ini dan tidak pernah mengacaknya. Urutan itu pasti ada alasannya.', 'pikiran'),
          ],
        },
      ],
    },
    {
      id: 'h_mundur',
      label: 'Mundur dari dinding',
      x: 12,
      y: 91,
      w: 18,
      h: 14,
      on: [{ do: [{ goto: 'kamar_307' }] }],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Ruang rekam
// ---------------------------------------------------------------------------------------------
const SUDAH_PUTUS = { flag: 'keputusan_salinan' };

const ruangRekam = {
  id: 'ruang_rekam',
  title: 'Ruang Rekam',
  art: 'ruang_rekam',
  variants: [
    { when: SUDAH_PUTUS, state: { rackEmpty: true } },
    // Bab 6, jalur cari_rekaman: palka besi di lantai, tepat di atas poros tempat Bima ditahan (story/bab5/rooms.js).
    { when: { all: [{ chapter: { gte: 6 } }, { flag: 'bima_hilang' }] }, state: { hatch: true } },
  ],
  description: [
    {
      when: { not: SUDAH_PUTUS },
      text: 'Ruang sempit di balik dinding. Busa peredam menguning, satu bola lampu, bau kertas dan pita kaset.',
    },
    { when: SUDAH_PUTUS, text: 'Ruang sempit yang sama. Raknya kosong sekarang, dan debunya menyisakan bekas kaset-kaset itu.' },
  ],
  onEnter: [
    {
      when: { all: [{ chapter: { gte: 6 } }, { flag: 'bima_hilang' }, { not: { flag: 'palka_didengar' } }] },
      do: [
        { set: 'palka_didengar' },
        { audio: 'palka_diketuk' },
        n('Dari bawah lantai, tepat di bawah kakimu, ada tiga ketukan pelan, berjarak sama, seperti orang yang menghitung supaya tidak lupa bahwa ia masih di sana.', 'suara'),
        n('Di lantai ruang rekam, di sudut dekat lubang ke Kamar 307, ada pelat besi yang kamu tidak ingat pernah lihat. Debunya baru saja disapu.', 'pikiran'),
      ],
    },
    {
      when: { not: { flag: 'masuk_ruang_rekam' } },
      do: [
        { set: 'masuk_ruang_rekam' },
        { evidence: 'ev_ruang_rekam' },
        n('Kamu melangkah lewat lubang di dinding. Ruangannya sempit, tiga langkah lebar dan lima langkah dalam, dan udaranya berbau kertas, debu, dan pita kaset yang lama disimpan.'),
        n('Dinding-dindingnya dilapisi kotak-kotak busa peredam yang sudah menguning. Satu bola lampu menggantung dari kabel dan sudah menyala. Seseorang masih membayar listriknya.'),
        n('Tidak ada rantai. Tidak ada borgol. Tidak ada tempat untuk menahan siapa pun. Hanya sebuah meja, sebuah rak, sebuah mikrofon, dan tempat duduk untuk satu orang yang ingin mendengarkan.'),
        n('Ini bukan kamar yang dikutuk. Seseorang membangun tempat ini.', 'pikiran'),
      ],
    },
  ],
  hotspots: [
    {
      id: 'h_mikrofon',
      label: 'Mikrofon di lubang dinding',
      x: 50,
      y: 22,
      w: 14,
      h: 24,
      on: [
        {
          when: { flag: 'mikrofon_diperiksa' },
          do: [n('Mikrofon itu masih menghadap ke arah ranjang Kamar 307, dan kabel keduanya masih naik ke dalam dinding.')],
        },
        {
          do: [
            { set: 'mikrofon_diperiksa' },
            n('Sebuah mikrofon kondensor tua terpasang di lubang dinding yang menghadap ke Kamar 307, tepat di balik kepala ranjang. Dari sini, ia mendengar napas siapa pun yang tidur di sana.'),
            n('Kabelnya turun ke dek di meja, lalu bercabang. Satu cabang masuk ke dinding dan naik. Kamu tidak tahu ke mana.'),
            n('Kamar 307 tidak mengutuk siapa pun. Ia disadap.', 'pikiran'),
            { note: 'note_bukan_kutukan' },
          ],
        },
      ],
    },
    {
      id: 'h_rak_kaset',
      label: 'Rak kaset',
      x: 24,
      y: 40,
      w: 22,
      h: 50,
      on: [
        {
          when: { flag: 'keputusan_salinan', is: 'serahkan' },
          do: [n('Rak itu kosong. Bu Ratna sudah membawa semuanya.')],
        },
        {
          when: { flag: 'keputusan_salinan', is: 'salin' },
          do: [n('Rak itu kosong sekarang. Semua kasetnya ada di tasmu.')],
        },
        {
          when: { has: 'ev_kaset_terhapus' },
          do: [
            n('Lima kaset berlabel M.W. 1 sampai M.W. 5 berderet menurut nomor. Di samping rak, di sebuah paku, tergantung satu kaset lain dengan label namamu.'),
          ],
        },
        {
          do: [
            { set: 'kaset_ditemukan' },
            { audio: 'nara_temukan_kaset' },
            n('Rak kayu dengan lima baris sempit. Kaset-kaset berderet menurut nomor di spinenya, dengan tulisan tangan: M.W. 1, M.W. 2, M.W. 3, M.W. 4, M.W. 5. Slot yang keenam kosong dan bersih.'),
            n('M.W. 1 berstempel MASTER dengan tinta merah. Kaset di arsip tadi berlabel sama persis, tanpa stempel itu.'),
            n('Di samping rak, di sebuah paku, tergantung satu kaset lain dengan selotip putih di labelnya. Kamu membacanya dua kali: JANGAN BIARKAN NARA TAHU.'),
            n('Di dalam dinding di belakangmu, sesuatu mulai mengetik. Tuts demi tuts, cepat, lalu berhenti di tengah baris seperti orang yang baru sadar ia tidak sendirian.', 'suara'),
            n('Kamu menahan napas sampai bunyi itu hilang. Tidak ada mesin ketik di ruangan ini.', 'pikiran'),
            n('Pita kaset berlabel namamu bersih dari suara. Bukan kosong dari awal: ia direkam, lalu dihapus dengan sengaja, dari ujung ke ujung.'),
            { evidence: 'ev_kaset_terhapus' },
            { note: 'note_kaset_terhapus' },
          ],
        },
      ],
    },
    {
      id: 'h_foto',
      label: 'Papan foto',
      x: 82,
      y: 24,
      w: 22,
      h: 28,
      on: [
        {
          when: { has: 'ev_foto_maya_nara' },
          do: [n('Papan gabus dengan peniti-peniti kosong. Foto Maya dan anak berkepang dua itu sudah ada di sakumu.')],
        },
        {
          do: [
            n('Papan gabus di dinding kanan, penuh peniti kosong dan satu foto yang masih menempel. Foto berwarna yang sudah memudar: seorang perempuan muda berjongkok sambil memegang perekam kaset kecil, dan di sampingnya anak perempuan berkepang dua yang tertawa lebar sambil menutup satu telinganya.'),
            n('Di belakang mereka tampak lubang di dinding yang kamu lewati tadi, dengan kabel menjuntai. Di balik foto, huruf g berekor panjang yang sama dengan buku catatan: "Maya dan N., Februari 2004. Jangan bilang Ayah."'),
            n('Kamu tidak ingat pernah bertemu Maya. Tetapi kamu mengenali tawa itu, dan caranya menutup satu telinga: kebiasaanmu sampai sekarang.', 'pikiran'),
            n('Kamu memotretnya dengan ponsel, lalu melepas foto itu dari papan dan menyimpannya di saku.'),
            { evidence: 'ev_foto_maya_nara' },
            { note: 'note_foto_maya' },
          ],
        },
      ],
    },
    {
      id: 'h_meja_kerja',
      label: 'Meja kerja dan penyambung pita',
      x: 47,
      y: 66,
      w: 24,
      h: 22,
      on: [
        // Bab 6: dek ini bisa memutar kaset M.W. 5 (satu dari tiga tempat putar, lihat story/bab6/dialogues.js dek_putar).
        { when: { all: [{ chapter: { gte: 6 } }, BISA_PUTAR_M5] }, do: [{ say: 'dek_putar' }] },
        {
          when: { chapter: { gte: 6 } },
          do: [n('Dek dua kaset itu masih menunggu, lampu merahnya padam. Kamu belum punya kaset M.W. 5 yang bisa diputar.')],
        },
        {
          when: { has: 'ev_potongan_pita' },
          do: [n('Dek dua kaset, penyambung pita, dan potongan pita yang sudah kamu baca. Kabel kedua dari mikrofon itu masih masuk ke dalam dinding.')],
        },
        {
          do: [
            n('Meja kerja kayu dengan dek dua kaset, lampu baca, dan di sudutnya sebuah penyambung pita dari logam dengan pisau silet di alurnya.'),
            n('Di alur penyambung terjepit sepotong pita sepanjang telapak tangan, ujungnya dipotong lurus dan bersih. Di selotip yang menahannya ada goresan pensil: sebuah panah yang menunjuk ke bawah, dan huruf B yang ditekan sampai menembus selotip.'),
            {
              ...n('Kamu menyejajarkan ujung pita arsip dari tasmu dengan potongan ini. Goresannya sama persis.'),
              when: { has: 'ev_ujung_pita' },
            },
            {
              ...n('Di arsip, pita M.W. 1 masih tersangkut utuh di pemutar, belum terpotong di bagian yang kamu dengar. Potongan di sini pasti berasal dari bagian lain, atau dari kaset lain.'),
              when: { flag: 'pita_macet' },
            },
            n('Panah ke bawah. B untuk Bima, atau B untuk bawah.', 'pikiran'),
            n('Kamu tidak ingin menyalakan dek itu sebelum tahu ke mana kabel kedua pergi.'),
            { evidence: 'ev_potongan_pita' },
            { note: 'note_panah_ke_bawah' },
          ],
        },
      ],
    },
    {
      id: 'h_buku_catatan',
      label: 'Buku catatan di meja',
      x: 70,
      y: 64,
      w: 14,
      h: 18,
      on: [
        {
          when: { has: 'ev_catatan_maya' },
          do: [n('Buku catatan Maya. Kamu tidak perlu membacanya lagi untuk mengingat satu hal: ia tidak membangun tempat ini untuk membunuh siapa pun.')],
        },
        {
          do: [
            n('Buku tulis bersampul biru di sudut meja, ujung-ujungnya lembek oleh jari. Halaman pertama, dengan tulisan tangan rapi yang huruf g-nya berekor panjang: "Kamar 307, Januari 2004. Ayah tidak boleh tahu ruangan ini ada."'),
            n('Kamu membalik halaman. Maya menarik kabel dari telepon kamar ke dalam dinding. Maya membeli dek bekas dengan uang sakunya. Maya menulis, tiga kali di tiga halaman: "Kumpulkan bukti. Jangan jebak siapa pun."'),
            n('Halaman terakhir yang terisi: "M.W. 1, 13 menit. Kalau sesuatu terjadi padaku, kasetnya ada di sini."'),
            n('Telepon hitam di meja samping ranjang itu, yang hanya mengeluarkan statis. Kabelnya tidak pernah putus. Ia sampai ke sini.', 'pikiran'),
            { evidence: 'ev_catatan_maya' },
            { note: 'note_maya_membangun' },
          ],
        },
      ],
    },
    {
      id: 'h_laci_berkas',
      label: 'Lemari berkas',
      x: 87,
      y: 68,
      w: 16,
      h: 26,
      on: [
        {
          when: { has: 'ev_surat_izin_ruang' },
          do: [n('Lemari besi dengan laci atas yang sudah kosong. Di bawahnya, nota listrik dan kuitansi yang menguning.')],
        },
        {
          do: [
            n('Lemari besi dua laci di sudut. Laci bawah berisi nota listrik dan kuitansi yang menguning. Laci atas hanya berisi satu map berkop hotel, yang paling bersih di seluruh ruangan.'),
            n('Selembar berita acara bercap: peralatan pengawas keamanan tamu dipasang oleh manajemen di dinding sebelah barat Kamar 307, Maret 1998, untuk perlindungan tamu dan hotel. Tanda tangan di bawahnya: Arya Wijayakusuma.'),
            n('Tinta capnya hitam pekat, jauh lebih segar daripada tinta kuitansi yang tertumpuk di bawahnya. Tetapi tinta bisa menipu mata, dan ia bercap resmi.', 'pikiran'),
            { evidence: 'ev_surat_izin_ruang' },
          ],
        },
      ],
    },
    {
      id: 'h_palka_lantai',
      label: 'Palka besi di lantai (digembok dari atas)',
      when: { all: [{ chapter: { gte: 6 } }, { flag: 'bima_hilang' }] },
      x: 22.5,
      y: 88.5,
      w: 15,
      h: 13,
      on: [
        {
          when: { flag: 'palka_diperiksa' },
          do: [{ say: 'bima_palka' }],
        },
        {
          do: [
            { set: 'palka_diperiksa' },
            { note: 'note_palka_lantai' },
            n('Kamu berlutut dan menempelkan telapak tanganmu ke pelat itu. Dingin, dan bergetar sangat halus, seperti ada yang bersandar di sisi lain. Gembok baja baru tergantung di kaitnya, dengan lubang kunci menghadap ke atas.'),
            { say: 'bima_palka' },
          ],
        },
      ],
    },
    {
      id: 'h_keluar_rekam',
      label: 'Lubang kembali ke Kamar 307',
      x: 6,
      y: 78,
      w: 12,
      h: 36,
      on: [
        {
          // Juga bila Bu Ratna sudah datang tetapi keputusan belum diambil (misalnya simpanan lama): panggil ulang dialognya.
          when: { all: [{ has: SEMUA_TEMUAN_RUANG_REKAM }, { not: { flag: 'keputusan_salinan' } }] },
          do: [
            { goto: 'kamar_307' },
            { time: '04.35' },
            n('Dua ketukan sopan di pintu kamar. Sebelum kamu sempat menjawab, pintunya sudah terbuka.'),
            { audio: 'ratna_mengetuk' },
            { set: 'ratna_datang' },
            { say: 'ratna_ruang_rekam' },
          ],
        },
        { do: [{ goto: 'kamar_307' }] },
      ],
    },
  ],
};

export const bab3Rooms = {
  pelat_dinding: pelatDinding,
  ruang_rekam: ruangRekam,
};
