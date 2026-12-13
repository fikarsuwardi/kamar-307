import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_EVENTS, AUDIO_EVENT_IDS, resolveAudioEvent, referencedCues } from '../audio/events.js';
import { CHAPTER_AUDIO, AMBIENCE_PROFILES, ROOM_MIX, chapterAudio } from '../audio/ambience.js';
import { RECIPES, isSpeechCue, speechPlan } from '../audio/synth.js';
import { planSpeech, syllabify } from '../audio/phonemes.js';
import { createRandomScheduler } from '../audio/scheduler.js';
import { createAudioDirector } from '../audio/director.js';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { content } from '../story/index.js';
import { fakeScheduler, makeGame, playDialogue } from './_helpers.js';

const ROOM_IDS = Object.keys(content.rooms);

test('peristiwa dari brief ada semua dan "Nara masuk Kamar 307" memutar kunci berputar', () => {
  const brief = [
    'nara_masuk_307',
    'nara_baca_buku_tamu',
    'nara_temukan_kaset',
    'nara_putar_rekaman',
    'nara_dekati_bawah_tanah',
    'nara_temukan_bima',
    'nara_temukan_rekaman_kecil',
    'nara_hampir_keluar',
    'ending_maya',
  ];
  for (const id of brief) assert.ok(AUDIO_EVENT_IDS.includes(id), id);
  const masuk = resolveAudioEvent('nara_masuk_307');
  assert.equal(masuk.steps.length, 1);
  assert.equal(masuk.steps[0].cue, 'kunci_berputar');
  assert.equal(masuk.steps[0].at, 0);
  assert.equal(resolveAudioEvent('tidak_ada'), null);
  const bisik = resolveAudioEvent('nara_putar_rekaman').steps.find((s) => s.cue === 'bisik_maya');
  assert.deepEqual(bisik.phrases, ['Jangan percaya resepsionis.']);
  assert.equal(AUDIO_EVENTS.nara_hampir_keluar.steps[0].total, true, 'keheningan penuh sebelum keluar');
});

test('setiap cue yang dirujuk peta peristiwa dan kolam acak punya resep sintesis', () => {
  const cues = new Set(referencedCues());
  for (const ca of Object.values(CHAPTER_AUDIO)) {
    cues.add(ca.signature);
    for (const e of ca.random) cues.add(e.cue);
  }
  for (const cue of cues) assert.equal(typeof RECIPES[cue], 'function', `resep untuk ${cue}`);
  for (const id of Object.keys(RECIPES)) assert.ok(cues.has(id), `resep ${id} dipakai suatu peristiwa (tidak ada resep yatim)`);
});

test('tiap bab 1 sampai 6 punya ambience, suara acak khas, peristiwa cerita, keheningan, dan suara tak dijelaskan', () => {
  for (let n = 1; n <= 6; n++) {
    const ca = chapterAudio(n);
    assert.ok(ca, `bab ${n}`);
    assert.ok(AMBIENCE_PROFILES[ca.ambience], `bab ${n} ambience`);
    assert.ok(ca.random.some((r) => r.cue === ca.signature), `bab ${n} suara khas ada di kolam acak`);
    assert.ok(ca.random.length >= 3, `bab ${n} cukup bervariasi`);
    for (const key of ['story', 'silence', 'unexplained']) {
      const ev = resolveAudioEvent(ca[key]);
      assert.ok(ev, `bab ${n}.${key} -> ${ca[key]}`);
      assert.equal(ev.chapter, n, `${ca[key]} milik bab ${n}`);
    }
    const hush = resolveAudioEvent(ca.silence).steps;
    assert.ok(hush.some((s) => s.silence >= 2000), `bab ${n} keheningan berarti (2 detik atau lebih)`);
  }
  const ambiences = new Set(Object.values(CHAPTER_AUDIO).map((c) => c.ambience));
  assert.equal(ambiences.size, 6, 'tiap bab punya ambience sendiri');
  assert.equal(chapterAudio(7), null);
});

