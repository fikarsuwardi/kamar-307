/*
 * Peta peristiwa audio cerita: id peristiwa -> langkah suara.
 * Logika permainan hanya menyebut id (efek `{ audio: 'id' }`); direktur audio yang membaca peta ini.
 * Berisi sembilan peristiwa dari brief, ditambah peristiwa khas per bab (keheningan mendadak dan
 * suara yang tidak pernah dijelaskan). Semua murni data, bisa diuji tanpa Web Audio.
 *
 * Bentuk langkah:
 *   { at?: ms, cue, dir?, dist?, gain?, pitch?, phrases?, speaker?, caption?, ...parameter resep }
 *   { at?: ms, silence: ms, total?: boolean }     keheningan: ambience mati (total = semua suara)
 *   { at?: ms, stop: detik, caption? }              menghentikan (fade) semua suara efek yang sedang berjalan
 *
 * dir: depan, kiri, kanan, belakang, atas, sebelah (ruangan sebelah), dinding, dekat_kiri, dekat_kanan, dekat
 * dist: dekat, sedang, jauh
 * Suara bicara memakai `phrases` (teks yang jadi teks suara, ditampilkan sesuai waktu ucapan).
 * Suara bukan bicara memakai `caption` (deskripsi bunyi, hanya untuk peristiwa cerita).
 */
