/*
 * Direktur audio: jembatan dari event bus permainan ke mesin audio.
 *
 * Logika cerita hanya menyebut id peristiwa ('audio:event'). Direktur yang tahu artinya:
 *   - peta peristiwa -> langkah suara berwaktu (audio/events.js), diputar lewat engine.play
 *   - teks suara (caption) untuk tiap suara cerita, dengan waktu mengikuti irama ucapan
 *   - keheningan mendadak (engine.silence + peristiwa 'audio:silence' agar tampilan ikut hening)
 *   - langkah `stop` (engine.stopSfx) dan pembatalan semua suara bila urutan cerita dilewati ('sequence:skipped')
 *   - ambience per bab dan campuran per ruangan
 *   - suara acak berbeda-beda (audio/scheduler.js), tidak diputar saat urutan cerita atau keheningan
 *   - volume dari Pengaturan
 *
 * Tanpa Web Audio (atau sebelum gestur pertama), direktur tetap menjalankan teks suara dan
 * keheningan, jadi cerita tetap terbaca dan semua logika yang bergantung padanya tetap benar.
 *
 * Direktur menerbitkan ke bus:
 *   'audio:caption' { text, speaker, kind: 'bicara'|'bunyi', ms }
 *   'audio:silence' { phase: 'start'|'end', ms, total }
 *   'audio:played'  { cue, dir, dist, gain, source: 'cerita'|'acak'|'uji', played }
 *   'audio:unknown' { id }
 */
import { resolveAudioEvent } from './events.js';
import { chapterAudio, AMBIENCE_PROFILES, ROOM_MIX } from './ambience.js';
import { createRandomScheduler } from './scheduler.js';
import { speechPlan, isSpeechCue } from './synth.js';

const CAPTION_LINGER_MS = 1600;
const SOUND_CAPTION_MS = 3200;

