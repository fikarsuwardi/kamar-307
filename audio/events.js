/*
 * Peta peristiwa audio cerita: id peristiwa -> langkah suara.
 * Logika permainan hanya menyebut id (efek `{ audio: 'id' }`); direktur audio yang membaca peta ini.
 * Berisi sembilan peristiwa dari brief, ditambah peristiwa khas per bab (keheningan mendadak dan
 * suara yang tidak pernah dijelaskan). Semua murni data, bisa diuji tanpa Web Audio.
 *
 * Bentuk langkah:
 *   { at?: ms, cue, dir?, dist?, gain?, pitch?, phrases?, speaker?, caption?, ...parameter resep }
 *   { at?: ms, silence: ms, total?: boolean }     keheningan: ambience mati (total = semua suara)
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
      { at: 300, cue: 'bisik_maya', dir: 'dekat_kiri', dist: 'dekat', gain: 0.9, phrases: ['Jangan percaya resepsionis.'], speaker: 'Maya, berbisik' },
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
          'Wiryo Santoso.',
          'Lestari Hadiwijaya.',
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

  // ----- Bab 5: Malam Ketujuh -----
  hening_sebelum_pintu_bawah: {
    chapter: 5,
    steps: [{ silence: 3000 }],
  },
  lift_berhenti_lantai_minus: {
    chapter: 5,
    steps: [{ cue: 'lift_jauh', dir: 'sebelah', dist: 'sedang', gain: 0.7, ding: true, caption: '[Lift berhenti, pintunya terbuka]' }],
  },

  // ----- Bab 6: Check-out -----
  langkah_anak_kecil: {
    chapter: 6,
    steps: [{ cue: 'langkah_jauh', dir: 'belakang', dist: 'sedang', gain: 0.6, count: 5, light: true, caption: '[Langkah kecil di belakangmu]' }],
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