test('peristiwa audio di konten cerita merujuk id yang ada, dan ruangan punya campuran valid', () => {
  for (const id of ROOM_IDS) assert.ok(id in ROOM_MIX, `campuran untuk ${id}`);
  for (const [room, mix] of Object.entries(ROOM_MIX)) {
    const ambience = AMBIENCE_PROFILES[chapterAudio(1).ambience];
    const ids = new Set(ambience.layers.map((l) => l.id));
    for (const [layer, v] of Object.entries(mix)) {
      assert.ok(ids.has(layer), `${room}: lapisan ${layer} ada di ambience Bab 1`);
      assert.ok(v >= 0 && v <= 2);
    }
  }
  for (const [id, ev] of Object.entries(AUDIO_EVENTS)) {
    assert.ok(ev.steps.length >= 1, id);
    for (const s of ev.steps) {
      assert.ok(s.cue || s.silence || s.stop !== undefined, `${id}: langkah punya cue, silence, atau stop`);
      if (s.cue) assert.ok(s.caption || s.phrases, `${id}: suara cerita punya teks suara`);
    }
  }
});

test('rencana ucapan: urut, tidak tumpang tindih, dan daftar nama selesai sebelum langkah penutup urutan', () => {
  assert.deepEqual(
    syllabify('Nara').filter((t) => t.type === 'syl').map((t) => t.vowel),
    ['a', 'a'],
  );
  const plan = planSpeech(['Satu.', 'Dua tiga.']);
  assert.equal(plan.phrases.length, 2);
  assert.ok(plan.phrases[1].start > plan.phrases[0].end, 'ada jeda antar frasa');
  assert.ok(plan.total >= plan.phrases[1].end);
  const slower = planSpeech(['Satu.', 'Dua tiga.'], { rate: 0.5 });
  assert.ok(slower.total > plan.total * 1.8);
  assert.equal(speechPlan('ketukan_dinding'), null);
  assert.equal(isSpeechCue('bisik_maya'), true);
  assert.equal(isSpeechCue('kunci_berputar'), false);

  const names = AUDIO_EVENTS.daftar_nama_dibaca.steps[0];
  const spoken = speechPlan(names.cue, names.phrases);
  assert.equal(spoken.phrases.length, 7);
  assert.equal(spoken.phrases.at(-1).text, 'Nara Prameswari.');
  const seq = content.sequences.malam_pertama.steps;
  const start = seq.find((s) => s.do.some((e) => e.audio === 'daftar_nama_dibaca')).at;
  const last = seq.at(-1).at;
  assert.ok(start + spoken.total * 1000 < last, `suara selesai di ${start + Math.round(spoken.total * 1000)} ms, sebelum langkah akhir ${last} ms`);
  const naraLine = seq.find((s) => s.do.some((e) => e.narrate === 'Nama terakhir itu namamu.')).at;
  assert.ok(naraLine >= start + spoken.phrases.at(-1).start * 1000, 'narasi nama terakhir tidak mendahului ucapan nama Nara');
});

test('penjadwal acak: tidak pernah dua suara sama berturut-turut, nilai dalam rentang, bervariasi', () => {
  for (let n = 1; n <= 6; n++) {
    const ca = chapterAudio(n);
    const s = createRandomScheduler({ pool: ca.random, rng: createRng(100 + n) });
    let prev = null;
    const dirs = new Set();
    const cues = new Set();
    const pitches = new Set();
    for (let i = 0; i < 300; i++) {
      const p = s.next();
      assert.notEqual(p.cue, prev, `bab ${n} urutan ${i}`);
      prev = p.cue;
      const entry = ca.random.find((e) => e.cue === p.cue);
      assert.ok(entry.dirs.includes(p.dir));
      assert.ok(entry.dist.includes(p.dist));
      assert.ok(p.gain >= entry.gain[0] && p.gain <= entry.gain[1]);
      assert.ok(p.waitMs >= (entry.minGap ?? 8000) && p.waitMs <= (entry.maxGap ?? 20000));
      dirs.add(p.dir);
      cues.add(p.cue);
      pitches.add(p.pitch.toFixed(4));
    }
    assert.equal(cues.size, ca.random.length, `bab ${n} semua suara pernah muncul`);
    assert.ok(pitches.size > 30, `bab ${n} nada bervariasi`);
    if (ca.random.some((e) => e.dirs.length > 1)) assert.ok(dirs.size > 1, `bab ${n} arah bervariasi`);
  }
});

// ---------- Direktur dengan mesin palsu ----------

