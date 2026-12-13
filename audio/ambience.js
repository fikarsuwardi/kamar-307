/*
 * Ambience per bab: lapisan dasar, suara acak, dan peristiwa khas yang wajib ada tiap bab.
 * Murni data. Mesin audio (audio/engine.js) yang membangun lapisannya dengan Web Audio.
 *
 * Jenis lapisan:
 *   noise  derau terfilter (hujan, angin, pipa). hp/lp = filter, sweep = LFO pada frekuensi filter,
 *          mod = LFO pada volume
 *   hum    dengung listrik: osilator pada f dan harmonik `partials`, beat = pelayangan Hz
 *   tick   jam dinding: klik tiap `interval` detik
 *   drip   tetesan air acak, `rate` = rata-rata tetes per detik
 */

const HUJAN = { id: 'hujan', kind: 'noise', hp: 350, lp: 5200, gain: 0.17, mod: { rate: 0.06, depth: 0.3 } };

export const AMBIENCE_PROFILES = {
  hujan_lobi: {
    label: 'Hujan di kaca, dengung lampu, jam dinding yang jauh',
    layers: [
      HUJAN,
      { id: 'dengung', kind: 'hum', f: 50, partials: [1, 2, 3, 5], gain: 0.03, beat: 0.35 },
      { id: 'jam', kind: 'tick', interval: 1, gain: 0.04 },
    ],
  },
  hotel_malam: {
    label: 'Hujan menipis, dengung, kayu tua mengeluh',
    layers: [
      { ...HUJAN, gain: 0.11 },
      { id: 'dengung', kind: 'hum', f: 50, partials: [1, 2, 3, 5], gain: 0.035, beat: 0.3 },
      { id: 'angin', kind: 'noise', lp: 380, gain: 0.07, sweep: { rate: 0.07, lo: 180, hi: 520 } },
    ],
  },
  dinding_hidup: {
    label: 'Dengung listrik tinggi, angin dalam pipa, tik pita',
    layers: [
      { id: 'dengung', kind: 'hum', f: 100, partials: [1, 2, 3, 4], gain: 0.04, beat: 0.5 },
      { id: 'pipa', kind: 'noise', hp: 60, lp: 260, gain: 0.12, mod: { rate: 0.09, depth: 0.5 } },
      { id: 'jam', kind: 'tick', interval: 0.5, gain: 0.025 },
    ],
  },
  lantai_sepi: {
    label: 'Hujan reda, hanya dengung dan jam',
    layers: [
      { id: 'dengung', kind: 'hum', f: 50, partials: [1, 2, 3], gain: 0.03, beat: 0.25 },
      { id: 'jam', kind: 'tick', interval: 1, gain: 0.05 },
      { id: 'angin', kind: 'noise', lp: 300, gain: 0.05, sweep: { rate: 0.05, lo: 140, hi: 380 } },
    ],
  },
  ruang_bawah: {
    label: 'Dengung rendah, tetesan air, pipa',
    layers: [
      { id: 'dengung', kind: 'hum', f: 40, partials: [1, 2, 3], gain: 0.05, beat: 0.2 },
      { id: 'pipa', kind: 'noise', hp: 50, lp: 220, gain: 0.1, mod: { rate: 0.05, depth: 0.4 } },
      { id: 'tetes', kind: 'drip', rate: 0.6, gain: 0.07 },
    ],
  },
  subuh_kosong: {
    label: 'Angin subuh, hujan reda, dengung yang hampir hilang',
    layers: [
      { id: 'angin', kind: 'noise', lp: 420, gain: 0.1, sweep: { rate: 0.06, lo: 200, hi: 600 } },
      { id: 'dengung', kind: 'hum', f: 50, partials: [1, 2], gain: 0.015, beat: 0.2 },
    ],
  },
};

// Pengali volume lapisan per ruangan (lapisan yang tidak disebut = 1).
export const ROOM_MIX = {
  lobi: {},
  lorong_3: { hujan: 0.45, jam: 0.3, dengung: 1.3 },
  kamar_307: { hujan: 0.7, jam: 0, dengung: 1.6 },
  ruang_arsip: { hujan: 0.2, dengung: 1.4 },
  // Bab 3: pelat di dinding (telinga hampir menempel ke dinding) dan ruang rekam (kedap, hujan nyaris hilang).
  pelat_dinding: { hujan: 0.7, jam: 0, dengung: 1.6 },
  ruang_rekam: { hujan: 0, jam: 0.5, dengung: 1.9 },
  // Bab 4: tangga servis (beton, dengung rendah), kantor Bu Ratna (hujan di jendela, jam meja), gembok dan ruang utilitas
  // (dengung mesin PABX, tanpa hujan).
  tangga_servis: { hujan: 0.3, jam: 0, dengung: 1.4 },
  kantor_ratna: { hujan: 0.55, jam: 0.7, dengung: 0.9 },
  gembok_utilitas: { hujan: 0.2, jam: 0, dengung: 1.5 },
  ruang_utilitas: { hujan: 0, jam: 0.2, dengung: 2 },
  // Bab 5: pintu besi dan lorong di bawah tangga servis (beton basah, tanpa hujan), pintu sel, sel Bima, dan ruang arsip bawah.
  pintu_bawah: { hujan: 0.1, jam: 0, dengung: 1.5 },
  lorong_bawah: { hujan: 0, jam: 0, dengung: 1.8 },
  pintu_sel: { hujan: 0, jam: 0, dengung: 1.7 },
  sel_bima: { hujan: 0, jam: 0.1, dengung: 1.4 },
  arsip_bawah: { hujan: 0, jam: 0.3, dengung: 1.6 },
};

