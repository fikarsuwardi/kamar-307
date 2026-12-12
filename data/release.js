/*
 * Tempat untuk standar rilis game baru Ciptasa. Di tahap fondasi SEMUANYA MATI dan tidak ada
 * antarmuka yang tampil. Tidak ada permintaan jaringan keluar, dan CSP di index.html masih
 * `connect-src 'self'`.
 *
 * Enam standar (wajib ada sebelum deploy pertama, lihat docs/roadmap.md bagian "Syarat sebelum rilis"):
 *   1. Pencatat kunjungan ke laporan-game plus satu kalimat pemberitahuan di Pengaturan
 *   2. Nama panggilan wajib 2 sampai 20 karakter sebelum main, dikirim ke laporan-game, tanpa merusak progres
 *   3. Menu Pengaturan yang bisa dibuka dari layar judul dan saat main (SUDAH ADA)
 *   4. Tombol Trakteer dan Ko-fi, selalu berdua, tautan biasa di tab baru
 *   5. Kartu lokasi izin opsional 15 detik setelah main dimulai, tidak tampil di itch.io
 *   6. Form review di Pengaturan setelah pernah main
 *
 * Cara mengaktifkan satu fitur nanti: tulis modulnya di src/release/, ubah flag di bawah, ubah CSP
 * (connect-src) di index.html, lalu tambahkan komponennya ke slot di panel Pengaturan
 * (src/ui/settingsPanel.js memanggil renderReleaseSlot).
 */
export const RELEASE = Object.freeze({
  gameId: 'kamar-307',
  // Satu saklar besar. Selama false, tidak ada fitur rilis yang aktif walau flag di bawah true.
  enabled: false,
  features: Object.freeze({
    visitLog: false, // 1
    nickname: false, // 2
    support: false, // 4
    locationCard: false, // 5
    review: false, // 6
  }),
  links: Object.freeze({
    trakteer: 'https://trakteer.id/fikarsuwardi/tip',
    kofi: 'https://ko-fi.com/freebenchtools/tip/',
  }),
  // Titik akhir laporan-game (proyek terpisah). Pola yang sama dengan warung-gosip dan the-last-shift.
  endpoints: Object.freeze({
    visit: 'https://laporan-game.pages.dev/api/visit',
    nickname: 'https://laporan-game.pages.dev/api/nama',
    location: 'https://laporan-game.pages.dev/api/lokasi',
    review: 'https://laporan-game.pages.dev/api/review',
  }),
  // Host situs live ditentukan saat deploy pertama (setelah Fikar meminta). Kosong = tidak ada yang dikirim.
  liveHosts: Object.freeze([]),
  itchHosts: Object.freeze(['html-classic.itch.zone']),
});

export function featureOn(name) {
  return RELEASE.enabled && RELEASE.features[name] === true;
}
