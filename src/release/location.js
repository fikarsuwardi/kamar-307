/*
 * Lokasi kasar pemain (standar rilis Ciptasa no. 5), meniru the-last-shift/src/location.ts dan
 * warung-gosip/lokasi.js. 15 detik setelah permainan dimulai, kartu kecil (src/ui/locationCard.js) bertanya
 * apakah game boleh tahu kira-kira lokasi pemain, hanya untuk statistik. Izin lokasi browser baru diminta
 * setelah pemain menekan Boleh. Koordinat dibulatkan 2 desimal (sekitar 1 km) sebelum keluar dari perangkat
 * dan dikirim sekali ke laporan pribadi pemilik (https://laporan-game.pages.dev/api/lokasi). Jawaban apa pun
 * disimpan (`k307:location`: yes atau no), jadi kartu tidak muncul lagi. Tidak pernah di itch.io. Game tidak
 * menunggunya dan setiap kegagalan diabaikan.
 *
 * Murni: tanpa DOM. Waktu, penyimpanan, geolocation, dan fetch disuntikkan.
 */
import { KEYS } from '../core/save.js';
import { RELEASE } from '../../data/release.js';
import { canSendLocation, shouldAskLocation } from './env.js';

// Selama awal permainan pemain tidak diganggu.
export const ASK_DELAY_MS = 15000;
// Lokasi kasar sudah cukup; posisi sampai sehari yang lalu pun boleh.
export const GEO_OPTIONS = Object.freeze({ enableHighAccuracy: false, timeout: 15000, maximumAge: 24 * 60 * 60 * 1000 });

// 2 desimal, sekitar 1 km.
export function roundCoord(value) {
  return Math.round(value * 100) / 100;
}

// Isi kiriman untuk satu posisi, atau null bila yang diberikan browser tidak masuk akal.
export function locationBody(device, coords, gameId = RELEASE.gameId) {
  const { latitude, longitude, accuracy } = coords || {};
  if (![latitude, longitude, accuracy].every(Number.isFinite)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0) return null;
  return { game: gameId, device, lat: roundCoord(latitude), lon: roundCoord(longitude), akurasi: Math.round(accuracy) };
}

// Jawaban perangkat ini ('yes' atau 'no'), atau null (belum ada, tidak terbaca).
export function loadAnswer(kv) {
  try {
    const raw = kv.getItem(KEYS.location);
    return raw === 'yes' || raw === 'no' ? raw : null;
  } catch (e) {
    return null;
  }
}

// Menyimpan jawaban. false bila perangkat menolak (kartu tetap hilang di halaman ini).
export function saveAnswer(kv, answer) {
  if (answer !== 'yes' && answer !== 'no') return false;
  try {
    kv.setItem(KEYS.location, answer);
    return true;
  } catch (e) {
    return false;
  }
}

// Mengirim posisi sekali. Tidak pernah melempar galat; tidak ada yang dibaca kembali.
export async function sendLocation(body, fetcher, endpoint = RELEASE.endpoints.location) {
  try {
    // Teks JSON sebagai text/plain: permintaan sederhana, tanpa preflight.
    await fetcher(endpoint, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(body),
      keepalive: true,
    });
    return true;
  } catch (e) {
    return false; // lokasi opsional
  }
}

// Penanya lokasi. `start(onDue)` dipanggil saat permainan dimulai (Mulai atau Lanjutkan): sekali per halaman
// dibuka, ia menjadwalkan kartu 15 detik kemudian bila lingkungan dan jawaban tersimpan membolehkan.
// `isDue()` benar sejak jadwalnya habis sampai pemain menjawab. `answer('yes' | 'no')` menyimpan jawaban dan,
// untuk 'yes', baru saat itu meminta posisi ke browser dan mengirimnya (situs live saja).
export function createLocationAsker({ kv, env, timers, geolocation, fetch: fetcher, device, delayMs = ASK_DELAY_MS, config = RELEASE }) {
  let scheduled = false;
  let due = false;
  return {
    start(onDue) {
      if (scheduled) return false;
      scheduled = true;
      if (!shouldAskLocation(env(), loadAnswer(kv), config)) return false;
      timers.set(() => {
        due = true;
        if (onDue) onDue();
      }, delayMs);
      return true;
    },
    isDue: () => due && loadAnswer(kv) === null,
    answer(choice) {
      saveAnswer(kv, choice);
      due = false;
      if (choice === 'yes') locate({ geolocation: geolocation(), env, device, fetcher, config });
    },
  };
}

// Setelah Boleh: browser meminta izinnya sendiri, lalu posisi dikirim sekali (situs live saja).
export function locate({ geolocation, env, device, fetcher, config = RELEASE }) {
  try {
    if (!geolocation) return false;
    geolocation.getCurrentPosition(
      (pos) => {
        const body = locationBody(device(), pos && pos.coords, config.gameId);
        if (body && canSendLocation(env(), config)) void sendLocation(body, fetcher, config.endpoints.location);
      },
      () => {
        /* ditolak atau gagal: diam saja */
      },
      GEO_OPTIONS,
    );
    return true;
  } catch (e) {
    return false; // lokasi opsional
  }
}
