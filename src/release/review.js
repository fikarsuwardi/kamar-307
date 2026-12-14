/*
 * Review pemain (standar rilis Ciptasa no. 6), meniru the-last-shift/src/review.ts dan warung-gosip (modalReview).
 * Dari Pengaturan, pemain yang sudah pernah main bisa mengirim skor 1 sampai 10, teks (boleh kosong), dan nama
 * (atau tanpa nama, anonim) ke laporan pribadi pemilik (https://laporan-game.pages.dev/api/review). Hanya
 * pemilik yang membacanya; review tidak pernah ditampilkan di game atau tempat publik. Satu review per
 * perangkat: kirim lagi mengganti yang lama di laporan. Review terakhir disimpan di `k307:review` untuk
 * mengisi form lagi.
 *
 * Murni: tanpa DOM. Permintaan lewat `fetch` yang diberikan dan penyimpanan lewat `kv`, supaya bisa diuji.
 * Formnya ada di src/ui/reviewForm.js.
 */
import { KEYS } from '../core/save.js';
import { RELEASE } from '../../data/release.js';
import { canSend, sendableHere } from './env.js';
import { deviceId } from './visit.js';

export const REVIEW_VERSION = 1;
export const TEXT_MAX = 1000;
export const NAME_MAX = 30;
export const SCORES = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
// Permintaan yang belum dijawab sampai batas ini dianggap gagal, supaya tombol Kirim kembali.
export const SEND_TIMEOUT_MS = 15000;

export const EMPTY_DRAFT = Object.freeze({ score: null, text: '', name: '', anonymous: false });

export function isScore(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 10;
}

// Isi kiriman untuk satu draf, dipangkas ke batasnya, atau null selama skor belum dipilih. Dikirim anonim,
// nama dikosongkan. `website` adalah kolom jebakan: orang membiarkannya kosong, bot pengisi form tidak.
export function reviewBody(draft, device, version, website = '', gameId = RELEASE.gameId) {
  if (!draft || !isScore(draft.score)) return null;
  return {
    game: gameId,
    device,
    score: draft.score,
    text: String(draft.text ?? '').trim().slice(0, TEXT_MAX),
    name: draft.anonymous ? '' : String(draft.name ?? '').trim().slice(0, NAME_MAX),
    anonymous: draft.anonymous === true,
    version,
    lang: 'id',
    website: String(website ?? ''),
  };
}

// 204 tersimpan, 429 laporan sibuk, selain itu gagal.
export function outcomeOf(status) {
  if (status === 204) return 'sent';
  if (status === 429) return 'busy';
  return 'failed';
}

// Review terakhir yang dikirim perangkat ini, atau null (belum ada, tidak terbaca).
export function loadReview(kv) {
  try {
    const raw = kv.getItem(KEYS.review);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || data.v !== REVIEW_VERSION || !isScore(data.score)) return null;
    return {
      score: data.score,
      text: typeof data.text === 'string' ? data.text.slice(0, TEXT_MAX) : '',
      name: typeof data.name === 'string' ? data.name.slice(0, NAME_MAX) : '',
      anonymous: data.anonymous === true,
      sentAt: typeof data.sentAt === 'number' && Number.isFinite(data.sentAt) ? data.sentAt : 0,
    };
  } catch (e) {
    return null;
  }
}

// Menyimpan review yang baru terkirim. false bila perangkat menolak (tidak merusak apa pun).
export function saveReview(kv, body, sentAt) {
  try {
    kv.setItem(KEYS.review, JSON.stringify({ v: REVIEW_VERSION, score: body.score, text: body.text, name: body.name, anonymous: body.anonymous, sentAt }));
    return true;
  } catch (e) {
    return false;
  }
}

// Mengirim review dan menjawab hasilnya: 'sent', 'offline', 'busy', atau 'failed'. Tidak pernah melempar galat.
// Saat offline ia tidak mencoba sama sekali.
export async function sendReview(body, fetcher, online, { endpoint = RELEASE.endpoints.review, timeoutMs = SEND_TIMEOUT_MS } = {}) {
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

// Pengirim review untuk form. `send(draft, website)` menjawab { outcome, body }:
//   'perlu_skor'  skor belum dipilih (tidak ada yang dikirim)
//   'blocked'     lingkungan ini tidak boleh mengirim (localhost, pratinjau, file://, ?debug): tidak ada yang keluar
//   'offline' | 'busy' | 'failed' | 'sent'  hasil kiriman. Hanya 'sent' yang menyimpan review di `k307:review`.
export function createReviewSender({ kv, env, fetch: fetcher, version, now = () => Date.now(), random = Math.random, config = RELEASE, timeoutMs = SEND_TIMEOUT_MS }) {
  return {
    load: () => loadReview(kv),
    async send(draft, website = '') {
      if (!draft || !isScore(draft.score)) return { outcome: 'perlu_skor', body: null };
      const e = env();
      // Di lingkungan yang tidak boleh mengirim, id perangkat pun tidak dibuat.
      if (!sendableHere(e, config)) return { outcome: 'blocked', body: null };
      const body = reviewBody(draft, deviceId(kv, random), version, website, config.gameId);
      const outcome = await sendReview(body, fetcher, canSend(e, config), { endpoint: config.endpoints.review, timeoutMs });
      if (outcome === 'sent') saveReview(kv, body, now());
      return { outcome, body };
    },
  };
}
