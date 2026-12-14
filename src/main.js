/*
 * Titik masuk. Merakit logika (Game), audio (mesin dan direktur), dan antarmuka.
 * Urutan: storage -> bus -> Game -> pengaturan -> audio -> UI.
 * Jaringan: semua berkas dari asal yang sama. Satu-satunya permintaan keluar adalah ke laporan-game (standar rilis
 * Ciptasa), hanya dari situs live atau itch.io dan tidak pernah dengan ?debug (aturannya di src/release/env.js).
 * CSP di index.html menutup yang lain.
 */
import { content } from '../story/index.js';
import { Game, realScheduler } from './core/game.js';
import { createBus } from './core/eventBus.js';
import { createRng } from './core/rng.js';
import { createSettings } from './core/settings.js';
import { createAudioEngine } from '../audio/engine.js';
import { createAudioDirector } from '../audio/director.js';
import { createApp } from './ui/app.js';
import { createRelease } from './release/index.js';

function pickStorage() {
  try {
    return window.localStorage;
  } catch (e) {
    return null; // privasi ketat: Game jatuh ke penyimpanan memori
  }
}

const root = document.getElementById('app');
root.replaceChildren();

const seed = Date.now() >>> 0;
const bus = createBus();
const game = new Game({ content, storage: pickStorage(), bus, rng: createRng(seed) });
const settings = createSettings({
  load: () => game.store.readSettings(),
  save: (s) => game.store.writeSettings(s),
  bus,
});
const engine = createAudioEngine();
const director = createAudioDirector({ bus, engine, settings, rng: createRng(seed ^ 0x9e3779b9), timers: realScheduler() });
// Standar rilis Ciptasa: satu penyimpanan dengan Game (kunci k307:device, nickname, location, review di dalamnya).
const release = createRelease({ kv: game.store.storage, win: window });
createApp({ root, game, bus, settings, director, release });
release.logVisit();
// Nama panggilan yang belum sampai ke laporan dikirim ulang tiap halaman dibuka.
release.nickname.sync();

// Pegangan untuk pemeriksaan otomatis (tools/smoke.mjs). Tidak aktif tanpa ?debug.
if (new URLSearchParams(location.search).has('debug')) {
  window.__k307 = { game, bus, settings, director, engine, release };
}