/*
 * Kontrak per bab (brief: tiap bab wajib punya satu ambience utama, satu suara acak khas,
 * satu peristiwa audio terikat cerita, satu keheningan mendadak, satu suara yang tidak dijelaskan).
 *   ambience   id profil di atas
 *   signature  cue suara acak khas bab
 *   random     kolam suara acak (cue, bobot, arah, jarak, rentang gain dan nada)
 *   story      id peristiwa audio khas cerita (audio/events.js)
 *   silence    id peristiwa keheningan mendadak
 *   unexplained id peristiwa suara yang tidak pernah dijelaskan sepenuhnya
 */
const R = (cue, weight, dirs, dist, gain, extra = {}) => ({ cue, weight, dirs, dist, gain, ...extra });

export const CHAPTER_AUDIO = {
  1: {
    ambience: 'hujan_lobi',
    signature: 'langkah_jauh',
    random: [
      R('langkah_jauh', 4, ['sebelah', 'atas'], ['jauh'], [0.4, 0.7]),
      R('kayu_berderit', 3, ['dinding', 'atas', 'belakang'], ['sedang', 'jauh'], [0.35, 0.6]),
      R('ketukan_pintu', 1, ['sebelah'], ['jauh'], [0.35, 0.55]),
      R('bisikan_tak_jelas', 1, ['belakang', 'dinding'], ['sedang'], [0.25, 0.4]),
    ],
    story: 'nara_masuk_307',
    silence: 'hening_sebelum_ketukan',
    unexplained: 'lift_jauh_tak_dijelaskan',
  },
  2: {
    ambience: 'hotel_malam',
    signature: 'gesekan_kursi',
    random: [
      R('gesekan_kursi', 4, ['sebelah', 'atas'], ['jauh', 'sedang'], [0.4, 0.65]),
      R('kayu_berderit', 3, ['dinding', 'atas'], ['sedang'], [0.35, 0.6]),
      R('langkah_jauh', 2, ['sebelah'], ['jauh'], [0.4, 0.65]),
      R('bisikan_tak_jelas', 1, ['belakang', 'dekat_kiri'], ['sedang'], [0.25, 0.4]),
    ],
    story: 'nara_putar_rekaman',
    silence: 'hening_rekaman_berubah',
    unexplained: 'pita_berputar_mundur',
  },
  3: {
    ambience: 'dinding_hidup',
    signature: 'ketukan_pintu',
    random: [
      R('ketukan_pintu', 4, ['dinding', 'sebelah'], ['sedang', 'jauh'], [0.4, 0.7]),
      R('kayu_berderit', 2, ['dinding'], ['sedang'], [0.35, 0.55]),
      R('mesin_ketik', 1, ['dinding'], ['jauh'], [0.25, 0.4]),
      R('bisikan_tak_jelas', 2, ['dinding', 'belakang'], ['sedang'], [0.25, 0.4]),
    ],
    story: 'nara_temukan_kaset',
    silence: 'hening_sebelum_panel',
    unexplained: 'ketukan_tiga_belas',
  },
  4: {
    ambience: 'lantai_sepi',
    signature: 'telepon_jauh',
    random: [
      R('telepon_jauh', 4, ['sebelah', 'atas'], ['jauh'], [0.35, 0.6], { minGap: 12000, maxGap: 26000 }),
      R('langkah_jauh', 2, ['sebelah', 'atas'], ['jauh'], [0.4, 0.65]),
      R('gesekan_kursi', 2, ['sebelah'], ['jauh'], [0.35, 0.55]),
      R('kayu_berderit', 2, ['dinding', 'atas'], ['sedang'], [0.35, 0.55]),
    ],
    story: 'panggilan_terputus',
    silence: 'hening_sambungan',
    unexplained: 'tangis_jauh',
  },
  5: {
    ambience: 'ruang_bawah',
    signature: 'tetes_air',
    random: [
      R('tetes_air', 4, ['kiri', 'kanan', 'belakang'], ['sedang'], [0.35, 0.6], { minGap: 5000, maxGap: 12000 }),
      R('langkah_jauh', 2, ['atas'], ['jauh'], [0.4, 0.65]),
      R('napas_berat', 1, ['belakang'], ['dekat'], [0.3, 0.5], { minGap: 20000, maxGap: 40000 }),
      R('kayu_berderit', 2, ['dinding', 'atas'], ['sedang'], [0.35, 0.55]),
    ],
    story: 'nara_dekati_bawah_tanah',
    silence: 'hening_sebelum_pintu_bawah',
    unexplained: 'lift_berhenti_lantai_minus',
  },
  6: {
    ambience: 'subuh_kosong',
    signature: 'kayu_berderit',
    random: [
      R('kayu_berderit', 4, ['dinding', 'atas', 'belakang'], ['sedang', 'jauh'], [0.35, 0.6]),
      R('langkah_jauh', 2, ['sebelah', 'atas'], ['jauh'], [0.4, 0.65]),
      R('bisikan_tak_jelas', 1, ['belakang', 'dekat_kiri'], ['sedang'], [0.25, 0.4]),
      R('tangis_anak', 1, ['atas'], ['jauh'], [0.25, 0.4], { minGap: 25000, maxGap: 50000 }),
    ],
    story: 'nara_temukan_rekaman_kecil',
    // Tahap A: keheningan 2,8 detik sebelum rekaman terakhir diputar. `nara_hampir_keluar` (hening total 6,5 detik,
    // "hampir keluar") tetap ada di peta peristiwa untuk Tahap B.
    silence: 'hening_sebelum_rekaman_terakhir',
    unexplained: 'langkah_anak_kecil',
  },
};

export function chapterAudio(n) {
  return CHAPTER_AUDIO[n] || null;
}
