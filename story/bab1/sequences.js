/*
 * Urutan berwaktu Bab 1. Tiap langkah: { at: ms sejak mulai, do: [efek] }.
 *
 * malam_pertama: Nara menunggu di ranjang sampai pukul 03.13. Hujan berhenti mendadak (keheningan
 * 2,6 detik), tiga ketukan dari dalam dinding, lalu seorang perempuan membaca daftar nama sampai
 * nama Nara. Pembacaan dimulai di 11,8 detik dan berlangsung sekitar 12,9 detik (audio/phonemes.js,
 * planSpeech), nama Nara diucapkan mulai sekitar detik 23,3; tes memastikan langkah akhir jatuh
 * sesudahnya. Jika dilewati, efek non-audio tetap dijalankan sehingga hasil akhirnya sama.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

export const bab1Sequences = {
  malam_pertama: {
    id: 'malam_pertama',
    steps: [
      {
        at: 0,
        do: [{ time: '01.20' }, n('Kamu duduk di tepi ranjang dan menunggu. Hujan, lampu meja, napasmu sendiri.')],
      },
      {
        at: 2400,
        do: [{ time: '02.45' }, n('Jam demi jam lewat tanpa suara yang berarti. Kamu hampir percaya itu pertanda baik.')],
      },
      { at: 4600, do: [{ time: '03.09' }, n('03.09.')] },
      {
        at: 6200,
        do: [
          { audio: 'hening_sebelum_ketukan' },
          n('Hujan berhenti. Bukan reda. Berhenti, seperti ada yang menutup pintu di luar sana.', 'suara'),
        ],
      },
      {
        at: 9000,
        do: [{ time: '03.13' }, { audio: 'dinding_ketukan' }, n('Tok. Tok. Tok. Dari dalam dinding di belakang kepala ranjang.', 'suara')],
      },
      {
        at: 11800,
        do: [
          { audio: 'daftar_nama_dibaca' },
          n('Seorang perempuan mulai membaca. Nama demi nama, pelan, seperti mengabsen kelas yang sudah lama kosong.', 'suara'),
        ],
      },
      { at: 24300, do: [n('Nama terakhir itu namamu.', 'pikiran')] },
      {
        at: 26800,
        do: [
          { set: 'malam1_selesai' },
          { note: 'note_ketukan_dinding' },
          n('Suara itu berhenti tepat setelah namamu. Hujan kembali, seolah tidak pernah berhenti.'),
          n('Di sudut kanan atas dinding, kertas dindingnya mengelupas. Sesuatu terselip di baliknya.'),
        ],
      },
    ],
  },
};
