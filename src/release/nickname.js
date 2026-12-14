/*
 * Nama panggilan pemain (standar rilis Ciptasa no. 2), meniru the-last-shift/src/nickname.ts dan
 * warung-gosip/nama.js. Sebelum main (Mulai, atau Lanjutkan bila belum ada nama), game meminta sekali nama
 * panggilan 2 sampai 20 karakter (kartunya di src/ui/nicknameCard.js), dan bisa diubah di Pengaturan.
 * Bukan akun: tanpa kata sandi. Nama dikirim ke laporan pribadi pemilik
 * (https://laporan-game.pages.dev/api/nama) bersama id perangkat catatan kunjungan, dan hanya pemilik yang
 * membacanya di sana.
 *
 * Nama punya kunci sendiri (`k307:nickname`, bentuk { v, name, sent }): simpanan permainan (`k307:save`),
 * salinan keputusan, daftar ending, dan pengaturan beserta bentuknya TIDAK disentuh, jadi simpanan dari
 * sebelum ada nama tetap termuat persis seperti semula. Hapus simpanan juga tidak menghapus nama.
 *
 * Murni: tanpa DOM. Permintaan lewat `fetch` yang diberikan dan penyimpanan lewat `kv`, supaya bisa diuji.
 */
import { KEYS } from '../core/save.js';
import { RELEASE } from '../../data/release.js';
import { sendableHere } from './env.js';

export const NICKNAME_VERSION = 1;
// Panjang dalam karakter (emoji dihitung satu), batas yang sama dengan laporan.
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;
// Permintaan yang belum dijawab sampai batas ini dianggap gagal; halaman berikutnya mencoba lagi.
export const SEND_TIMEOUT_MS = 15000;

// Dibersihkan seperti laporan membersihkannya: karakter kendali jadi spasi, spasi beruntun jadi satu,
// dipangkas, dipotong ke NICKNAME_MAX karakter.
export function cleanNickname(raw) {
  const tidy = String(raw ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...tidy].slice(0, NICKNAME_MAX).join('').trim();
}

// Benar untuk nama yang sudah dibersihkan dan diterima laporan.
export function isNickname(name) {
  if (typeof name !== 'string') return false;
  const length = [...name].length;
  return length >= NICKNAME_MIN && length <= NICKNAME_MAX && cleanNickname(name) === name;
}

export function nicknameBody(device, name, gameId = RELEASE.gameId) {
  return { game: gameId, device, name };
}

// { name, sent } atau null (belum ada, tidak terbaca, atau versi tidak dikenal).
export function loadNickname(kv) {
  try {
    const raw = kv.getItem(KEYS.nickname);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || data.v !== NICKNAME_VERSION) return null;
    if (typeof data.name !== 'string' || !isNickname(data.name)) return null;
    return { name: data.name, sent: data.sent === true };
  } catch (e) {
    return null;
  }
}

function write(kv, value) {
  try {
    kv.setItem(KEYS.nickname, JSON.stringify({ v: NICKNAME_VERSION, name: value.name, sent: value.sent }));
    return true;
  } catch (e) {
    return false;
  }
}

// Menyimpan nama baru atau yang diubah, belum terkirim. Nama yang sama tetap membawa tanda terkirimnya.
// Menolak (false) nama yang tidak sah.
export function saveNickname(kv, name) {
  if (!isNickname(name)) return false;
  const before = loadNickname(kv);
  return write(kv, { name, sent: Boolean(before && before.name === name && before.sent) });
}

// Menandai `name` sudah diterima laporan, kecuali pemain mengubahnya saat sedang dikirim.
export function markSent(kv, name) {
  const now = loadNickname(kv);
  if (!now || now.name !== name) return false;
  return now.sent || write(kv, { name, sent: true });
}

// 204 diterima, 429 laporan sibuk, selain itu gagal.
export function outcomeOf(status) {
  if (status === 204) return 'sent';
  if (status === 429) return 'busy';
  return 'failed';
}

// Mengirim nama dan menjawab hasilnya: 'sent', 'offline', 'busy', atau 'failed'. Tidak pernah melempar galat.
export async function sendNickname(body, fetcher, online, { endpoint = RELEASE.endpoints.nickname, timeoutMs = SEND_TIMEOUT_MS } = {}) {
  if (!online) return 'offline';
  const abort = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => abort && abort.abort(), timeoutMs);
  try {
    // Teks JSON sebagai text/plain: permintaan sederhana, tanpa preflight.
    const response = await fetcher(endpoint, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(body),
      signal: abort ? abort.signal : undefined,
    });
    return outcomeOf(response.status);
  } catch (e) {
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

// Pengirim nama yang tersimpan. `sync()` mengirim bila laporan belum punya nama ini: sesudah nama diisi atau
// diubah, dan tiap halaman dibuka sampai berhasil (offline, 429, dan galat dicoba lagi lain kali). Satu kiriman
// sekali jalan, supaya nama lama tidak tiba sesudah nama penggantinya. Menjawab 'sent', 'offline', 'busy',
// 'failed', 'dilewati' (lingkungan tidak boleh mengirim), atau 'tidak_perlu' (belum ada nama atau sudah terkirim).
export function createNicknameSync({ kv, env, fetch: fetcher, device, config = RELEASE, timeoutMs = SEND_TIMEOUT_MS }) {
  let queue = Promise.resolve();
  async function once() {
    const stored = loadNickname(kv);
    if (!stored || stored.sent) return 'tidak_perlu';
    const e = env();
    if (!sendableHere(e, config)) return 'dilewati';
    const outcome = await sendNickname(nicknameBody(device(), stored.name, config.gameId), fetcher, e.online !== false, { endpoint: config.endpoints.nickname, timeoutMs });
    if (outcome === 'sent') markSent(kv, stored.name);
    return outcome;
  }
  return function sync() {
    const run = queue.then(once, once).catch(() => 'failed');
    queue = run;
    return run;
  };
}
