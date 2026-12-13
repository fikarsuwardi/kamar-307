/*
 * Urutan berwaktu Bab 2. Bentuk: lihat story/bab1/sequences.js (tiap langkah { at: ms, do: [efek] }).
 *
 * putar_rekaman: Nara memutar kaset "M.W. 1". Waktu langkah dihitung dari rencana ucapan
 * (audio/phonemes.js) dan dikunci oleh tes (test/bab2.flow.test.js):
 *
 *      0 ms   pita berputar, Maya berbisik "Jangan percaya resepsionis." (selesai sekitar 3,4 detik)
 *   4200 ms   percakapan Pak Arya dan Maya (selesai sekitar 22,4 detik)
 *  23100 ms   keheningan mendadak 2,5 detik, hanya desis pita (selesai 25,6 detik)
 *  25600 ms   Maya mulai menjawab, lalu suaranya berganti suara Nara (selesai sekitar 29,6 detik)
 *  30200 ms   bukti masuk, dialog keputusan: hentikan atau biarkan
 *
 * Jika dilewati, efek non-audio tetap dijalankan (bukti, flag, dialog keputusan) dan suara dihentikan.
 *
 * rekaman_hentikan dan rekaman_biarkan: akibat keputusan. Keduanya mengakhiri dengan flag `rekaman_selesai`
 * dan `lorong_memanjang` (perubahan nyata pada hotel). Hanya "biarkan" yang membuang tiga belas menit dan
 * memberi `ev_ujung_pita` serta flag `nara_goyah` dan `pita_terpotong`. Hanya "hentikan" yang meninggalkan
 * flag `pita_macet` (sisa pita masih di pemutar). Ketiganya dipakai bab-bab berikutnya.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

export const bab2Sequences = {
  putar_rekaman: {
    id: 'putar_rekaman',
    steps: [
      {
        at: 0,
        do: [{ time: '03.31' }, { audio: 'nara_putar_rekaman' }, n('Kamu menekan PLAY. Roda pita berputar dengan bunyi yang terlalu keras untuk ruangan sekecil ini.')],
      },
      {
        at: 4200,
        do: [
          { audio: 'rekaman_percakapan' },
          n('Dua suara di kamar yang sama, dua puluh dua tahun yang lalu. Seorang perempuan muda. Seorang pria yang terbiasa dituruti.', 'suara'),
        ],
      },
      {
        at: 23100,
        do: [{ audio: 'hening_rekaman_berubah' }, n('Percakapan berhenti di tengah. Desis pita, dan hotel di sekelilingmu ikut diam.', 'suara')],
      },
      { at: 25600, do: [{ audio: 'rekaman_suara_berubah' }] },
      {
        at: 30200,
        do: [
          n('Maya mulai menjawab. Lalu, di tengah kalimat, suaranya diganti oleh suara yang kamu kenal dengan sangat baik.', 'suara'),
          n('Suaramu.', 'pikiran'),
          { set: 'rekaman_diputar' },
          { evidence: 'ev_rekaman_pertama' },
          { evidence: 'ev_suara_berubah' },
          { note: 'note_suara_nara' },
          { note: 'note_jangan_percaya_resepsionis' },
          { say: 'keputusan_rekaman' },
        ],
      },
    ],
  },

  rekaman_hentikan: {
    id: 'rekaman_hentikan',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'pita_dihentikan' },
          { time: '03.34' },
          n('Kamu menekan STOP. Pitanya berhenti dengan klik yang terlalu keras di ruangan sehening itu.'),
          n('Tombolnya macet setelah ditekan. Kasetnya tertahan di dalam, dan sisa pitanya tetap di sana, tidak terdengar.'),
        ],
      },
      {
        at: 3200,
        do: [{ audio: 'pita_berputar_mundur' }, n('Dari dalam dinding di belakang rak, sesuatu berputar mundur pelan. Kamu tidak menyentuh apa pun.', 'suara')],
      },
      {
        at: 7200,
        do: [
          { set: 'rekaman_selesai' },
          { set: 'pita_macet' },
          { set: 'lorong_memanjang' },
          { note: 'note_rekaman_dihentikan' },
          n('Napasmu kembali teratur. Ada yang berubah di atas. Kamu belum tahu apa.', 'pikiran'),
        ],
      },
    ],
  },

  rekaman_biarkan: {
    id: 'rekaman_biarkan',
    steps: [
      {
        at: 0,
        do: [{ audio: 'rekaman_lanjutan' }, n('Kamu membiarkan pita itu berputar. Dua suara membisikkan kalimat yang sama, tidak serempak.', 'suara')],
      },
      {
        at: 4200,
        do: [{ audio: 'pita_dipotong' }, n('Pitanya terputus. Bukan habis, bukan kusut: terputus rapi, seperti diiris.', 'suara')],
      },
      {
        at: 6200,
        do: [
          { time: '03.44' },
          { evidence: 'ev_ujung_pita' },
          { set: 'nara_goyah' },
          { set: 'pita_terpotong' },
          n('Angka di penghitung pemutar: 13.00. Layar ponselmu: 03.44. Kamu hanya merasa mendengar beberapa menit.'),
          n('Tiga belas menit hilang dari ingatanmu, dan tidak ada yang bisa kamu tunjuk untuk mengisinya.', 'pikiran'),
        ],
      },
      {
        at: 9400,
        do: [{ audio: 'pita_berputar_mundur' }, n('Dari dalam dinding di belakang rak, sesuatu berputar mundur pelan. Kamu tidak menyentuh apa pun.', 'suara')],
      },
      {
        at: 13400,
        do: [
          { set: 'rekaman_selesai' },
          { set: 'lorong_memanjang' },
          { note: 'note_rekaman_dilanjutkan' },
          n('Ada yang berubah di atas. Kamu belum tahu apa.', 'pikiran'),
        ],
      },
    ],
  },
};
