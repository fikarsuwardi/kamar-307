/*
 * Perakit standar rilis Ciptasa: satu objek `release` yang dipegang UI. Menyatukan lingkungan (env.js),
 * pencatat kunjungan, nama panggilan, penanya lokasi, dan pengirim review dengan satu id perangkat dan satu
 * penyimpanan (`kv`, lihat core/save.js). Semua dari luar disuntikkan, jadi bisa diuji tanpa browser.
 *
 *   release.on(nama)        apakah fitur menyala (RELEASE.enabled dan flag-nya)
 *   release.logVisit()      catatan kunjungan sekali per halaman dibuka (tidak melempar galat)
 *   release.nickname        { MIN, MAX, clean, valid, load, save, sync }
 *   release.location        { start(onDue), isDue(), answer(pilihan) }
 *   release.review          { load, send(draft, website) }
 *   release.links           { trakteer, kofi }
 *   release.version         versi game yang dikirim
 */
import { RELEASE, featureOn } from '../../data/release.js';
import { realScheduler } from '../core/game.js';
import { browserEnv } from './env.js';
import { createVisitLogger, deviceId } from './visit.js';
import { NICKNAME_MAX, NICKNAME_MIN, cleanNickname, createNicknameSync, isNickname, loadNickname, saveNickname } from './nickname.js';
import { createLocationAsker } from './location.js';
import { createReviewSender } from './review.js';

export function createRelease({ kv, win, config = RELEASE, env = browserEnv(win), timers = realScheduler(), random = Math.random, now = () => Date.now() }) {
  const fetcher = (url, init) => win.fetch(url, init);
  const device = () => deviceId(kv, random);
  const on = (name) => featureOn(name, config);

  const visit = createVisitLogger({ kv, env, navigator: win.navigator, screen: win.screen, win, fetch: fetcher, version: config.version, random, config });
  const syncNickname = createNicknameSync({ kv, env, fetch: fetcher, device, config });
  const location = createLocationAsker({ kv, env, timers, geolocation: () => win.navigator.geolocation, fetch: fetcher, device, config });
  const review = createReviewSender({ kv, env, fetch: fetcher, version: config.version, now, random, config });

  return {
    config,
    version: config.version,
    links: config.links,
    env,
    device,
    on,
    logVisit: () => (on('visitLog') ? visit() : Promise.resolve('mati')),
    nickname: {
      MIN: NICKNAME_MIN,
      MAX: NICKNAME_MAX,
      clean: cleanNickname,
      valid: isNickname,
      load: () => loadNickname(kv),
      save: (name) => saveNickname(kv, name),
      sync: () => (on('nickname') ? syncNickname() : Promise.resolve('mati')),
    },
    location: {
      start: (onDue) => (on('locationCard') ? location.start(onDue) : false),
      isDue: () => on('locationCard') && location.isDue(),
      answer: (choice) => location.answer(choice),
    },
    review: {
      load: review.load,
      send: review.send,
    },
  };
}
