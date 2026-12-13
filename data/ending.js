/*
 * Keputusan akhir dan pemetaannya ke ending (Bab 6 Tahap B). Data murni dan fungsi murni, dipakai Game.decide (src/core/game.js),
 * epilog (data/epilog.js), dan tes. Dipicu adegan di lobi: Bu Ratna menawarkan "menyelamatkan" Nara dan Bima (membuka
 * pintu depan dan, di jalur `cari_rekaman`, palka Bima) dengan syarat semua rekaman dihapus di depannya.
 *
 * SEMUANYA USULAN, bisa diubah (lihat docs/story-bible.md, bagian "Bab 6 Tahap B dan empat ending", keputusan 56 sampai 69).
 *
 * Empat keputusan akhir (`keputusan_akhir`), selalu tersedia:
 *   selamatkan_bima   tolak syarat itu dan bawa Bima keluar lebih dulu, bukti dibawa bersama mereka
 *   sebar_bukti       kirim rekaman dan bukti keluar lewat jalur 3, sebelum Bima aman
 *   hapus_rekaman     terima tawaran itu dan hapus rekaman di dek
 *   ungkap_masa_lalu  ungkap siapa yang membuka pintu itu, lalu hadapkan lima bukti kepada Bu Ratna
 *
 * Empat ending: kebenaran_terbuka, keadilan_pahit, hotel_menang, rahasia.
 *
 * Catatan kewaspadaan: `sebar_bukti` dengan Bima belum aman selalu menghasilkan Keadilan Pahit, termasuk bila bukti inti yang
 * terverifikasi kurang dari ambang (epilognya punya varian, lihat data/epilog.js). Bila Fikar lebih suka Hotel Menang untuk
 * kasus itu, ubah satu cabang di endingFor() dan satu tes di test/bab6b.flow.test.js.
 *
 * Catatan kedua: dalam permainan yang jujur, Bab 2 dan Bab 4 menuntun pemain memverifikasi buku tamu, log panggilan, dan
 * rekaman panggilan, jadi praktis selalu ada tiga bukti inti Terverifikasi dan varian "bukti lemah" hanya terjadi dari simpanan
 * buatan. Bila Fikar ingin varian itu bisa dicapai pemain, naikkan MIN_BUKTI_INTI (satu angka di bawah).
 */

export const KEPUTUSAN_AKHIR = ['selamatkan_bima', 'sebar_bukti', 'hapus_rekaman', 'ungkap_masa_lalu'];

export const ENDING = {
  kebenaran_terbuka: { id: 'kebenaran_terbuka', label: 'Kebenaran Terbuka', no: 1 },
  keadilan_pahit: { id: 'keadilan_pahit', label: 'Keadilan Pahit', no: 2 },
  hotel_menang: { id: 'hotel_menang', label: 'Hotel Menang', no: 3 },
  rahasia: { id: 'rahasia', label: 'Ending Rahasia', no: 4 },
};
export const ENDING_IDS = Object.keys(ENDING);

// Nama keputusan akhir dalam bahasa pemain (ringkasan di layar ending).
export const KEPUTUSAN_LABEL = {
  selamatkan_bima: 'Menyelamatkan Bima lebih dulu',
  sebar_bukti: 'Menyebarkan bukti',
  hapus_rekaman: 'Menghapus rekaman',
  ungkap_masa_lalu: 'Mengungkap masa lalunya sendiri',
};

// Bukti inti yang dihitung untuk "cukup bukti" (daftar eksplisit, bukan "semua bukti"). Semuanya bisa mencapai Terverifikasi
// di keempat kombinasi keputusan_bima x keputusan_salinan, asal pemain menemukan dan membandingkannya (dijaga tes).
// ev_buku_besar opsional di Bab 5, tetapi arsip bawah masih terbuka di Bab 6.
export const BUKTI_INTI = [
  'ev_buku_tamu',
  'ev_daftar_selesai',
  'ev_pelat_nama',
  'ev_log_panggilan',
  'ev_rekaman_panggilan',
  'ev_catatan_maya',
  'ev_buku_besar',
  'ev_pengakuan_hadi',
];

// Ambang: minimal tiga bukti inti Terverifikasi supaya penyebaran bukti atau penyelamatan Bima berujung Kebenaran Terbuka.
export const MIN_BUKTI_INTI = 3;

// Lima bukti Bu Ratna adalah Maya (keputusan 32 dan 39). Tahap A tidak pernah menyebut kesimpulannya; hanya Ending Rahasia
// di Tahap B yang boleh, dan hanya bila kelimanya Terverifikasi.
export const BUKTI_RATNA_MAYA = {
  tulisan: 'ev_tulisan_ratna',
  luka: 'ev_bekas_luka',
  buku_besar: 'ev_buku_besar',
  suara: 'ev_suara_ratna_sekarang',
  ucapan: 'ev_ucapan_hadi',
};

const TERVERIFIKASI = 'terverifikasi';

// `status`: peta id bukti ke status ('terverifikasi', 'tidak_stabil', 'palsu', 'terkontaminasi'), mis. game.state.evidence.status.
export function hitungBuktiInti(status) {
  return BUKTI_INTI.filter((id) => status[id] === TERVERIFIKASI).length;
}

export function kelimaBuktiTerverifikasi(status) {
  return Object.values(BUKTI_RATNA_MAYA).every((id) => status[id] === TERVERIFIKASI);
}

// Bima aman bila ia dibawa naik di Bab 5, atau bila Nara memilih menyelamatkannya di akhir.
export function bimaAman({ keputusan_bima, keputusan_akhir }) {
  return keputusan_bima === 'bawa_naik' || keputusan_akhir === 'selamatkan_bima';
}

// Mengembalikan id ending, atau null bila keputusan tidak dikenal.
export function endingFor({ keputusan_akhir, keputusan_bima, status = {} }) {
  if (!KEPUTUSAN_AKHIR.includes(keputusan_akhir)) return null;
  const cukup = hitungBuktiInti(status) >= MIN_BUKTI_INTI;
  const aman = bimaAman({ keputusan_bima, keputusan_akhir });

  if (keputusan_akhir === 'hapus_rekaman') return ENDING.hotel_menang.id;
  if (keputusan_akhir === 'selamatkan_bima') return cukup ? ENDING.kebenaran_terbuka.id : ENDING.hotel_menang.id;
  if (keputusan_akhir === 'ungkap_masa_lalu' && kelimaBuktiTerverifikasi(status)) return ENDING.rahasia.id;
  // sebar_bukti, dan ungkap_masa_lalu tanpa kelima bukti: nasib Bima menentukan, lalu cukup tidaknya bukti.
  if (!aman) return ENDING.keadilan_pahit.id;
  return cukup ? ENDING.kebenaran_terbuka.id : ENDING.hotel_menang.id;
}