export const AUDIO_EVENTS = {
  // ----- Dari brief -----
  nara_masuk_307: {
    chapter: 1,
    steps: [{ cue: 'kunci_berputar', dir: 'depan', dist: 'dekat', gain: 0.95, caption: '[Kunci berputar perlahan]' }],
  },
  nara_baca_buku_tamu: {
    chapter: 2,
    steps: [{ at: 900, cue: 'halaman_dibalik', dir: 'belakang', dist: 'dekat', gain: 0.85, caption: '[Halaman dibalik di belakangmu]' }],
  },
  nara_temukan_kaset: {
    chapter: 3,
    steps: [{ at: 600, cue: 'mesin_ketik', dir: 'dinding', dist: 'sedang', gain: 0.8, caption: '[Mesin ketik dari dalam dinding]' }],
  },
  nara_putar_rekaman: {
    chapter: 2,
    steps: [
      // Desis pita (bed 36 detik) menyambung di bawah seluruh rekaman sampai pita dihentikan atau terputus.
      { cue: 'pita_putar', dir: 'dekat', dist: 'dekat', gain: 0.75, bed: 36, caption: '[Roda kaset berputar, pita berdesis]' },
      { at: 900, cue: 'bisik_maya', dir: 'dekat_kiri', dist: 'dekat', gain: 0.9, phrases: ['Jangan percaya resepsionis.'], speaker: 'Maya, berbisik' },
    ],
  },
  nara_dekati_bawah_tanah: {
    chapter: 5,
    steps: [{ cue: 'napas_berat', dir: 'belakang', dist: 'dekat', gain: 0.8, caption: '[Napas berat di belakangmu]' }],
  },
  nara_temukan_bima: {
    chapter: 5,
    steps: [{ at: 400, cue: 'telepon_sekali', dir: 'sebelah', dist: 'sedang', gain: 0.85, caption: '[Telepon berdering satu kali]' }],
  },
  nara_temukan_rekaman_kecil: {
    chapter: 6,
    steps: [
      { at: 300, cue: 'suara_anak', dir: 'atas', dist: 'sedang', gain: 0.85, phrases: ['Kamu yang membuka pintu.'], speaker: 'Suara anak kecil' },
    ],
  },
  nara_hampir_keluar: {
    chapter: 6,
    steps: [{ silence: 6500, total: true }],
  },
  ending_maya: {
    chapter: 6,
    steps: [{ at: 1500, cue: 'suara_maya', dir: 'dekat', dist: 'dekat', gain: 0.9, phrases: ['Sekarang kamu tahu.'], speaker: 'Maya' }],
  },

  // ----- Bab 1: Check-in -----
  hening_sebelum_ketukan: {
    chapter: 1,
    steps: [{ silence: 2600 }],
  },
  dinding_ketukan: {
    chapter: 1,
    steps: [{ cue: 'ketukan_dinding', dir: 'dinding', dist: 'dekat', gain: 0.95, count: 3, caption: '[Tiga ketukan dari dalam dinding]' }],
  },
  daftar_nama_dibaca: {
    chapter: 1,
    steps: [
      {
        cue: 'suara_perempuan_membaca',
        dir: 'dinding',
        dist: 'dekat',
        gain: 0.8,
        phrases: [
          'Hendra Pratama.',
          'Sulastri.',
          'Surya Atmadja.',
          'Wiryo Kusnadi.',
          'Lestari Anggraini.',
          'Bambang Harun.',
          'Nara Prameswari.',
        ],
        speaker: 'Suara perempuan',
      },
    ],
  },
  lift_jauh_tak_dijelaskan: {
    chapter: 1,
    steps: [{ cue: 'lift_jauh', dir: 'sebelah', dist: 'jauh', gain: 0.7, caption: '[Suara lift dari kejauhan]' }],
  },

  // ----- Bab 2: Tiga Belas Menit -----
  hening_rekaman_berubah: {
    chapter: 2,
    steps: [{ silence: 2500 }],
  },
  // Percakapan di dalam rekaman: Pak Arya dan Maya bergantian, tidak ada yang bicara bersamaan.
  rekaman_percakapan: {
    chapter: 2,
    steps: [
      { at: 0, cue: 'suara_arya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Maya. Kenapa belum tidur?'], speaker: 'Pak Arya, di rekaman' },
      { at: 3300, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Aku menunggu Ayah.'], speaker: 'Maya, di rekaman' },
      { at: 5800, cue: 'suara_arya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Sudah Ayah bilang, jangan sendirian di kamar ini.'], speaker: 'Pak Arya, di rekaman' },
      { at: 10600, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Kenapa buku besar itu dikunci, Yah?'], speaker: 'Maya, di rekaman' },
      { at: 14500, cue: 'suara_arya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Ada hal yang tidak perlu kamu baca, Maya.'], speaker: 'Pak Arya, di rekaman' },
    ],
  },
  // Kalimat Maya diselesaikan oleh suara yang terdengar seperti Nara. Tidak dijelaskan di Bab 2.
  rekaman_suara_berubah: {
    chapter: 2,
    steps: [
      { at: 0, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.9, phrases: ['Baik, Yah. Aku tidak'], speaker: 'Maya, di rekaman' },
      { at: 2150, cue: 'suara_nara_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.9, phrases: ['pernah ada di sini.'], speaker: 'Suara seperti suara Nara' },
    ],
  },
  // Akibat memilih membiarkan pita: dua suara membisikkan kalimat yang sama, tidak serempak (overlap disengaja).
  rekaman_lanjutan: {
    chapter: 2,
    steps: [
      { at: 0, cue: 'suara_nara_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Jangan percaya resepsionis.'], speaker: 'Suara seperti suara Nara' },
      { at: 1200, cue: 'bisik_maya', dir: 'dekat_kiri', dist: 'dekat', gain: 0.8, phrases: ['Jangan percaya resepsionis.'], speaker: 'Maya, berbisik', overlap: true },
    ],
  },
  // Akibat memilih menghentikan pita: `stop` memotong semua suara efek yang sedang berjalan.
  pita_dihentikan: {
    chapter: 2,
    steps: [
      { stop: 0.2 },
      { at: 120, cue: 'pita_stop', dir: 'dekat', dist: 'dekat', gain: 0.9, caption: '[Pita berhenti dengan klik berat]' },
    ],
  },
  pita_dipotong: {
    chapter: 2,
    steps: [
      { stop: 0.03 },
      { at: 40, cue: 'pita_stop', potong: true, dir: 'dekat', dist: 'dekat', gain: 0.95, caption: '[Pita terputus dengan satu klik tajam]' },
    ],
  },
  pita_berputar_mundur: {
    chapter: 2,
    steps: [{ cue: 'pita_mundur', dir: 'dinding', dist: 'sedang', gain: 0.7, caption: '[Pita berputar mundur]' }],
  },

  // ----- Bab 3: Dinding yang Berbicara -----
  hening_sebelum_panel: {
    chapter: 3,
    steps: [{ silence: 2800 }],
  },
  ketukan_tiga_belas: {
    chapter: 3,
    steps: [{ cue: 'ketukan_dinding', dir: 'dinding', dist: 'sedang', gain: 0.7, count: 13, slow: true, caption: '[Tiga belas ketukan lambat di dinding]' }],
  },
  // Teka-teki pelat: paku benar menahan dengan satu klik kecil, paku salah membuat semuanya melenting kembali.
  pelat_ditekan: {
    chapter: 3,
    steps: [{ cue: 'pita_stop', potong: true, dir: 'dinding', dist: 'dekat', gain: 0.8, caption: '[Klik logam kecil dari dalam pelat]' }],
  },
  pelat_melenting: {
    chapter: 3,
    steps: [{ cue: 'pita_stop', pitch: 1.7, dir: 'dinding', dist: 'dekat', gain: 0.7, caption: '[Semua paku melenting kembali dengan bunyi logam]' }],
  },
  dinding_bergeser: {
    chapter: 3,
    steps: [{ cue: 'dinding_bergeser', dir: 'dinding', dist: 'sedang', gain: 0.9, caption: '[Dinding bergeser pelan dan berat]' }],
  },
  // Bu Ratna: dua ketukan sopan, lalu langkah dan kunci yang menjauh di lorong.
  ratna_mengetuk: {
    chapter: 3,
    steps: [{ cue: 'ketukan_pintu', count: 2, dir: 'depan', dist: 'dekat', gain: 0.7, caption: '[Dua ketukan sopan di pintu kamar]' }],
  },
  ratna_pergi: {
    chapter: 3,
    steps: [{ cue: 'langkah_jauh', count: 7, light: true, dir: 'depan', dist: 'sedang', gain: 0.6, caption: '[Langkah menjauh di lorong, kunci berdenting]' }],
  },
  // Nara menyalin master M.W. 1: desis pita selama sekitar sembilan detik, Maya menjawab ayahnya dengan suaranya sendiri.
  nara_salin_master: {
    chapter: 3,
    steps: [
      { cue: 'pita_putar', dir: 'dekat', dist: 'dekat', gain: 0.7, bed: 9, caption: '[Dua dek berputar, pita berdesis]' },
      { at: 900, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.9, phrases: ['Baik, Yah. Aku tidak akan menyentuhnya lagi.'], speaker: 'Maya, di master M.W. 1' },
    ],
  },

  // ----- Bab 4: Tamu yang Tidak Pernah Keluar -----
  panggilan_terputus: {
    chapter: 4,
    steps: [
      { cue: 'telepon_jauh', dir: 'sebelah', dist: 'sedang', gain: 0.8, caption: '[Telepon berdering]' },
      { at: 3600, cue: 'nada_putus', dir: 'dekat', dist: 'dekat', gain: 0.7, caption: '[Sambungan terputus]' },
    ],
  },
  hening_sambungan: {
    chapter: 4,
    steps: [{ silence: 2200 }],
  },
  tangis_jauh: {
    chapter: 4,
    steps: [{ cue: 'tangis_anak', dir: 'atas', dist: 'jauh', gain: 0.55, caption: '[Tangis anak, jauh di atas]' }],
  },
  // Pita jalur 1 di dek perekam PABX (2004): seorang perempuan muda memanggil polisi, lalu satu klik dan nada putus.
  // Lamanya ucapan sekitar 7,5 detik (dikunci tes): ucapan mulai di 1200 ms, pita dipotong di 8800 ms.
  rekaman_telepon_2004: {
    chapter: 4,
    steps: [
      { cue: 'pita_putar', dir: 'dekat', dist: 'dekat', gain: 0.7, bed: 9.4, caption: '[Roda pita berputar, desis saluran telepon]' },
      {
        at: 1200,
        cue: 'suara_ratna_rekaman',
        dir: 'dekat',
        dist: 'sedang',
        gain: 0.9,
        phrases: ['Halo, polisi? Saya Ratna, dari Hotel Aruna.', 'Tolong, di lantai tiga ada yang'],
        speaker: 'Perempuan muda, di pita jalur 1',
      },
      { at: 8800, cue: 'pita_stop', potong: true, dir: 'dekat', dist: 'dekat', gain: 0.9, caption: '[Satu klik tajam di tengah kalimat]' },
      { at: 8860, cue: 'nada_putus', dir: 'dekat', dist: 'dekat', gain: 0.6, caption: '[Nada putus panjang]' },
    ],
  },
  // Gembok sandi pintu utilitas: klik tiap tombol, bunyi buntu saat salah, satu klik berat saat terbuka.
  gembok_ditekan: {
    chapter: 4,
    steps: [{ cue: 'pita_stop', potong: true, pitch: 1.35, dir: 'dekat', dist: 'dekat', gain: 0.55, caption: '[Klik tombol gembok]' }],
  },
  gembok_salah: {
    chapter: 4,
    steps: [{ cue: 'pita_stop', pitch: 0.85, dir: 'dekat', dist: 'dekat', gain: 0.7, caption: '[Bunyi buntu, keempat tombol melenting kembali]' }],
  },
  gembok_terbuka_klik: {
    chapter: 4,
    steps: [{ cue: 'kunci_berputar', dir: 'dekat', dist: 'dekat', gain: 0.8, caption: '[Gembok terbuka dengan satu klik berat]' }],
  },

  // ----- Bab 5: Malam Ketujuh -----
  hening_sebelum_pintu_bawah: {
    chapter: 5,
    steps: [{ silence: 3000 }],
  },
  lift_berhenti_lantai_minus: {
    chapter: 5,
    steps: [{ cue: 'lift_jauh', dir: 'sebelah', dist: 'sedang', gain: 0.7, ding: true, caption: '[Lift berhenti, pintunya terbuka]' }],
  },
  // Pintu depan hotel dikunci dari sisi luar, dua putaran pelan (pembuka Bab 5). Kunci dan pintu sungguhan, bukan kiasan.
  pintu_depan_dikunci: {
    chapter: 5,
    steps: [
      { cue: 'kunci_berputar', dir: 'depan', dist: 'sedang', gain: 0.8, caption: '[Kunci berputar di sisi luar pintu depan]' },
      { at: 1300, cue: 'kunci_berputar', dir: 'depan', dist: 'sedang', gain: 0.85, pitch: 0.9, caption: '[Kunci berputar sekali lagi]' },
    ],
  },
  // Pelat nama di pintu sel ketujuh: yang salah melenting kembali dengan bunyi buntu, yang benar menggeser palang besi.
  pelat_sel_salah: {
    chapter: 5,
    steps: [{ cue: 'pita_stop', pitch: 0.8, dir: 'dekat', dist: 'dekat', gain: 0.7, caption: '[Pelat melenting kembali dengan bunyi buntu]' }],
  },
  sel_dibuka: {
    chapter: 5,
    steps: [{ cue: 'kunci_berputar', pitch: 0.75, dir: 'dekat', dist: 'dekat', gain: 0.85, caption: '[Palang besi di dalam pintu bergeser pelan]' }],
  },
  // Jalur cari_rekaman: sel Bima kosong sewaktu Nara kembali. Langkah pelan menjauh lewat poros di balik sel, lalu kunci
  // jauh. Tidak menjawab siapa dan ke mana.
  bima_dibawa_pergi: {
    chapter: 5,
    steps: [
      { cue: 'langkah_jauh', count: 4, light: true, dir: 'dinding', dist: 'jauh', gain: 0.45, caption: '[Langkah pelan menjauh, lewat dinding]' },
      { at: 3200, cue: 'kunci_berputar', dir: 'atas', dist: 'jauh', gain: 0.5, caption: '[Kunci berputar, jauh di atas]' },
    ],
  },

  // ----- Bab 6: Check-out -----
  // Tahap A. Keheningan mendadak sebelum rekaman terakhir Maya diputar: seluruh ambience mati 2,8 detik, hanya desis dek.
  hening_sebelum_rekaman_terakhir: {
    chapter: 6,
    steps: [{ silence: 2800 }],
  },
  // Bagian pertama rekaman terakhir (M.W. 5), sama di kaset asli dan salinan rusak: Pak Hadi berbisik di lorong, kunci
  // Kamar 307 diputar dari luar oleh tangan kecil, pintu terbuka, Maya bicara. Waktu dikunci tes (test/bab6.flow.test.js):
  // bisikan Hadi selesai di 4267 ms, kunci mulai 4700 ms (2,5 detik), Maya mulai 9000 ms dan selesai sekitar 11424 ms.
  rekaman_terakhir_pembuka: {
    chapter: 6,
    steps: [
      { cue: 'pita_putar', dir: 'dekat', dist: 'dekat', gain: 0.7, bed: 12, caption: '[Roda kaset berputar, pita berdesis]' },
      { at: 1000, cue: 'suara_hadi_rekaman', dir: 'dekat', dist: 'jauh', gain: 0.75, phrases: ['Cepat, Nak. Nona sudah menunggu.'], speaker: 'Pak Hadi, berbisik di lorong, di rekaman' },
      { at: 4700, cue: 'kunci_berputar', dir: 'depan', dist: 'sedang', gain: 0.8, caption: '[Kunci diputar pelan dari luar pintu]' },
      { at: 7500, cue: 'kayu_berderit', dir: 'depan', dist: 'sedang', gain: 0.7, caption: '[Pintu terbuka pelan]' },
      { at: 9000, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.9, phrases: ['Kamu yang membuka pintu itu.'], speaker: 'Maya, di rekaman M.W. 5' },
    ],
  },
  // Kaset asli: kalimat Maya bersambung, lalu suara ayahnya dari lorong dan pita berhenti di tengah napas.
  rekaman_terakhir_asli_lanjut: {
    chapter: 6,
    steps: [
      { cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.9, phrases: ['Bukan salahmu. Pulanglah ke ibumu.'], speaker: 'Maya, di kaset asli' },
      { at: 4200, cue: 'suara_arya_rekaman', dir: 'dekat', dist: 'jauh', gain: 0.7, phrases: ['Maya.'], speaker: 'Pak Arya, jauh di lorong, di rekaman' },
      { at: 5800, cue: 'suara_maya_rekaman', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Ayah.'], speaker: 'Maya, di rekaman' },
      { at: 7200, cue: 'pita_stop', potong: true, dir: 'dekat', dist: 'dekat', gain: 0.9, caption: '[Pita berhenti di tengah napas]' },
    ],
  },
  // Salinan rusak: pita terpotong tepat sesudah kata "itu". Suara anak kecil (nara_temukan_rekaman_kecil) menyambungnya.
  rekaman_terakhir_rusak_potong: {
    chapter: 6,
    steps: [{ cue: 'pita_stop', potong: true, dir: 'dekat', dist: 'dekat', gain: 0.9, caption: '[Satu klik tajam, tepat sesudah kata "itu"]' }],
  },
  rekaman_terakhir_rusak_habis: {
    chapter: 6,
    steps: [{ cue: 'pita_stop', dir: 'dekat', dist: 'dekat', gain: 0.85, caption: '[Pita habis di sini, tanpa napas, tanpa langkah]' }],
  },
  // Kaset "SAPAAN MALAM" di rak PABX: suara Bu Ratna yang sekarang, rekaman lama untuk jawaban otomatis saluran malam.
  sapaan_malam_diputar: {
    chapter: 6,
    steps: [
      { cue: 'pita_putar', dir: 'dekat', dist: 'dekat', gain: 0.7, bed: 8, caption: '[Roda pita berputar, desis saluran telepon]' },
      { at: 800, cue: 'suara_ratna_sekarang', dir: 'dekat', dist: 'sedang', gain: 0.85, phrases: ['Selamat malam. Hotel Aruna. Resepsi dibuka kembali pukul enam pagi.'], speaker: 'Bu Ratna, di kaset sapaan malam' },
    ],
  },
  // Perubahan nyata hotel: jam dinding lobi yang berhenti di 03.13 berdetak lagi sesudah rekaman terakhir didengar.
  jam_berdetak_lagi: {
    chapter: 6,
    steps: [{ cue: 'jam_tik', count: 6, dir: 'depan', dist: 'sedang', gain: 0.75, caption: '[Jam dinding lobi berdetak lagi, satu demi satu]' }],
  },
  // Bima di balik palka lantai ruang rekam (jalur cari_rekaman): tiga ketukan pelan dari bawah.
  palka_diketuk: {
    chapter: 6,
    steps: [{ cue: 'ketukan_dinding', dir: 'dinding', dist: 'dekat', gain: 0.7, count: 3, slow: true, caption: '[Tiga ketukan pelan dari bawah lantai]' }],
  },
  pesan_bima_diselipkan: {
    chapter: 6,
    steps: [{ cue: 'halaman_dibalik', dir: 'dekat', dist: 'dekat', gain: 0.7, caption: '[Selembar kertas diselipkan lewat celah di lantai]' }],
  },
  langkah_anak_kecil: {
    chapter: 6,
    steps: [{ cue: 'langkah_jauh', dir: 'belakang', dist: 'sedang', gain: 0.6, count: 5, light: true, caption: '[Langkah kecil di belakangmu]' }],
  },

  // Tahap B: keputusan akhir dan pintu depan. `nara_hampir_keluar` dan `ending_maya` ada di bagian "Dari brief" di atas.
  // Jalur 3: modem tua menyambung, lalu tersambung ke saluran darurat.
  akhir_modem: {
    chapter: 6,
    steps: [{ cue: 'nada_modem', dir: 'dekat', dist: 'dekat', gain: 0.55, caption: '[Nada sambung, lalu lengkingan dua nada modem tua yang menyambung]' }],
  },
  akhir_sirene: {
    chapter: 6,
    steps: [{ cue: 'sirene_jauh', dir: 'depan', dist: 'jauh', gain: 0.5, caption: '[Sirene mendekat dari jauh, lalu melambat di depan hotel]' }],
  },
  // Dimas dan polisi memutus rantai dari luar: gigitan gunting baja, rantai jatuh ke ubin teras.
  rantai_dipotong: {
    chapter: 6,
    steps: [{ cue: 'rantai_jatuh', potong: true, dir: 'depan', dist: 'sedang', gain: 0.85, caption: '[Gunting baja memutus rantai, rantai jatuh ke ubin teras]' }],
  },
  // Gembok dibuka dengan kunci induk dari dalam: satu klik berat, lalu rantai melorot dan jatuh.
  rantai_dilepas: {
    chapter: 6,
    steps: [
      { cue: 'pita_stop', potong: true, pitch: 1.3, dir: 'depan', dist: 'dekat', gain: 0.55, caption: '[Gembok terbuka dengan satu klik berat]' },
      { at: 500, cue: 'rantai_jatuh', dir: 'depan', dist: 'sedang', gain: 0.75, caption: '[Rantai melorot dan jatuh ke ubin teras]' },
    ],
  },
  // Ending Rahasia: kalimat yang sama dengan `ending_maya`, tetapi diucapkan langsung di depan Nara dengan suara Bu Ratna.
  ending_maya_rahasia: {
    chapter: 6,
    steps: [{ at: 1500, cue: 'suara_maya_hidup', dir: 'depan', dist: 'dekat', gain: 0.9, phrases: ['Sekarang kamu tahu.'], speaker: 'Maya, di depanmu' }],
  },
};

export const AUDIO_EVENT_IDS = Object.freeze(Object.keys(AUDIO_EVENTS));

// Mengembalikan { id, chapter, steps } dengan `at` terisi, atau null bila id tidak dikenal.
export function resolveAudioEvent(id) {
  const ev = AUDIO_EVENTS[id];
  if (!ev) return null;
  return {
    id,
    chapter: ev.chapter,
    steps: ev.steps.map((s) => ({ at: 0, ...s })),
  };
}

// Semua cue yang dirujuk peta ini (untuk tes: setiap cue harus punya resep).
export function referencedCues() {
  const cues = new Set();
  for (const ev of Object.values(AUDIO_EVENTS)) {
    for (const s of ev.steps) if (s.cue) cues.add(s.cue);
  }
  return cues;
}
