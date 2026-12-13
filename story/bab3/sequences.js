/*
 * Urutan berwaktu Bab 3. Bentuk: lihat story/bab1/sequences.js (tiap langkah { at: ms, do: [efek] }).
 *
 * panel_terbuka: paku ketujuh pada pelat menahan. Waktu langkah dikunci oleh tes (test/bab3.flow.test.js):
 *
 *      0 ms   hening 2,8 detik, semua suara mati (peristiwa `hening_sebelum_panel`)
 *   2800 ms   dinding bergeser (peristiwa `dinding_bergeser`, sekitar 3,6 detik)
 *   6900 ms   dinding terbuka permanen, lorong mulai berkedip, kembali ke Kamar 307
 *
 * serahkan_kaset dan salin_kaset: akibat keputusan Bab 3 (flag `keputusan_salinan`). Keduanya mengakhiri
 * dengan flag `ratna_pergi`. Hanya "salin" yang memberi `ev_kaset_master` dan flag `punya_salinan`
 * (master itulah yang menjadi `clearedBy` bagi `ev_suara_berubah` dari Bab 2). Keputusan ini dipakai
 * lagi di Bab 6 ("Kamu yang membuka pintu itu").
 *
 * salin_kaset: Nara menyalin master M.W. 1 di dek Maya, sementara Bu Ratna menunggu di luar ruangan.
 *
 *      0 ms   Bu Ratna mundur ke luar, Nara masuk ke ruang rekam dan memasang master
 *   2400 ms   pita berputar, Maya menjawab ayahnya (sekitar 5 detik)
 *   8600 ms   salinan selesai, bukti masuk
 *  12200 ms   Nara kembali ke Kamar 307, Bu Ratna menutup percakapan dan pergi
 *
 * Jika dilewati, efek non-audio tetap dijalankan (flag, bukti, catatan) dan suara dihentikan.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

export const bab3Sequences = {
  panel_terbuka: {
    id: 'panel_terbuka',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'hening_sebelum_panel' },
          n('Hujan berhenti. Bukan reda: berhenti, seolah seseorang menutup pintu di antara kamu dan langit. Jam di lobi, yang tidak pernah kamu dengar dari sini, ikut diam.', 'suara'),
        ],
      },
      {
        at: 2800,
        do: [
          { audio: 'dinding_bergeser' },
          n('Dinding di belakang ranjang bergetar, lalu bergeser ke samping, pelan dan berat, seperti pintu yang tidak dibuka selama dua puluh dua tahun.', 'suara'),
        ],
      },
      {
        at: 6900,
        do: [
          { time: '04.12' },
          { set: 'dinding_terbuka' },
          { note: 'note_hotel_berubah' },
          { goto: 'kamar_307' },
          n('Di belakang ranjang ada lubang segi empat setinggi bahu dan lebar dua langkah. Cahaya kuning keluar dari dalamnya, dan di luar pintu kamar, lampu lorong berkedip tidak teratur.'),
          n('Dinding itu tidak bergerak lagi. Kamu tahu, tanpa perlu mencobanya, bahwa ia tidak akan menutup.', 'pikiran'),
        ],
      },
    ],
  },

  serahkan_kaset: {
    id: 'serahkan_kaset',
    steps: [
      {
        at: 0,
        do: [
          { time: '04.41' },
          n('Kamu memotret setiap label dan setiap halaman buku catatan dengan ponselmu. Isi pita tidak bisa dipotret, tetapi kamu memotret apa yang bisa.'),
          n('Lalu kamu masuk lagi, memasukkan semua kaset dan buku catatan ke tas kain Bu Ratna, dan menutupnya sendiri.'),
        ],
      },
      {
        at: 3600,
        do: [
          { audio: 'ratna_pergi' },
          n('Bu Ratna menerima tas itu tanpa melihat ke dalam. "Terima kasih, Bu. Ibu membuat keputusan yang berat dan benar. Tidurlah sebentar. Hari hampir pagi."', 'aksi'),
          n('Langkahnya menjauh di lorong, dan kunci-kunci di pinggangnya berdenting sepanjang jalan.', 'suara'),
        ],
      },
      {
        at: 8200,
        do: [
          { set: 'ratna_pergi' },
          { note: 'note_ratna_tahu' },
          { note: 'note_serahkan' },
          n('Rak kaset di balik dinding kosong, hanya debu bekas kaset. Kalau Bu Ratna jujur, semua ini aman. Kalau tidak, tidak ada yang tersisa selain fotomu.', 'pikiran'),
        ],
      },
    ],
  },

  salin_kaset: {
    id: 'salin_kaset',
    steps: [
      {
        at: 0,
        do: [
          { time: '04.31' },
          { goto: 'ruang_rekam' },
          n('"Saya tunggu di luar, Bu. Jangan terlalu lama." Bu Ratna mundur ke ambang pintu kamar dan berdiri membelakangi lubang dinding, seperti orang yang sengaja tidak mau melihat.'),
          n('Kamu masuk lagi. Di meja kerja Maya kamu memasang M.W. 1 di dek kiri dan kaset kosong dari laci di dek kanan.'),
        ],
      },
      {
        at: 2400,
        do: [
          { audio: 'nara_salin_master' },
          n('Kamu menekan REC dan PLAY bersamaan. Roda pita berputar, dan dari speaker kecil di dek, suara yang sama dengan rekaman di arsip mulai bicara.', 'suara'),
        ],
      },
      {
        at: 8600,
        do: [
          { set: 'punya_salinan' },
          { evidence: 'ev_kaset_master' },
          { note: 'note_salin' },
          n('Di akhir pita, Maya menjawab ayahnya dengan suaranya sendiri, sampai selesai. Tidak ada suara lain. Tidak ada sambungan.'),
          { ...n('Kaset yang macet di arsip tidak akan pernah memberimu sisa pitanya. Master ini memberimu semuanya, dari desis pertama sampai klik terakhir.'), when: { flag: 'pita_macet' } },
          { ...n('Kali ini kamu mengawasi jam ponselmu sepanjang pita. Tidak ada menit yang hilang, dan tidak ada ujung yang terpotong.'), when: { flag: 'pita_terpotong' } },
          n('Kaset di arsip tidak berbunyi seperti ini. Seseorang mengganti bagian terakhirnya. Siapa, dan kapan, tidak ada di pita ini.', 'pikiran'),
          n('M.W. 2 sampai M.W. 5 kamu masukkan ke tas tanpa memutarnya. Satu malam tidak cukup untuk mendengar semuanya, dan kamu tahu, tanpa tahu dari mana, bahwa salah satunya adalah yang paling akhir.', 'pikiran'),
        ],
      },
      {
        at: 12200,
        do: [
          { time: '04.58' },
          { goto: 'kamar_307' },
          { audio: 'ratna_pergi' },
          { set: 'ratna_pergi' },
          { note: 'note_ratna_tahu' },
          n('Bu Ratna melihat tasmu yang penuh, dan tidak bertanya apa isinya. "Salinan itu sekarang menjadi masalah Ibu juga, bukan hanya masalah hotel. Selamat pagi, Bu Nara."', 'aksi'),
          n('Ia pergi dan menutup pintu kamar dengan pelan, tanpa menguncinya.', 'suara'),
        ],
      },
    ],
  },
};
