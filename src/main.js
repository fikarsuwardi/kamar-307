/*
 * Titik masuk. Merakit logika (Game), audio (mesin dan direktur), dan antarmuka.
 * Urutan: storage -> bus -> Game -> pengaturan -> audio -> UI.
 * Tidak ada permintaan jaringan: semua berkas dari asal yang sama dan CSP di index.html menutup sisanya.
 */
import { content } from '../story/index.js';
import { Game, realScheduler } from './core/game.js';
import { createBus } from './core/eventBus.js';
import { createRng } from './core/rng.js';
import { createSettings } from './core/settings.js';
import { createAudioEngine } from '../audio/engine.js';
import { createAudioDirector } from '../audio/director.js';
import { createApp } from './ui/app.js';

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
createApp({ root, game, bus, settings, director });

// Pegangan untuk pemeriksaan otomatis (tools/smoke.mjs). Tidak aktif tanpa ?debug.
if (new URLSearchParams(location.search).has('debug')) {
  window.__k307 = { game, bus, settings, director, engine };
}
