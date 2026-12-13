/*
 * Penyimpanan di localStorage. Semua kunci berprefiks `k307:` dan simpanan punya nomor versi.
 *
 *   k307:save       simpanan permainan { v, savedAt, state }
 *   k307:rewind     salinan simpanan tepat sebelum keputusan akhir diambil (Bab 6 Tahap B), untuk "Coba keputusan lain".
 *                   Bentuk sama dengan k307:save. Hilang bersama simpanan (permainan baru, hapus simpanan).
 *   k307:endings    daftar id ending yang pernah dicapai (JSON array). Meta lintas permainan: tidak ikut terhapus.
 *   k307:settings   pengaturan pemain
 *   k307:device, k307:nickname, k307:location, k307:review
 *                   dicadangkan untuk standar rilis Ciptasa (belum dipakai di tahap fondasi)
 *
 * Storage disuntikkan (getItem/setItem/removeItem) supaya modul ini bisa diuji tanpa browser dan
 * tidak pecah bila browser menolak localStorage (mode privat): kegagalan jatuh ke memori.
 */
import { normalizeState } from './state.js';

export const STORAGE_PREFIX = 'k307:';
export const SAVE_VERSION = 1;

export const KEYS = Object.freeze({
  save: STORAGE_PREFIX + 'save',
  rewind: STORAGE_PREFIX + 'rewind',
  endings: STORAGE_PREFIX + 'endings',
  settings: STORAGE_PREFIX + 'settings',
  device: STORAGE_PREFIX + 'device',
  nickname: STORAGE_PREFIX + 'nickname',
  location: STORAGE_PREFIX + 'location',
  review: STORAGE_PREFIX + 'review',
});

export function createMemoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    keys: () => [...m.keys()],
  };
}

// Membungkus storage yang mungkin melempar galat. Bila gagal, pakai memori.
export function safeStorage(storage) {
  const fallback = createMemoryStorage();
  let broken = !storage;
  return {
    getItem(k) {
      if (!broken) {
        try {
          return storage.getItem(k);
        } catch (e) {
          broken = true;
        }
      }
      return fallback.getItem(k);
    },
    setItem(k, v) {
      if (!broken) {
        try {
          storage.setItem(k, v);
          return true;
        } catch (e) {
          broken = true;
        }
      }
      fallback.setItem(k, v);
      return false;
    },
    removeItem(k) {
      if (!broken) {
        try {
          storage.removeItem(k);
          return;
        } catch (e) {
          broken = true;
        }
      }
      fallback.removeItem(k);
    },
    get persistent() {
      return !broken;
    },
  };
}

// Tabel migrasi: MIGRATIONS[n] mengubah simpanan versi n menjadi versi n + 1.
export const MIGRATIONS = {};

export function migrateSave(raw, migrations = MIGRATIONS, target = SAVE_VERSION) {
  if (!raw || typeof raw !== 'object') return null;
  let cur = raw;
  let v = cur.v;
  if (!Number.isInteger(v) || v < 1) return null;
  if (v > target) return null; // dari versi yang lebih baru: jangan ditebak
  while (v < target) {
    const step = migrations[v];
    if (typeof step !== 'function') return null;
    cur = step(cur);
    if (!cur || typeof cur !== 'object') return null;
    v += 1;
    cur = { ...cur, v };
  }
  return cur;
}

export function createSaveStore(storageLike, content, registry, now = () => Date.now()) {
  const storage = safeStorage(storageLike);

  function readRaw(key = KEYS.save) {
    const text = storage.getItem(key);
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  }

  function exists() {
    return read().ok;
  }

  function readKey(key) {
    const raw = readRaw(key);
    if (!raw) return { ok: false, reason: 'kosong' };
    const migrated = migrateSave(raw);
    if (!migrated) return { ok: false, reason: 'versi_tidak_dikenal' };
    const norm = normalizeState(migrated.state, content, registry);
    if (!norm.ok) return { ok: false, reason: norm.reason };
    return { ok: true, state: norm.state, savedAt: migrated.savedAt || null };
  }

  function read() {
    return readKey(KEYS.save);
  }

  function write(state) {
    const payload = { v: SAVE_VERSION, savedAt: now(), state };
    return storage.setItem(KEYS.save, JSON.stringify(payload));
  }

  // Menghapus simpanan dan salinan "sebelum keputusan akhir" yang menyertainya. Daftar ending tidak disentuh.
  function clear() {
    storage.removeItem(KEYS.save);
    storage.removeItem(KEYS.rewind);
  }

  // Salinan sebelum keputusan akhir (Bab 6 Tahap B). Bentuknya sama dengan simpanan biasa.
  function writeRewind(state) {
    const payload = { v: SAVE_VERSION, savedAt: now(), state };
    return storage.setItem(KEYS.rewind, JSON.stringify(payload));
  }

  function readRewind() {
    return readKey(KEYS.rewind);
  }

  function clearRewind() {
    storage.removeItem(KEYS.rewind);
  }

  // Ending yang pernah dicapai, urut sesuai pertama kali dicapai.
  function readEndings() {
    const raw = readRaw(KEYS.endings);
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  }

  function recordEnding(id) {
    const list = readEndings();
    if (!list.includes(id)) {
      list.push(id);
      storage.setItem(KEYS.endings, JSON.stringify(list));
    }
    return list;
  }

  // Pengaturan memakai kunci sendiri supaya menghapus simpanan tidak ikut menghapusnya.
  function readSettings() {
    const text = storage.getItem(KEYS.settings);
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  }

  function writeSettings(settings) {
    return storage.setItem(KEYS.settings, JSON.stringify(settings));
  }

  return { exists, read, write, clear, writeRewind, readRewind, clearRewind, readEndings, recordEnding, readSettings, writeSettings, storage };
}
