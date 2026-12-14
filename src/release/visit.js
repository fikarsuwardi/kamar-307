/*
 * Pencatat kunjungan (standar rilis Ciptasa no. 1), sama dengan warung-gosip/kunjungan.js dan
 * the-last-shift/src/visitLog.ts. Sekali per halaman dibuka, game di situs live mengirim satu catatan kecil
 * ke laporan pribadi pemilik (https://laporan-game.pages.dev, proyek terpisah): id acak perangkat ini,
 * versi game, browser, layar, dan bahasa. Laporan menambah perkiraan kota dan negara dari Cloudflare;
 * alamat IP tidak pernah disimpan.
 *
 * Kirim lalu lupakan: game tidak menunggu dan kegagalan diabaikan. Tidak ada yang dikirim dari localhost,
 * file://, alamat pratinjau Pages, dengan ?debug dalam bentuk apa pun, atau saat offline (aturannya di env.js).
 * Simpanan permainan (`k307:save`) tidak disentuh: id perangkat punya kunci sendiri (`k307:device`).
 */
import { KEYS } from '../core/save.js';
import { RELEASE } from '../../data/release.js';
import { canSend } from './env.js';

const DEVICE_RE = /^[a-z0-9]{20}$/;

// Id acak perangkat ini (bukan sidik jari: dibuat sekali dan disimpan di browser ini).
export function randomDeviceId(random = Math.random) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 20; i++) id += chars[Math.floor(random() * chars.length) % chars.length];
  return id;
}

// Id perangkat di `k307:device`. Review, nama panggilan, dan lokasi memakai id yang sama.
export function deviceId(kv, random = Math.random) {
  try {
    const known = kv.getItem(KEYS.device);
    if (known && DEVICE_RE.test(known)) return known;
  } catch (e) {
    /* jatuh ke id baru */
  }
  const id = randomDeviceId(random);
  try {
    kv.setItem(KEYS.device, id);
  } catch (e) {
    /* id ini hanya berlaku di halaman ini */
  }
  return id;
}

export function timeZoneOf() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch (e) {
    return null;
  }
}

// Isi catatan: bentuk yang diminta `POST /api/visit` di laporan-game. `src` = { navigator, screen, win, timeZone }.
export function visitPayload(src, device, hints, version, gameId = RELEASE.gameId) {
  const nav = src.navigator || {};
  const scr = src.screen || {};
  const win = src.win || {};
  const num = (x) => (x === undefined || x === null ? null : x);
  return {
    game: gameId,
    device,
    version,
    ua: nav.userAgent || null,
    model: (hints && hints.model) || null,
    osVersion: (hints && hints.platformVersion) || null,
    platform: nav.platform || null,
    lang: nav.language || null,
    tz: src.timeZone || null,
    screenW: num(scr.width),
    screenH: num(scr.height),
    windowW: num(win.innerWidth),
    windowH: num(win.innerHeight),
    touch: num(nav.maxTouchPoints),
    cores: num(nav.hardwareConcurrency),
    memoryGb: num(nav.deviceMemory),
  };
}

// User-Agent Client Hints (hanya browser Chromium), paling lama ditunggu 1 detik.
export async function clientHints(nav, timeoutMs = 1000) {
  const data = nav && nav.userAgentData;
  if (!data || !data.getHighEntropyValues) return null;
  let timer;
  try {
    return await Promise.race([
      data.getHighEntropyValues(['model', 'platformVersion']),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Pencatat sekali per halaman dibuka. Mengembalikan fungsi `log()` yang tidak pernah melempar galat dan
// menjawab: 'dikirim', 'dilewati' (lingkungan tidak boleh), 'diulang' (sudah pernah), atau 'gagal'.
export function createVisitLogger({ kv, env, navigator: nav, screen, win, fetch: fetcher, version, endpoint = RELEASE.endpoints.visit, hintsTimeoutMs = 1000, random = Math.random, config = RELEASE }) {
  let called = false;
  return async function log() {
    if (called) return 'diulang';
    called = true;
    if (!canSend(env(), config)) return 'dilewati';
    try {
      const hints = await clientHints(nav, hintsTimeoutMs);
      const body = JSON.stringify(visitPayload({ navigator: nav, screen, win, timeZone: timeZoneOf() }, deviceId(kv, random), hints, version, config.gameId));
      // text/plain menjaganya permintaan sederhana: tanpa preflight, tidak ada yang ditunggu.
      const blob = new Blob([body], { type: 'text/plain' });
      if (!(nav.sendBeacon && nav.sendBeacon(endpoint, blob))) {
        await fetcher(endpoint, { method: 'POST', body: blob, mode: 'no-cors', keepalive: true });
      }
      return 'dikirim';
    } catch (e) {
      return 'gagal'; // catatan ini opsional
    }
  };
}
