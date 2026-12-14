/*
 * Standar rilis game baru Ciptasa (versi 0.8.0: SEMUANYA SUDAH DIPASANG). Logika murninya ada di
 * src/release/, tampilannya di src/ui/ (kartu nama, kartu lokasi, form review, bagian rilis di Pengaturan).
 * Berkas ini hanya memuat saklar, tautan, titik akhir, dan host. CSP di index.html mengizinkan
 * `connect-src 'self' https://laporan-game.pages.dev` dan tidak ada yang lain.
 *
 * Enam standar (lihat docs/roadmap.md bagian "Syarat sebelum rilis"):
 *   1. Pencatat kunjungan ke laporan-game plus satu kalimat pemberitahuan di Pengaturan   (visitLog)
 *   2. Nama panggilan wajib 2 sampai 20 karakter sebelum main, dikirim ke laporan-game,
 *      tanpa merusak progres                                                              (nickname)
 *   3. Menu Pengaturan yang bisa dibuka dari layar judul dan saat main (selalu ada, tanpa saklar)
 *   4. Tombol Trakteer dan Ko-fi, selalu berdua, tautan biasa di tab baru                  (support)
 *   5. Kartu lokasi izin opsional 15 detik setelah main dimulai, tidak tampil di itch.io   (locationCard)
 *   6. Form review di Pengaturan setelah pernah main                                       (review)
 *
 * Aturan pengiriman (src/release/env.js):
 *   - Kunjungan, nama panggilan, dan review hanya dikirim dari host di liveHosts atau itchHosts, saat online,
 *     dan tidak pernah dengan ?debug dalam bentuk apa pun. Dari localhost, file://, alamat pratinjau Pages,
 *     atau saat offline tidak ada yang keluar.
 *   - Lokasi hanya dikirim dari host di liveHosts (bukan itch.io), tidak pernah dengan ?debug.
 *   - Kartu lokasi hanya tampil di liveHosts. Untuk uji, `?debug&rilis` memaksanya tampil, tanpa mengirim apa pun.
 *
 * Saat deploy pertama: pastikan host live yang sebenarnya sama dengan isi liveHosts (nama proyek Pages
 * ditentukan saat proyek dibuat), lalu daftarkan game di laporan-game (lib/games.ts, proyek terpisah).
 */
export const RELEASE = Object.freeze({
  gameId: 'kamar-307',
  // Versi game yang dikirim di catatan kunjungan dan review. Harus sama dengan package.json (dijaga tes).
  version: '0.8.0',
  // Satu saklar besar. Selama false, tidak ada fitur rilis yang aktif walau flag di bawah true.
  enabled: true,
  features: Object.freeze({
    visitLog: true, // 1
    nickname: true, // 2
    support: true, // 4
    locationCard: true, // 5
    review: true, // 6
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
  // Host situs live. Dugaan mengikuti pola warung-gosip: dikonfirmasi saat deploy pertama (setelah Fikar meminta).
  liveHosts: Object.freeze(['kamar-307.pages.dev']),
  // itch.io menjalankan build yang sama di iframe pada host ini; laporan menandai versinya " itch".
  itchHosts: Object.freeze(['html-classic.itch.zone']),
});

export function featureOn(name, release = RELEASE) {
  return release.enabled === true && release.features[name] === true;
}