function fakeEngine({ ready = true } = {}) {
  const calls = [];
  return {
    calls,
    of: (name) => calls.filter((c) => c.name === name),
    unlock() {
      calls.push({ name: 'unlock' });
      return ready;
    },
    setVolumes: (v) => calls.push({ name: 'setVolumes', v }),
    startAmbience: (id) => calls.push({ name: 'startAmbience', id }),
    stopAmbience: () => calls.push({ name: 'stopAmbience' }),
    setRoomMix: (mix) => calls.push({ name: 'setRoomMix', mix }),
    play(cue, o) {
      calls.push({ name: 'play', cue, o });
      return { durationMs: 1000, played: ready };
    },
    silence: (ms, o) => calls.push({ name: 'silence', ms, o }),
    stopSfx: (fade) => calls.push({ name: 'stopSfx', fade }),
    suspend: () => calls.push({ name: 'suspend' }),
    resume: () => calls.push({ name: 'resume' }),
    dispose: () => calls.push({ name: 'dispose' }),
  };
}

function makeDirector(opts) {
  const bus = createBus();
  const engine = fakeEngine(opts);
  const timers = fakeScheduler();
  const settings = { get: () => ({ volume: { master: 0.5, ambience: 0.4, effects: 0.6 } }) };
  const director = createAudioDirector({ bus, engine, settings, rng: createRng(5), timers });
  const events = [];
  bus.onAny((type, payload) => events.push({ type, payload }));
  return { bus, engine, timers, director, events, ofType: (t) => events.filter((e) => e.type === t).map((e) => e.payload) };
}

test('direktur: volume awal dari pengaturan dan perubahan pengaturan diteruskan ke mesin', () => {
  const d = makeDirector();
  assert.deepEqual(d.engine.of('setVolumes')[0].v, { master: 0.5, ambience: 0.4, effects: 0.6 });
  d.bus.emit('settings:changed', { volume: { master: 0.1, ambience: 0.2, effects: 0.3 } });
  assert.deepEqual(d.engine.of('setVolumes').at(-1).v, { master: 0.1, ambience: 0.2, effects: 0.3 });
});

test('direktur: audio:event "nara_masuk_307" langsung memutar kunci_berputar dengan teks suara', () => {
  const d = makeDirector();
  d.bus.emit('audio:event', { id: 'nara_masuk_307' });
  const plays = d.engine.of('play');
  assert.equal(plays.length, 1);
  assert.equal(plays[0].cue, 'kunci_berputar');
  assert.equal(plays[0].o.dir, 'depan');
  assert.equal(plays[0].o.dist, 'dekat');
  assert.deepEqual(d.ofType('audio:caption'), [{ text: '[Kunci berputar perlahan]', speaker: null, kind: 'bunyi', ms: 3200 }]);
  assert.deepEqual(d.ofType('audio:played').map((p) => p.cue), ['kunci_berputar']);
  d.bus.emit('audio:event', { id: 'id_ngawur' });
  assert.deepEqual(d.ofType('audio:unknown'), [{ id: 'id_ngawur' }]);
});

test('direktur: ucapan hantu menampilkan teks suara per frasa mengikuti waktu ucapan', () => {
  const d = makeDirector();
  d.bus.emit('audio:event', { id: 'daftar_nama_dibaca' });
  assert.equal(d.ofType('audio:caption').length, 1, 'baru frasa pertama');
  d.timers.advance(2200);
  assert.equal(d.ofType('audio:caption').length, 2, 'frasa kedua setelah jeda');
  d.timers.advance(20000);
  const caps = d.ofType('audio:caption');
  assert.equal(caps.length, 7);
  assert.equal(caps.at(-1).text, 'Nara Prameswari.');
  assert.ok(caps.every((c) => c.kind === 'bicara' && c.speaker === 'Suara perempuan'));
  assert.equal(d.engine.of('play').length, 1, 'satu pemutaran untuk seluruh daftar');
});

test('direktur: langkah bertunda dijadwalkan, dan berhenti permainan membatalkannya', () => {
  const d = makeDirector();
  d.bus.emit('audio:event', { id: 'panggilan_terputus' });
  assert.deepEqual(d.engine.of('play').map((p) => p.cue), ['telepon_jauh']);
  d.timers.advance(3000);
  assert.equal(d.engine.of('play').length, 1);
  d.timers.advance(700);
  assert.deepEqual(d.engine.of('play').map((p) => p.cue), ['telepon_jauh', 'nada_putus']);

  d.bus.emit('audio:event', { id: 'panggilan_terputus' });
  d.bus.emit('game:stop', {});
  d.timers.advance(10000);
  assert.deepEqual(d.engine.of('play').map((p) => p.cue), ['telepon_jauh', 'nada_putus', 'telepon_jauh'], 'langkah tertunda dibatalkan');
  assert.equal(d.timers.pending(), 0, 'tidak ada pewaktu tersisa');
});

