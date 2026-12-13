/*
 * Urutan berwaktu Bab 4. Bentuk: lihat story/bab1/sequences.js (tiap langkah { at: ms, do: [efek] }).
 * Waktu langkah yang tersambung ke audio dikunci oleh tes (test/bab4.flow.test.js).
 *
 * bab4_pembuka: pembuka bab di Kamar 307, pukul 05.06 (peristiwa audio khas bab, `panggilan_terputus`).
 *
 *      0 ms   telepon berdering di kamar yang sangat dekat (peristiwa `panggilan_terputus`, dering sekitar 3,6 detik)
 *   3600 ms   dering terhenti, nada putus panjang dari gagang di mejamu (bagian kedua peristiwa yang sama)
 *   5800 ms   hening 2,2 detik (`hening_sambungan`): dengung di bawah semua suara lain hilang, lift berhenti total
 *   8400 ms   catatan lift dan arah berikutnya
 *
 * putar_pita_pabx: Nara memutar pita jalur 1 di dek perekam.
 *
 *      0 ms   hening 2,2 detik, lalu dek terisi kaset
 *   2400 ms   pita berputar, suara perempuan muda memanggil polisi lalu terputus (peristiwa `rekaman_telepon_2004`)
 *  13000 ms   bukti masuk
 *
 * gembok_terbuka: sandi benar. percaya_ratna dan percaya_dimas: akibat keputusan Bab 4 (flag `keputusan_percaya`).
 *
 * Jika dilewati, efek non-audio tetap dijalankan (flag, bukti, catatan, pindah ruangan) dan suara dihentikan.
 */
const n = (text, kind) => (kind ? { narrate: text, kind } : { narrate: text });

export const bab4Sequences = {
  bab4_pembuka: {
    id: 'bab4_pembuka',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'panggilan_terputus' },
          n('Pukul 05.06. Di sebuah kamar yang sangat dekat, telepon berdering. Satu, dua, tiga kali, sabar dan keras, seperti orang yang yakin ada yang akan mengangkat.', 'suara'),
        ],
      },
      {
        at: 3600,
        do: [n('Dering itu berhenti di tengah. Gagang telepon di meja kamarmu mengeluarkan satu nada panjang, nada orang yang baru saja memutus sambungan.', 'suara')],
      },
      {
        at: 5800,
        do: [
          { audio: 'hening_sambungan' },
          n('Lalu dengung di bawah semua suara lain, yang sepanjang malam kamu kira bagian dari hujan, lenyap. Di bawah sana, lift yang tidak pernah benar-benar rusak berhenti total.', 'suara'),
        ],
      },
      {
        at: 8400,
        do: [
          { set: 'bab4_dimulai' },
          { note: 'note_lift_mati' },
          n('Tangga utama pasti ikut gelap: satu aliran dengan lift. Kalau kamu mau turun, harus ada jalan lain.'),
          n('Dua orang bisa menjelaskan malam Maya meninggal, dan tidak ada yang mau. Dimas ada di lobi. Bu Ratna di kantornya.', 'pikiran'),
        ],
      },
    ],
  },

  putar_pita_pabx: {
    id: 'putar_pita_pabx',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'hening_sambungan' },
          n('Di dek itu masih ada satu kaset, dengan label selotip: P-1 (JALUR 1). Kamu menekan PLAY, dan seluruh ruangan seolah menahan napas bersamamu.'),
        ],
      },
      {
        at: 2400,
        do: [
          { audio: 'rekaman_telepon_2004' },
          n('Roda pita berputar. Desis jalur telepon, dan di bawahnya, jauh, bunyi hujan yang sama dengan hujan malam ini.', 'suara'),
        ],
      },
      {
        at: 13000,
        do: [
          { evidence: 'ev_rekaman_panggilan' },
          { note: 'note_pita_panggilan' },
          n('Suara itu berhenti di tengah kata. Satu klik tajam, lalu nada putus panjang, lalu desis. Kamu menunggu sampai akhir pita, dan tidak ada suara lain.'),
          n('Seorang perempuan muda menyebut dirinya Ratna dan meminta tolong. Telepon itu benar ada, dan ia benar-benar mencoba.', 'pikiran'),
          { ...n('Tiga belas menit yang hilang dari ingatanmu membuatmu mendengarkan tiap detik pita ini dua kali di kepala.'), when: { flag: 'nara_goyah' } },
        ],
      },
    ],
  },

  gembok_terbuka: {
    id: 'gembok_terbuka',
    steps: [
      {
        at: 0,
        do: [
          { audio: 'gembok_terbuka_klik' },
          n('Tombol keempat masuk. Di dalam gembok, sesuatu berputar sekali, berat dan pelan, lalu terlepas dengan satu klik.', 'suara'),
        ],
      },
      {
        at: 1800,
        do: [
          { set: 'utilitas_terbuka' },
          { note: 'note_gembok_utilitas' },
          n('Kamu menarik pintu besi itu. Engselnya tidak berderit. Seseorang masih meminyakinya.'),
          { goto: 'ruang_utilitas' },
        ],
      },
    ],
  },

  percaya_ratna: {
    id: 'percaya_ratna',
    steps: [
      {
        at: 0,
        do: [
          { time: '05.41' },
          n('Bu Ratna memejamkan mata sebentar. "Terima kasih, Bu. Jarang ada yang memilih percaya pada orang yang sudah terlalu lama di tempat ini." Tangannya menepuk kunci di sabuknya, dua kali, seperti kebiasaan lama.', 'aksi'),
        ],
      },
      {
        at: 2800,
        do: [
          n('Dimas menunduk. Ia mengambil papan nama dari laci, menutupnya dengan telapak tangan, lalu duduk menghadap register dan tidak mengangkat kepala lagi. Orang yang tadi kamu dengarkan selama setengah jam kini menunggu kamu menjauh dari mejanya.', 'aksi'),
        ],
      },
      {
        at: 6000,
        do: [
          { set: 'dimas_dingin' },
          { set: 'ratna_beri_akses' },
          { note: 'note_percaya_ratna' },
          n('Di atas sana, tidak ada lagi bunyi lift. Tangga utama tetap gelap. Hotel ini berdiri seperti tadi, dan dua orang di dalamnya memperlakukanmu berbeda dari semenit lalu.', 'pikiran'),
        ],
      },
    ],
  },

  percaya_dimas: {
    id: 'percaya_dimas',
    steps: [
      {
        at: 0,
        do: [
          { time: '05.41' },
          n('Dimas membuka mulut, menutupnya lagi. "Terima kasih, Bu." Suaranya pecah di dua kata terakhir. Ia mengeluarkan kunci kecil dari saku kemejanya dan meletakkannya di depanmu: kunci induk pintu servis, yang biasanya hanya Bu Ratna yang pegang.', 'aksi'),
        ],
      },
      {
        at: 2800,
        do: [
          n('Bu Ratna tidak berkata apa-apa. Ia menatapmu lama sambil menggenggam kunci-kunci di sabuknya. "Baik, Bu." Lalu ia berbalik, dan kamu mendengar pintu kantornya menutup di ujung tangga servis.', 'aksi'),
        ],
      },
      {
        at: 6000,
        do: [
          { set: 'ratna_dingin' },
          { set: 'dimas_beri_kunci' },
          { note: 'note_percaya_dimas' },
          n('Di atas sana, tidak ada lagi bunyi lift. Tangga utama tetap gelap. Hotel ini berdiri seperti tadi, dan dua orang di dalamnya memperlakukanmu berbeda dari semenit lalu.', 'pikiran'),
        ],
      },
    ],
  },
};