export function createAudioDirector({ bus, engine, settings, rng, timers }) {
  const pending = new Set(); // id pewaktu langkah yang belum jalan
  let active = false; // sedang dalam permainan
  let chapter = null;
  let roomId = null;
  let busy = false; // urutan cerita berjalan
  let silentCount = 0;
  let randomScheduler = null;
  let randomTimer = null;
  const offs = [];

  const after = (ms, fn) => {
    if (!(ms > 0)) {
      fn();
      return null;
    }
    const id = timers.set(() => {
      pending.delete(id);
      fn();
    }, ms);
    pending.add(id);
    return id;
  };

  function cancelPending() {
    for (const id of pending) timers.clear(id);
    pending.clear();
  }

  // ---------- Peristiwa cerita ----------

  function caption(text, speaker, kind, ms) {
    bus.emit('audio:caption', { text, speaker: speaker || null, kind, ms });
  }

  function doSilence(ms, total) {
    engine.silence(ms, { total });
    silentCount++;
    bus.emit('audio:silence', { phase: 'start', ms, total: Boolean(total) });
    after(ms, () => {
      silentCount = Math.max(0, silentCount - 1);
      bus.emit('audio:silence', { phase: 'end', ms, total: Boolean(total) });
    });
  }

  function runStep(step) {
    if (step.silence) {
      doSilence(step.silence, step.total);
      return;
    }
    if (step.stop !== undefined) {
      engine.stopSfx(step.stop);
      return;
    }
    const { cue, dir, dist, gain, pitch, phrases, speaker, caption: text, at, ...params } = step;
    const res = engine.play(cue, { dir, dist, gain, pitch, phrases, ...params });
    bus.emit('audio:played', { cue, dir, dist, gain, source: 'cerita', played: res.played });
    if (phrases && isSpeechCue(cue)) {
      const plan = speechPlan(cue, phrases);
      for (const p of plan.phrases) {
        after(Math.round(p.start * 1000), () => caption(p.text, speaker, 'bicara', Math.round((p.end - p.start) * 1000) + CAPTION_LINGER_MS));
      }
    } else if (text) {
      caption(text, null, 'bunyi', SOUND_CAPTION_MS);
    }
  }

  function handleEvent({ id }) {
    const ev = resolveAudioEvent(id);
    if (!ev) {
      bus.emit('audio:unknown', { id });
      return;
    }
    for (const step of ev.steps) after(step.at, () => runStep(step));
  }

  // ---------- Ambience dan suara acak ----------

  function applyAmbience() {
    const ca = chapterAudio(chapter);
    if (!ca) return;
    engine.startAmbience(ca.ambience, AMBIENCE_PROFILES[ca.ambience]);
    engine.setRoomMix(ROOM_MIX[roomId] || {});
  }

  function stopRandom() {
    if (randomTimer !== null) timers.clear(randomTimer);
    randomTimer = null;
    randomScheduler = null;
  }

  function scheduleRandom() {
    if (!randomScheduler) return;
    const pick = randomScheduler.next();
    randomTimer = timers.set(() => {
      randomTimer = null;
      if (!active) return;
      if (!busy && silentCount === 0) {
        const res = engine.play(pick.cue, { dir: pick.dir, dist: pick.dist, gain: pick.gain, pitch: pick.pitch, ...pick.params });
        bus.emit('audio:played', { cue: pick.cue, dir: pick.dir, dist: pick.dist, gain: pick.gain, source: 'acak', played: res.played });
      }
      scheduleRandom();
    }, pick.waitMs);
  }

  function setChapter(n) {
    chapter = n;
    stopRandom();
    const ca = chapterAudio(n);
    if (!ca) return;
    active = true;
    applyAmbience();
    randomScheduler = createRandomScheduler({ pool: ca.random, rng });
    scheduleRandom();
  }

  // Pemain melewati urutan cerita: suara yang belum jalan dibatalkan dan yang sedang jalan dipotong.
  function handleSkipped() {
    cancelPending();
    engine.stopSfx(0.4);
    if (silentCount > 0) {
      silentCount = 0;
      bus.emit('audio:silence', { phase: 'end', ms: 0, total: false });
    }
  }

  function stopAll() {
    active = false;
    busy = false;
    cancelPending();
    stopRandom();
    engine.stopSfx(0.3);
    engine.stopAmbience(1.0);
    if (silentCount > 0) {
      silentCount = 0;
      bus.emit('audio:silence', { phase: 'end', ms: 0, total: false });
    }
  }

  // ---------- Sambungan ke bus ----------

  offs.push(bus.on('audio:event', handleEvent));
  offs.push(bus.on('chapter:enter', ({ chapter: n }) => setChapter(n)));
  offs.push(
    bus.on('room:enter', ({ roomId: id }) => {
      roomId = id;
      engine.setRoomMix(ROOM_MIX[id] || {});
    }),
  );
  offs.push(bus.on('busy', ({ busy: b }) => (busy = Boolean(b))));
  offs.push(bus.on('sequence:skipped', handleSkipped));
  offs.push(bus.on('game:stop', stopAll));
  offs.push(bus.on('settings:changed', (s) => engine.setVolumes(s.volume)));
  if (settings) engine.setVolumes(settings.get().volume);

  return {
    // Panggil dari gestur pemain (klik tombol). Membuat AudioContext lalu menyalakan ambience yang menunggu.
    unlock() {
      const ok = engine.unlock();
      if (ok && active) applyAmbience();
      return ok;
    },
    // Bunyi singkat untuk menyetel volume di Pengaturan.
    testSound() {
      engine.unlock();
      const res = engine.play('ketukan_pintu', { dir: 'depan', dist: 'dekat', gain: 0.8, count: 2 });
      bus.emit('audio:played', { cue: 'ketukan_pintu', dir: 'depan', dist: 'dekat', gain: 0.8, source: 'uji', played: res.played });
      return res.played;
    },
    pause() {
      engine.suspend();
    },
    resume() {
      engine.resume();
    },
    isSilent: () => silentCount > 0,
    snapshot: () => ({ active, chapter, roomId, busy, silent: silentCount > 0, pending: pending.size }),
    dispose() {
      stopAll();
      offs.forEach((off) => off());
      engine.dispose();
    },
  };
}