test('direktur: keheningan mendadak menurunkan suara, mengabarkan UI, lalu selesai tepat waktu', () => {
  const d = makeDirector();
  d.bus.emit('audio:event', { id: 'hening_sebelum_ketukan' });
  assert.deepEqual(d.engine.of('silence'), [{ name: 'silence', ms: 2600, o: { total: undefined } }]);
  assert.equal(d.director.isSilent(), true);
  assert.deepEqual(d.ofType('audio:silence'), [{ phase: 'start', ms: 2600, total: false }]);
  d.timers.advance(2599);
  assert.equal(d.director.isSilent(), true);
  d.timers.advance(2);
  assert.equal(d.director.isSilent(), false);
  assert.deepEqual(d.ofType('audio:silence').map((s) => s.phase), ['start', 'end']);

  d.bus.emit('audio:event', { id: 'nara_hampir_keluar' });
  assert.equal(d.engine.of('silence').at(-1).o.total, true);
  d.bus.emit('game:stop', {});
  assert.equal(d.director.isSilent(), false, 'berhenti permainan menutup keheningan');
  assert.equal(d.ofType('audio:silence').at(-1).phase, 'end');
});

test('direktur: ambience mengikuti bab, campuran mengikuti ruangan, menunggu gestur bila perlu', () => {
  const d = makeDirector();
  d.bus.emit('chapter:enter', { chapter: 1, label: 'Bab 1: Check-in' });
  assert.equal(d.engine.of('startAmbience').at(-1).id, 'hujan_lobi');
  d.bus.emit('room:enter', { roomId: 'kamar_307' });
  assert.deepEqual(d.engine.of('setRoomMix').at(-1).mix, ROOM_MIX.kamar_307);
  const before = d.engine.of('startAmbience').length;
  assert.equal(d.director.unlock(), true);
  assert.equal(d.engine.of('startAmbience').length, before + 1, 'unlock menyalakan ulang ambience yang tertunda');
  d.bus.emit('chapter:enter', { chapter: 2, label: 'Bab 2: Tiga Belas Menit' });
  assert.equal(d.engine.of('startAmbience').at(-1).id, 'hotel_malam');
});

test('direktur: suara acak berjalan sendiri, bervariasi, dan diam saat keheningan atau urutan cerita', () => {
  const d = makeDirector();
  d.bus.emit('chapter:enter', { chapter: 1 });
  d.timers.advance(10 * 60 * 1000);
  const random = d.ofType('audio:played').filter((p) => p.source === 'acak');
  assert.ok(random.length >= 25, `ada banyak suara acak dalam 10 menit (${random.length})`);
  for (let i = 1; i < random.length; i++) assert.notEqual(random[i].cue, random[i - 1].cue);
  assert.ok(new Set(random.map((r) => r.cue)).size >= 3);

  const count = random.length;
  d.bus.emit('busy', { busy: true });
  d.timers.advance(5 * 60 * 1000);
  assert.equal(d.ofType('audio:played').filter((p) => p.source === 'acak').length, count, 'diam selama urutan cerita');
  d.bus.emit('busy', { busy: false });
  d.timers.advance(5 * 60 * 1000);
  assert.ok(d.ofType('audio:played').filter((p) => p.source === 'acak').length > count, 'lanjut setelah urutan selesai');

  d.bus.emit('game:stop', {});
  const stopped = d.ofType('audio:played').length;
  d.timers.advance(10 * 60 * 1000);
  assert.equal(d.ofType('audio:played').length, stopped, 'berhenti total setelah keluar ke judul');
  assert.equal(d.timers.pending(), 0);
});

test('direktur tanpa Web Audio: teks suara dan keheningan tetap berjalan, tidak ada galat', () => {
  const d = makeDirector({ ready: false });
  assert.equal(d.director.unlock(), false);
  d.bus.emit('chapter:enter', { chapter: 1 });
  d.bus.emit('audio:event', { id: 'nara_masuk_307' });
  d.bus.emit('audio:event', { id: 'hening_sebelum_ketukan' });
  assert.equal(d.ofType('audio:caption').length, 1);
  assert.equal(d.director.isSilent(), true);
  assert.equal(d.ofType('audio:played')[0].played, false);
  d.timers.advance(3000);
  assert.equal(d.director.isSilent(), false);
  assert.equal(d.director.testSound(), false);
  assert.equal(d.bus.errors.length, 0);
});

