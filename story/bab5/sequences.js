/*
 * Urutan berwaktu Bab 5. Bentuk: lihat story/bab1/sequences.js (tiap langkah { at: ms, do: [efek] }).
 * Waktu langkah yang tersambung ke audio dikunci oleh tes (test/bab5.flow.test.js).
 *
 * Simpanan di tengah urutan hanya menyimpan keadaan saat itu, bukan langkah yang belum jalan. Karena itu setiap hotspot
 * yang memicu urutan boleh dipicu lagi dengan aman (efeknya flag, pindah ruangan, dan catatan: semuanya idempoten), dan
 * jalur Bu Ratna atau Dimas dibaca dari `keputusan_percaya`, bukan dari flag yang dipasang di tengah urutan.
 *
 * bab5_pembuka: pembuka bab di lobi, pukul 05.52 (peristiwa audio khas bab, `lift_berhenti_lantai_minus` dan
 * `pintu_depan_dikunci`).
 *
 *      0 ms   lift yang sudah mati berhenti di lantai yang tidak ada di panelnya (`lift_berhenti_lantai_minus`)
 *   3800 ms   semua lampu lobi padam, termasuk lampu meja Dimas
 *   5600 ms   kunci diputar dua kali di sisi luar pintu depan (`pintu_depan_dikunci`)
 *   8800 ms   catatan dan arah berikutnya
 *
 * turun_ke_bawah: kedua gembok terbuka, pintu besi ditarik.
 *
 *      0 ms   hening 3 detik (`hening_sebelum_pintu_bawah`), pintu bergerak
 *   3400 ms   pindah ke lorong bawah
 *   5000 ms   napas berat di belakangmu (`nara_dekati_bawah_tanah`)
 *   8200 ms   catatan lorong
 *
 * sel_terbuka_seq: pelat yang benar ditekan, sel ketujuh terbuka dan Bima ditemukan (`nara_temukan_bima`).
 * bawa_bima_naik, bima_beri_kunci, bima_hilang_seq: akibat keputusan `keputusan_bima`.
 *
 * Jika dilewati, efek non-audio tetap dijalankan (flag, bukti, catatan, pindah ruangan) dan suara dihentikan.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

const JALUR_RATNA = { flag: 'keputusan_percaya', is: 'ratna' };
const JALUR_DIMAS = { flag: 'keputusan_percaya', is: 'dimas' };

export const bab5Sequences = {
  bab5_pembuka: {
    id: 'bab5_pembuka',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'lift_berhenti_lantai_minus' },
          n('Pukul 05.52. Lift yang sudah mati sejak subuh tadi berhenti, jauh di bawahmu. Bukan di lantai satu. Ada bunyi pintu logam menggeser terbuka, dan tidak ada lantai di bawah lobi di panel lift itu.', 'suara'),
        ],
      },
      {
        at: 3800,
        do: [n('Lalu semua lampu di lobi padam. Termasuk lampu meja Dimas, satu-satunya yang menyala sepanjang subuh. Hanya sisa cahaya kelabu hujan yang bergerak di kaca jendela.')],
      },
      {
        at: 5600,
        do: [
          { audio: 'pintu_depan_dikunci' },
          n('Dari arah pintu depan, di sisi luar kaca, kunci diputar dua kali. Pelan, tanpa terburu-buru, seperti orang yang menutup toko.', 'suara'),
        ],
      },
      {
        at: 8800,
        do: [
          { set: 'bab5_dimulai' },
          { note: 'note_lobi_gelap' },
          n('Pintu depan terkunci dari luar. Siapa pun yang melakukannya tahu kamu ada di dalam, dan menunggu sampai kamu berada di lobi.', 'pikiran'),
        ],
      },
    ],
  },

  turun_ke_bawah: {
    id: 'turun_ke_bawah',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'hening_sebelum_pintu_bawah' },
          { set: 'pintu_bawah_terbuka' },
          n('Semua suara hilang sebelum pintu bergerak: dengung di dinding, tetes air dari pipa, bahkan napasmu sendiri.', 'suara'),
          n('Pintu besi itu tidak berderit. Seseorang masih meminyaki engselnya, sampai dua minggu lalu atau semalam. Udara dingin berbau tanah basah naik dari bawah.'),
        ],
      },
      {
        at: 3400,
        do: [
          { time: '06.05', when: JALUR_RATNA },
          { time: '06.19', when: JALUR_DIMAS },
          { set: 'masuk_lorong_bawah' },
          { goto: 'lorong_bawah' },
          n('Tangga besi sempit turun ke lorong beton. Satu bohlam di langit-langit menyala, dan kamu tidak tahu siapa yang masih membayar listriknya.'),
        ],
      },
      {
        at: 5000,
        do: [
          { audio: 'nara_dekati_bawah_tanah' },
          { set: 'napas_didengar' },
          n('Napas berat, jelas, tepat di belakang telingamu. Kamu berbalik dan tidak ada siapa pun, hanya tangga yang baru kamu turuni dan pintu besi yang sudah menutup perlahan.', 'suara'),
          { ...n('Bu Ratna masih tertinggal di anak tangga atas. Napas itu lebih dekat daripada langkahnya.', 'pikiran'), when: { flag: 'ratna_ikut' } },
        ],
      },
      {
        at: 8200,
        do: [
          { note: 'note_lorong_bawah' },
          n('Di ujung lorong ada pintu-pintu. Tidak ada yang kamu kenal, kecuali satu hal: lorong ini tidak tampak ditinggalkan.', 'pikiran'),
        ],
      },
    ],
  },

  sel_terbuka_seq: {
    id: 'sel_terbuka_seq',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'sel_dibuka' },
          { set: 'sel_terbuka' },
          n('Pelat itu turun satu klik, lalu pelat-pelat yang lain melenting kembali. Di dalam pintu, palang besi bergeser pelan, berat, dan terlepas.', 'suara'),
        ],
      },
      {
        at: 1800,
        do: [
          { goto: 'sel_bima' },
          { note: 'note_pelat_sel' },
          n('Pintu terbuka ke dalam. Lampu sel menyala kuning pucat, dan bau tubuh yang lama tidak terkena udara segar bercampur bau sabun murah.'),
        ],
      },
      {
        at: 3200,
        do: [
          { audio: 'nara_temukan_bima' },
          { set: 'bima_ditemukan' },
          { note: 'note_bima_hidup' },
          n('Di ruangan sebelah, sebuah telepon berdering satu kali, keras, lalu tidak lagi. Tidak ada yang mengangkatnya.', 'suara'),
        ],
      },
      {
        at: 5400,
        do: [n('Seseorang duduk di tepi ranjang lipat dengan siku di lutut. Kamu mengenali caranya duduk sebelum kamu mengenali wajahnya. Ia mengangkat kepala, dan tidak terkejut.')],
      },
    ],
  },

  bima_beri_kunci: {
    id: 'bima_beri_kunci',
    steps: [
      {
        at: 0,
        do: [
          n('Bima melepas tali dari lehernya dan menaruh kunci kecil itu di telapak tanganmu, lalu menutup jarimu di atasnya dengan kedua tangannya. Dingin dan kasar.'),
        ],
      },
      {
        at: 2600,
        do: [
          { set: 'punya_kunci_laci' },
          { note: 'note_kunci_laci' },
          n('"Pergi sekarang, Nara. Kalau kamu cepat, aku tidak akan ke mana-mana." Ia berusaha tersenyum. Itu bukan senyum orang yang yakin.'),
          n('Laci kelima lemari kaset di ruang arsip, di ujung lorong. Kunci itu ringan sekali untuk benda yang menentukan sebanyak ini.', 'pikiran'),
        ],
      },
    ],
  },

  bawa_bima_naik: {
    id: 'bawa_bima_naik',
    steps: [
      {
        at: 0,
        do: [
          { set: 'bima_naik' },
          n('Kamu memapahnya berdiri. Ia ringan sekali, dan kakinya bergetar seperti anak kuda baru. Ia tidak menoleh ke belakang pada sel itu, dan kamu tahu itu bukan karena ia lega.'),
          { ...n('Bu Ratna mendahului kalian menaiki tangga besi dan mendorong pintu di atas tanpa bertanya apa pun, lalu berdiri menyamping supaya kalian lewat.', 'aksi'), when: { flag: 'ratna_ikut' } },
        ],
      },
      {
        at: 3000,
        do: [
          n('Pak Hadi sudah berdiri di anak tangga teratas, menahan pintu besi dengan bahunya. Ia tidak bertanya apa pun. Tangannya yang menahan siku Bima paling lama, lebih lama dari yang perlu.', 'aksi'),
        ],
      },
      {
        at: 6200,
        do: [
          { time: '06.31', when: JALUR_RATNA },
          { time: '06.46', when: JALUR_DIMAS },
          { note: 'note_keputusan_naik' },
          { goto: 'lobi' },
          n('Kamu mendudukkannya di sofa lobi yang gelap. Dimas menyelimutkan jaketnya ke bahu Bima tanpa kata, lalu kembali ke mejanya.'),
          n('Rekaman terakhir masih di laci kelima, di bawah sana. Kamu tidak menyesal. Kamu hanya tahu dua hal tidak bisa kamu bawa sekaligus.', 'pikiran'),
        ],
      },
    ],
  },

  bima_hilang_seq: {
    id: 'bima_hilang_seq',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'bima_dibawa_pergi' },
          n('Laci kelima menutup dengan klik kecil. Dari balik dinding ruang arsip, jauh, ada langkah. Pelan, lebih dari satu orang, dan menjauh ke arah yang berlawanan dari lorong.', 'suara'),
        ],
      },
      {
        at: 4800,
        do: [
          { set: 'bima_hilang' },
          { time: '06.40', when: JALUR_RATNA },
          { time: '06.54', when: JALUR_DIMAS },
          { note: 'note_bima_hilang' },
          { goto: 'sel_bima' },
          n('Kamu berlari. Sel itu terbuka dan kosong. Ranjang lipatnya masih hangat, nampan makanannya tidak tersentuh, dan pintu logam kecil di dinding belakang terbuka sedikit.'),
          n('Kamu tidak mendengar siapa pun lewat di lorong. Kamu mendengar jalan lain.', 'pikiran'),
        ],
      },
    ],
  },
};
