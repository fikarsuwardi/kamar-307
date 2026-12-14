/*
 * Tempat game berjalan dan apa yang boleh dikirim dari sana (standar rilis Ciptasa). Murni: tidak membaca
 * window sendiri. Pemanggil memberi "lingkungan" berupa fungsi yang mengembalikan
 * { host, online, debug, rilis, hasGeolocation }, supaya semua aturan bisa diuji di Node.
 *
 *   Kunjungan, nama panggilan, review : situs live atau salinan itch.io, online, tanpa ?debug
 *   Lokasi                            : situs live saja (bukan itch.io), tanpa ?debug
 *   Kartu lokasi tampil               : situs live, atau ?debug&rilis (uji, tidak pernah mengirim)
 *
 * Dari localhost, file://, alamat pratinjau Pages (misalnya abc123.kamar-307.pages.dev), saat offline,
 * atau dengan ?debug dalam bentuk apa pun, tidak ada yang keluar.
 */
import { RELEASE } from '../../data/release.js';

export function isLiveHost(host, config = RELEASE) {
  return config.liveHosts.includes(host);
}

export function isItchHost(host, config = RELEASE) {
  return config.itchHosts.includes(host);
}

// Host yang boleh mengirim (tanpa memeriksa koneksi): situs live atau itch.io, dan bukan mode debug.
export function sendableHere({ host, debug }, config = RELEASE) {
  return (isLiveHost(host, config) || isItchHost(host, config)) && !debug;
}

// Kunjungan, nama panggilan, dan review.
export function canSend(env, config = RELEASE) {
  return sendableHere(env, config) && env.online !== false;
}

// Lokasi: hanya situs live, tidak pernah itch.io.
export function canSendLocation({ host, debug }, config = RELEASE) {
  return isLiveHost(host, config) && !debug;
}

// Kartu lokasi: bukan itch.io, browser bisa memberi lokasi, belum dijawab, dan di situs live (atau uji ?debug&rilis).
export function shouldAskLocation({ host, hasGeolocation, debug, rilis }, answer, config = RELEASE) {
  if (isItchHost(host, config)) return false;
  if (!hasGeolocation || answer !== null) return false;
  return isLiveHost(host, config) || Boolean(debug && rilis);
}

// ?debug (dengan atau tanpa nilai) dan ?rilis dari query string.
export function readFlags(search) {
  const q = new URLSearchParams(search || '');
  return { debug: q.has('debug'), rilis: q.has('rilis') };
}

// Lingkungan nyata dari window. Dibaca saat diminta, jadi status online selalu terbaru.
export function browserEnv(win) {
  const flags = readFlags(win.location.search);
  return () => ({
    host: win.location.hostname,
    online: win.navigator.onLine !== false,
    debug: flags.debug,
    rilis: flags.rilis,
    hasGeolocation: 'geolocation' in win.navigator,
  });
}
