/*
 * Dialog Bab 3. Bentuk data: lihat src/core/dialogue.js.
 *
 * ratna_ruang_rekam   Bu Ratna datang setelah isi ruang rekam diperiksa. Pemain boleh bertanya, lalu mengambil
 *                     keputusan Bab 3 (flag `keputusan_salinan`, 'serahkan' atau 'salin'):
 *                       serahkan  semua isi ruang rekam diserahkan ke Bu Ratna untuk disimpan di brankasnya
 *                       salin     Nara menyimpannya sendiri dan menyalin master M.W. 1 lebih dulu
 *                     Keputusan ini dipakai lagi di Bab 6 ("Kamu yang membuka pintu itu").
 *
 * Yang sengaja tidak dijawab di sini (keputusan 1, 2, 3, 8, 12, dan 13 di docs/story-bible.md): siapa yang
 * membangun ruangan itu disebut hanya sebagai "yang membangunnya", siapa yang menulis label kaset terhapus tidak
 * dijawab, dan Bu Ratna tidak mengaku apa pun tentang malam kematian Maya.
 */

export const ratnaRuangRekam = {
  id: 'ratna_ruang_rekam',
  start: 'datang',
  nodes: {
    datang: {
      lines: [
        {
          who: 'narator',
          text: 'Kamu keluar dari lubang di dinding dengan kaset di tangan, dan seseorang sudah berdiri di ambang pintu kamar.',
        },
        {
          who: 'narator',
          text: 'Perempuan itu berkardigan abu-abu, kunci-kunci bergantung di pinggangnya, dan di bahunya tergantung tas kain besar yang kosong. Rambutnya disanggul rendah. Dari pelipis sampai rahang ada garis halus bekas luka, hampir tertutup rambut.',
        },
        { who: 'ratna', text: 'Bu Nara. Saya Ratna, yang mengelola hotel ini. Maaf mengganggu.' },
        { who: 'ratna', text: 'Biasanya saya tidak keluar dari paviliun sebelum subuh. Malam ini lantai tiga bergetar sampai ke tempat tidur saya.' },
        { who: 'nara', text: 'Anda tahu ada ruangan di balik dinding itu.' },
        { who: 'ratna', text: 'Saya tahu sejak lama. Saya tidak pernah membukanya.' },
      ],
      next: 'tanya',
    },
    tanya: {
      lines: [{ who: 'ratna', text: 'Tanyakan yang perlu Ibu tanyakan. Saya akan menjawab yang bisa.' }],
      options: [
        { id: 'siapa', text: 'Siapa yang membangun ruangan itu?', goto: 'siapa', once: true },
        {
          id: 'label',
          text: 'Ada kaset berlabel namaku di dalam. Siapa yang menulisnya?',
          goto: 'label',
          once: true,
          when: { has: 'ev_kaset_terhapus' },
        },
        { id: 'kenapa', text: 'Mengapa Anda tidak pernah membukanya?', goto: 'kenapa', once: true },
        {
          id: 'bima',
          text: 'Bima pernah ada di ruangan itu.',
          goto: 'bima',
          once: true,
          when: { has: 'ev_potongan_pita' },
        },
        { id: 'lanjut', text: 'Apa yang Anda inginkan dari saya?', goto: 'tawaran' },
      ],
    },
    siapa: {
      lines: [
        { who: 'ratna', text: 'Saya tidak akan menyebut nama di dekat dinding itu. Mikrofonnya masih menyala, Bu. Kabelnya masih tersambung ke sesuatu.' },
        { who: 'nara', text: 'Ke apa?' },
        { who: 'ratna', text: 'Itu pertanyaan yang akan membuat saya berbohong, atau membuat Ibu tidak bisa tidur.' },
        { who: 'narator', text: 'Ia menatap lubang gelap di dinding itu seperti menatap seseorang yang pernah ia kenal baik.' },
      ],
      next: 'tanya',
    },
    label: {
      lines: [
        { who: 'narator', text: 'Ratna berhenti bicara. Hanya satu napas, tetapi kamu menghitungnya.' },
        { who: 'ratna', text: 'Saya tidak menulis itu.' },
        { who: 'nara', text: 'Saya belum bertanya apakah Anda yang menulisnya.' },
        { who: 'ratna', text: 'Belum. Tetapi itu pertanyaan Ibu berikutnya, dan saya lebih suka menjawabnya lebih dulu.' },
      ],
      next: 'tanya',
    },
    kenapa: {
      lines: [
        { who: 'ratna', text: 'Karena isinya bukan milik saya. Dan karena hotel ini hidup dari pintu-pintu yang tidak dibuka.' },
        { who: 'ratna', text: 'Tetapi Ibu membukanya, dan sekarang pintu itu tidak bisa ditutup lagi. Saya hanya bisa memutuskan siapa yang masuk berikutnya.' },
      ],
      next: 'tanya',
    },
    bima: {
      lines: [
        { who: 'ratna', text: 'Adik Ibu seorang wartawan. Wartawan selalu menemukan pintu.' },
        { who: 'nara', text: 'Kapan ia ke sini?' },
        { who: 'ratna', text: 'Saya tidak tahu, Bu. Register mencatat ia masuk lewat pintu depan dan keluar lewat pintu yang sama. Ibu sudah tahu salah satu dari catatan itu bohong.' },
      ],
      next: 'tanya',
    },
    tawaran: {
      lines: [
        {
          who: 'ratna',
          text: 'Hotel ini tidak aman untuk benda seperti itu. Ada orang yang bekerja di bawah atap ini yang akan membayar berapa pun untuk tahu apa yang Ibu temukan malam ini.',
        },
        {
          who: 'ratna',
          text: 'Brankas di kantor saya punya kunci yang hanya saya pegang. Serahkan semuanya, Bu. Saya akan menjaganya sampai pagi.',
        },
        {
          who: 'narator',
          text: 'Tiga belas menit hilang dari ingatanmu. Kamu tidak lagi yakin ingatanmu lebih bisa dipercaya daripada pita-pita di tanganmu.',
          when: { flag: 'nara_goyah' },
        },
        {
          who: 'narator',
          text: 'Kamu menimbang kaset-kaset dan buku catatan di tanganmu. Kalau ia benar, semua ini aman. Kalau ia salah, semua ini hilang.',
          when: { not: { flag: 'nara_goyah' } },
        },
      ],
      options: [
        {
          id: 'serahkan',
          text: 'Simpan semuanya, Bu Ratna.',
          effects: [{ set: 'keputusan_salinan', to: 'serahkan' }, { sequence: 'serahkan_kaset' }],
          end: true,
        },
        {
          id: 'salin',
          text: 'Saya akan menyimpannya sendiri, dan menyalinnya dulu.',
          effects: [{ set: 'keputusan_salinan', to: 'salin' }, { sequence: 'salin_kaset' }],
          end: true,
        },
      ],
    },
  },
};

export const bab3Dialogues = {
  ratna_ruang_rekam: ratnaRuangRekam,
};