test('direktur terhubung ke game sungguhan: masuk Kamar 307 membunyikan kunci, malam pertama punya urutan suara', () => {
  const { game, bus, sched } = makeGame();
  const engine = fakeEngine();
  const timers = fakeScheduler();
  createAudioDirector({ bus, engine, settings: null, rng: createRng(3), timers });
  game.newGame();
  assert.equal(engine.of('startAmbience').at(-1).id, 'hujan_lobi');
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
  game.interact('h_tangga');
  game.interact('h_pintu_307');
  assert.deepEqual(engine.of('play').map((p) => p.cue), ['kunci_berputar']);
  assert.deepEqual(engine.of('setRoomMix').at(-1).mix, ROOM_MIX.kamar_307);
  game.interact('h_kolong');
  game.interact('h_ranjang');
  sched.advance(7000);
  timers.advance(7000);
  assert.equal(engine.of('silence').length, 1, 'hening sebelum ketukan tepat di detik 6,2');
  sched.advance(60000);
  timers.advance(60000);
  const cues = engine.of('play').map((p) => p.cue);
  assert.ok(cues.indexOf('ketukan_dinding') > 0 && cues.indexOf('suara_perempuan_membaca') > cues.indexOf('ketukan_dinding'));
  assert.equal(bus.errors.length, 0);
});

// ---------- Bab 2: rekaman ----------

test('suara di dalam satu peristiwa tidak saling tumpang tindih, kecuali yang ditandai overlap', () => {
  for (const [id, ev] of Object.entries(AUDIO_EVENTS)) {
    const voiced = ev.steps
      .filter((s) => s.cue && isSpeechCue(s.cue) && s.phrases)
      .map((s) => ({ at: s.at ?? 0, end: (s.at ?? 0) + speechPlan(s.cue, s.phrases).total * 1000, overlap: s.overlap === true }))
      .sort((a, b) => a.at - b.at);
    for (let i = 1; i < voiced.length; i++) {
      if (voiced[i].overlap) continue;
      assert.ok(voiced[i].at >= voiced[i - 1].end, `${id}: ucapan ke-${i + 1} mulai ${voiced[i].at} ms sebelum ucapan sebelumnya selesai (${Math.round(voiced[i - 1].end)} ms)`);
    }
  }
  // Pergantian suara Maya ke suara Nara disengaja: rapat tetapi tidak tumpang tindih.
  const ganti = AUDIO_EVENTS.rekaman_suara_berubah.steps;
  assert.deepEqual(ganti.map((s) => s.cue), ['suara_maya_rekaman', 'suara_nara_rekaman']);
  const mayaEnd = speechPlan(ganti[0].cue, ganti[0].phrases).total * 1000;
  assert.ok(ganti[1].at >= mayaEnd && ganti[1].at - mayaEnd < 200, `jeda ${ganti[1].at - mayaEnd} ms`);
});

test('langkah stop memotong suara efek lewat mesin, dan melewati urutan membatalkan sisa suara', () => {
  const d = makeDirector();
  d.bus.emit('audio:event', { id: 'pita_dihentikan' });
  assert.deepEqual(d.engine.of('stopSfx'), [{ name: 'stopSfx', fade: 0.2 }]);
  assert.equal(d.engine.of('play').length, 0, 'klik STOP baru berbunyi 120 ms kemudian');
  d.timers.advance(130);
  assert.deepEqual(d.engine.of('play').map((p) => p.cue), ['pita_stop']);
  assert.equal(d.ofType('audio:caption').length, 1);

  d.bus.emit('audio:event', { id: 'rekaman_percakapan' });
  d.timers.advance(4000);
  assert.deepEqual(d.engine.of('play').map((p) => p.cue).slice(-2), ['suara_arya_rekaman', 'suara_maya_rekaman']);
  const before = d.engine.of('play').length;
  d.bus.emit('sequence:skipped', { id: 'putar_rekaman' });
  assert.equal(d.engine.of('stopSfx').at(-1).fade, 0.4);
  d.timers.advance(30000);
  assert.equal(d.engine.of('play').length, before, 'sisa percakapan dibatalkan');
  assert.equal(d.timers.pending(), 0);

  d.bus.emit('audio:event', { id: 'hening_rekaman_berubah' });
  assert.equal(d.director.isSilent(), true);
  d.bus.emit('sequence:skipped', { id: 'putar_rekaman' });
  assert.equal(d.director.isSilent(), false, 'melewati urutan menutup keheningan');
  assert.equal(d.ofType('audio:silence').at(-1).phase, 'end');
});
