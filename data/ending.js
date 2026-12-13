/*
 * Persiapan Tahap B: pemetaan keputusan akhir ke ending. TIDAK terhubung ke UI atau permainan di Tahap A (tidak ada
 * keputusan akhir yang bisa dimainkan, tidak ada layar ending). File ini hanya data dan satu fungsi murni supaya Tahap B
 * tinggal memakai dan mengujinya, dan supaya keputusan yang menunggu Fikar tercatat dalam bentuk yang bisa dites.
 *
 * SEMUANYA USULAN, bisa diubah (lihat docs/story-bible.md, bagian "Bab 6 Tahap A yang bisa dimainkan").
 *
 * Empat keputusan akhir (`keputusan_akhir`), dipicu adegan seseorang menawarkan "menyelamatkan" Nara dan Bima (membuka pintu
 * depan) dengan syarat rekaman dihapus:
 *   selamatkan_bima   bawa Bima keluar lebih dulu, apa pun yang terjadi pada bukti
 *   sebar_bukti       kirim bukti ke luar hotel
 *   hapus_rekaman     terima tawaran itu dan hapus rekaman
 *   ungkap_masa_lalu  ungkap siapa yang membuka pintu itu dan siapa Bu Ratna sebenarnya
 *
 * Empat ending: kebenaran_terbuka, keadilan_pahit, hotel_menang, rahasia.
 *
 * Catatan kewaspadaan untuk Tahap B: `sebar_bukti` dengan Bima belum aman selalu menghasilkan Keadilan Pahit, termasuk bila
 * bukti inti yang terverifikasi kurang dari ambang. Bila Fikar lebih suka Hotel Menang untuk kasus itu, ubah satu cabang
 * di endingFor() dan satu tes di test/bab6.flow.test.js.
 */

export const KEPUTUSAN_AKHIR = ['selamatkan_bima', 'sebar_bukti', 'hapus_rekaman', 'ungkap_masa_lalu'];

export const ENDING = {
  kebenaran_terbuka: { id: 'kebenaran_terbuka', label: 'Kebenaran Terbuka' },
  keadilan_pahit: { id: 'keadilan_pahit', label: 'Keadilan Pahit' },
  hotel_menang: { id: 'hotel_menang', label: 'Hotel Menang' },
  rahasia: { id: 'rahasia', label: 'Ending Rahasia' },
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
