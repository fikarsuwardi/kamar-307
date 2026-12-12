/*
 * Pengaturan pemain: volume, teks suara, kurangi kedipan, dan beberapa pilihan kecil.
 * Murni logika. Penyimpanan lewat store yang disuntikkan (lihat save.js).
 */
export const SETTINGS_VERSION = 1;

export const DEFAULT_SETTINGS = Object.freeze({
  v: SETTINGS_VERSION,
  volume: Object.freeze({ master: 0.8, ambience: 0.7, effects: 0.85 }),
  captions: true, // teks untuk suara cerita
  reduceMotion: 'auto', // 'auto' (ikuti sistem), 'ya', 'tidak'
  hintHotspots: false, // tunjukkan titik yang bisa diperiksa
  bigText: false,
});

const REDUCE_VALUES = ['auto', 'ya', 'tidak'];

function clamp01(x, fallback) {
  const n = Number(x);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

export function sanitizeSettings(raw) {
  const d = DEFAULT_SETTINGS;
  const src = raw && typeof raw === 'object' ? raw : {};
  const vol = src.volume && typeof src.volume === 'object' ? src.volume : {};
  return {
    v: SETTINGS_VERSION,
    volume: {
      master: clamp01(vol.master, d.volume.master),
      ambience: clamp01(vol.ambience, d.volume.ambience),
      effects: clamp01(vol.effects, d.volume.effects),
    },
    captions: typeof src.captions === 'boolean' ? src.captions : d.captions,
    reduceMotion: REDUCE_VALUES.includes(src.reduceMotion) ? src.reduceMotion : d.reduceMotion,
    hintHotspots: typeof src.hintHotspots === 'boolean' ? src.hintHotspots : d.hintHotspots,
    bigText: typeof src.bigText === 'boolean' ? src.bigText : d.bigText,
  };
}

// Apakah efek kedip harus dikurangi, mengingat pilihan pemain dan pengaturan sistem.
export function shouldReduceMotion(settings, systemPrefersReduced) {
  if (settings.reduceMotion === 'ya') return true;
  if (settings.reduceMotion === 'tidak') return false;
  return Boolean(systemPrefersReduced);
}

// Pengaturan hidup: perubahan disimpan dan diumumkan lewat bus ('settings:changed').
export function createSettings({ load, save, bus }) {
  let current = sanitizeSettings(load ? load() : null);

  function get() {
    return current;
  }

  function update(patch) {
    const merged = {
      ...current,
      ...patch,
      volume: { ...current.volume, ...(patch && patch.volume ? patch.volume : {}) },
    };
    current = sanitizeSettings(merged);
    if (save) save(current);
    if (bus) bus.emit('settings:changed', current);
    return current;
  }

  function reset() {
    current = sanitizeSettings(null);
    if (save) save(current);
    if (bus) bus.emit('settings:changed', current);
    return current;
  }

  return { get, update, reset };
}
