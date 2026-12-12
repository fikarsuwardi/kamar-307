/*
 * Dialog Bab 1. Bentuk data: lihat src/core/dialogue.js.
 *
 * Keputusan pemain Bab 1: cara menghadapi Dimas. Hasilnya disimpan di flag `keputusan_dimas`
 * ('sabar' atau 'ancam') dan dipakai lagi di Bab 4.
 */

const PILIHAN_DIMAS = [
  {
    id: 'tegas',
    text: 'Saya tidak menanyakan kamar lain. Saya minta 307.',
    goto: 'tegas',
  },
  {
    id: 'tanya',
    text: 'Perbaikan apa? Tidak ada tanda atau garis polisi apa pun di lantai tiga.',
    goto: 'perbaikan',
    once: true,
  },
  {
    id: 'bima',
    text: 'Adik saya menginap di kamar itu dua minggu lalu. Namanya Bima Prameswari.',
    goto: 'bima',
    once: true,
  },
];

export const dimasCheckin = {
  id: 'dimas_checkin',
  start: 'salam',
  onEnd: [{ set: 'dialog_dimas_selesai' }],
  nodes: {
    salam: {
      lines: [
        { who: 'narator', text: 'Meja resepsionis. Seorang pemuda berseragam berdiri terlalu tegak. Papan namanya: DIMAS.' },
        { who: 'dimas', text: 'Selamat malam, Bu. Check-in? Kami masih punya beberapa kamar kosong di lantai dua.' },
      ],
      options: [{ id: 'minta307', text: 'Kamar 307.', goto: 'tolak' }],
    },

    tolak: {
      lines: [
        { who: 'narator', text: 'Senyumnya tidak berubah. Matanya bergeser sekilas ke jam dinding di belakangmu, lalu kembali.' },
        { who: 'dimas', text: 'Kamar 307 sedang dalam perbaikan, Bu. Saya bisa tawarkan 305, atau 412 yang lebih tenang.' },
      ],
      options: PILIHAN_DIMAS,
    },

    pilihan: {
      effects: [{ note: 'note_prosedur_sebelas', when: { flag: 'dimas_prosedur_bocor' } }],
      options: PILIHAN_DIMAS,
    },

    perbaikan: {
      lines: [
        { who: 'dimas', text: 'Tidak semua perbaikan perlu tanda, Bu.' },
        { who: 'nara', text: 'Sekarang hampir tengah malam. Perbaikan macam apa yang dikerjakan tanpa tukang?' },
        { who: 'dimas', text: 'Bukan begitu. Kamar 307 memang tidak disewakan setelah pukul sebelas. Perintah manajemen, saya hanya...' },
        { who: 'narator', text: 'Ia berhenti. Terlambat. Kalimat itu sudah sampai ke telingamu.' },
      ],
      effects: [{ set: 'dimas_gugup' }, { set: 'dimas_prosedur_bocor' }],
      next: 'pilihan',
    },

    bima: {
      lines: [
        { who: 'narator', text: 'Dimas berhenti bergerak. Hanya lampu meja yang berdengung.' },
        { who: 'dimas', text: 'Saya tidak hafal semua tamu, Bu.' },
        { who: 'nara', text: 'Tujuh orang menginap di kamar itu lalu hilang. Adik saya menginap di sana juga. Kamu hafal, Dimas.' },
        { who: 'dimas', text: 'Bima Prameswari. Tanggal 9, check-out pukul 02.40. Beliau sudah pergi, Bu. Lihat saja registernya.' },
        { who: 'narator', text: 'Ia mendorong buku register sedikit ke arahmu. Terlalu cepat, seperti jawaban yang sudah disiapkan.' },
      ],
      effects: [{ set: 'dimas_tahu_bima' }],
      next: 'pilihan',
    },

    tegas: {
      lines: [
        { who: 'nara', text: 'Detektif Nara Prameswari. Ini surat tugas. Saya akan masuk ke kamar itu malam ini, dengan atau tanpa bantuanmu.' },
        { who: 'dimas', text: 'Surat tugas tidak berlaku untuk perintah manajemen, Bu. Saya harus menelepon Bu Ratna dulu.' },
      ],
      options: [
        { id: 'tunggu', text: 'Telepon dia. Saya tunggu.', goto: 'telepon' },
        {
          id: 'ancam',
          text: 'Tidak perlu. Kuncinya sekarang, atau besok pagi seluruh hotel ini jadi lokasi penyelidikan.',
          goto: 'menyerah_ancam',
        },
      ],
    },

    telepon: {
      lines: [
        { who: 'narator', text: 'Gagang telepon di telinganya. Nada sambungnya terdengar sampai ke tempatmu berdiri. Sepuluh dering. Tidak ada yang mengangkat.' },
        { who: 'dimas', text: '...Bu Ratna tidak menjawab.' },
        { who: 'narator', text: 'Ia menutup telepon pelan-pelan, seperti orang yang baru kalah taruhan.' },
      ],
      effects: [{ set: 'keputusan_dimas', to: 'sabar' }],
      next: 'beri_kunci',
    },

    menyerah_ancam: {
      lines: [
        { who: 'narator', text: 'Warna di wajah Dimas turun seperti air dari gelas yang retak.' },
        { who: 'dimas', text: 'Baik. Baik, Bu.' },
      ],
      effects: [{ set: 'keputusan_dimas', to: 'ancam' }],
      next: 'beri_kunci',
    },

    beri_kunci: {
      lines: [
        { who: 'narator', text: 'Ia mengambil kunci kuningan dari kait nomor 307. Tag-nya terasa dingin waktu jatuh ke telapak tanganmu.' },
        { who: 'dimas', text: 'Saya sudah memperingatkan. Kalau malam ini Ibu mendengar sesuatu dari dalam dinding, jangan dijawab.' },
        { who: 'nara', text: 'Mendengar apa?' },
        { who: 'dimas', text: 'Pintunya bisa dikunci dari dalam, Bu. Pakai itu.' },
      ],
      effects: [{ set: 'punya_kunci_307' }, { set: 'izin_naik' }],
    },
  },
};

export const dimasLagi = {
  id: 'dimas_lagi',
  start: 'halo',
  nodes: {
    halo: {
      lines: [{ who: 'dimas', text: 'Ada yang bisa saya bantu lagi, Bu?' }],
      options: [
        { id: 'ratna', text: 'Di mana Bu Ratna?', goto: 'ratna', once: true },
        { id: 'tidak', text: 'Tidak. Terima kasih.', end: true },
      ],
    },
    ratna: {
      lines: [
        { who: 'dimas', text: 'Beliau tinggal di paviliun belakang. Biasanya tidak keluar sebelum subuh.' },
        { who: 'dimas', text: 'Tolong jangan membangunkannya. Beliau tidak suka kalau ada yang bertanya tentang Kamar 307.' },
      ],
      next: 'halo',
    },
  },
};

export const bab1Dialogues = {
  dimas_checkin: dimasCheckin,
  dimas_lagi: dimasLagi,
};
