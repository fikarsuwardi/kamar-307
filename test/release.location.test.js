import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../src/core/save.js';
import { ASK_DELAY_MS, GEO_OPTIONS, roundCoord, locationBody, loadAnswer, saveAnswer, sendLocation, createLocationAsker } from '../src/release/location.js';
import { envOf, fakeScheduler, blockedStorage } from './_helpers.js';

const DEVICE = 'abcdefghij0123456789';
const POSISI = { coords: { latitude: -7.98123, longitude: 112.63049, accuracy: 35.6 } };

test('posisi dipotong ke 2 desimal dan akurasi dibulatkan', () => {
  assert.deepEqual(locationBody(DEVICE, POSISI.coords), { game: 'kamar-307', device: DEVICE, lat: -7.98, lon: 112.63, akurasi: 36 });
  assert.equal(roundCoord(106.8456), 106.85);
  assert.equal(roundCoord(-6.2049), -6.2);
});

test('posisi yang tidak mungkin ditolak', () => {
  const n = (c) => locationBody(DEVICE, c);
  assert.equal(n({ latitude: NaN, longitude: 1, accuracy: 1 }), null);
  assert.equal(n({ latitude: 91, longitude: 1, accuracy: 1 }), null);
  assert.equal(n({ latitude: 1, longitude: 181, accuracy: 1 }), null);
  assert.equal(n({ latitude: 1, longitude: 1, accuracy: Infinity }), null);
  assert.equal(n({ latitude: 1, longitude: 1, accuracy: -1 }), null);
  assert.equal(n({ latitude: '1', longitude: 1, accuracy: 1 }), null);
  assert.equal(n(undefined), null);
});

test('opsi geolokasi kasar: tanpa akurasi tinggi, 15 detik, posisi sehari lalu pun boleh', () => {
  assert.deepEqual({ ...GEO_OPTIONS }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 86400000 });
  assert.equal(ASK_DELAY_MS, 15000);
});

test('jawaban disimpan di k307:location sebagai yes atau no dan dibaca kembali', () => {
  const kv = createMemoryStorage();
  assert.equal(loadAnswer(kv), null);
  assert.equal(saveAnswer(kv, 'no'), true);
  assert.equal(kv.getItem('k307:location'), 'no');
  assert.equal(loadAnswer(kv), 'no');
  saveAnswer(kv, 'yes');
  assert.equal(loadAnswer(kv), 'yes');
  assert.equal(saveAnswer(kv, 'mungkin'), false);
  kv.setItem('k307:location', 'mungkin');
  assert.equal(loadAnswer(kv), null);
});

test('penyimpanan yang menolak: tidak melempar galat', () => {
  assert.equal(loadAnswer(blockedStorage), null);
  assert.equal(saveAnswer(blockedStorage, 'yes'), false);
});

test('mengirim sekali sebagai teks JSON tanpa preflight, dan tidak pernah melempar galat', async () => {
  const calls = [];
  const body = { game: 'kamar-307', device: DEVICE, lat: -7.98, lon: 112.63, akurasi: 36 };
  assert.equal(await sendLocation(body, async (url, init) => void calls.push({ url, init })), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://laporan-game.pages.dev/api/lokasi');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.mode, 'cors');
  assert.deepEqual(calls[0].init.headers, { 'Content-Type': 'text/plain' });
  assert.deepEqual(JSON.parse(calls[0].init.body), body);
  assert.equal(await sendLocation(body, async () => Promise.reject(new Error('putus'))), false);
});

// Geolokasi palsu: mencatat tiap permintaan izin.
function geo({ gagal = false } = {}) {
  const permintaan = [];
  return {
    permintaan,
    getCurrentPosition(ok, bad, opts) {
      permintaan.push(opts);
      if (gagal) bad({ code: 1 });
      else ok(POSISI);
    },
  };
}

function penanya({ env = envOf(), kv = createMemoryStorage(), gps = geo() } = {}) {
  const sched = fakeScheduler();
  const posts = [];
  const asker = createLocationAsker({
    kv,
    env,
    timers: sched,
    geolocation: () => gps,
    fetch: async (url, init) => void posts.push({ url, body: JSON.parse(init.body) }),
    device: () => DEVICE,
  });
  return { asker, sched, posts, kv, gps };
}

test('jeda 15 detik: belum tiba pada 14.999 ms, tiba tepat pada 15.000 ms', () => {
  const { asker, sched } = penanya();
  let tiba = 0;
  assert.equal(asker.start(() => tiba++), true);
  assert.equal(asker.isDue(), false);
  sched.advance(14999);
  assert.equal(tiba, 0);
  assert.equal(asker.isDue(), false);
  sched.advance(1);
  assert.equal(tiba, 1);
  assert.equal(asker.isDue(), true);
});

test('sekali per halaman dibuka: Mulai atau Lanjutkan kedua kali tidak menjadwalkan lagi', () => {
  const { asker, sched } = penanya();
  assert.equal(asker.start(), true);
  assert.equal(asker.start(), false);
  assert.equal(sched.pending(), 1);
});

test('tidak dijadwalkan di itch.io (walau uji ?debug&rilis), tanpa geolokasi, atau bila sudah dijawab', () => {
  for (const patch of [{ host: 'html-classic.itch.zone' }, { host: 'html-classic.itch.zone', debug: true, rilis: true }, { hasGeolocation: false }]) {
    const { asker, sched } = penanya({ env: envOf(patch) });
    assert.equal(asker.start(), false, JSON.stringify(patch));
    assert.equal(sched.pending(), 0);
  }
  for (const jawab of ['yes', 'no']) {
    const kv = createMemoryStorage();
    saveAnswer(kv, jawab);
    const { asker, sched } = penanya({ kv });
    assert.equal(asker.start(), false, jawab);
    assert.equal(sched.pending(), 0);
  }
});

test('di localhost kartu hanya bisa dipaksa dengan ?debug&rilis', () => {
  assert.equal(penanya({ env: envOf({ host: 'localhost' }) }).asker.start(), false);
  assert.equal(penanya({ env: envOf({ host: 'localhost', debug: true }) }).asker.start(), false);
  assert.equal(penanya({ env: envOf({ host: 'localhost', debug: true, rilis: true }) }).asker.start(), true);
});

test('izin lokasi browser TIDAK diminta sebelum pemain menekan Boleh, termasuk saat kartu sudah tampil', () => {
  const { asker, sched, gps } = penanya();
  asker.start();
  sched.advance(60000);
  assert.equal(asker.isDue(), true);
  assert.equal(gps.permintaan.length, 0);
});

test('Boleh: simpan yes, minta posisi kasar sekali, kirim satu kali (dibulatkan), kartu tidak muncul lagi', () => {
  const { asker, sched, gps, posts, kv } = penanya();
  asker.start();
  sched.advance(15000);
  asker.answer('yes');
  assert.equal(kv.getItem('k307:location'), 'yes');
  assert.equal(asker.isDue(), false);
  assert.equal(gps.permintaan.length, 1);
  assert.deepEqual({ ...gps.permintaan[0] }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 86400000 });
  assert.equal(posts.length, 1);
  assert.equal(posts[0].url, 'https://laporan-game.pages.dev/api/lokasi');
  assert.deepEqual(posts[0].body, { game: 'kamar-307', device: DEVICE, lat: -7.98, lon: 112.63, akurasi: 36 });
});

test('Tidak: simpan no, tidak pernah menyentuh geolokasi dan tidak mengirim apa pun', () => {
  const { asker, sched, gps, posts, kv } = penanya();
  asker.start();
  sched.advance(15000);
  asker.answer('no');
  assert.equal(kv.getItem('k307:location'), 'no');
  assert.equal(asker.isDue(), false);
  assert.equal(gps.permintaan.length, 0);
  assert.equal(posts.length, 0);
  // Halaman berikutnya: sudah dijawab, tidak ada jadwal.
  assert.equal(penanya({ kv }).asker.start(), false);
});

test('di ?debug&rilis kartu bisa dicoba tetapi tidak ada posisi yang dikirim, dan ?debug di situs live pun tidak mengirim', () => {
  const { asker, sched, posts, gps } = penanya({ env: envOf({ host: 'localhost', debug: true, rilis: true }) });
  asker.start();
  sched.advance(15000);
  assert.equal(asker.isDue(), true);
  asker.answer('yes');
  assert.equal(gps.permintaan.length, 1, 'izin browser tetap bisa dicoba');
  assert.equal(posts.length, 0, 'tetapi tidak ada yang dikirim');
  const live = penanya({ env: envOf({ debug: true }) });
  live.asker.start();
  live.sched.advance(15000);
  live.asker.answer('yes');
  assert.equal(live.posts.length, 0, '?debug di situs live: tidak ada kiriman');
});

test('izin ditolak atau gagal: diam saja, tidak ada kiriman, tidak ada galat', () => {
  const { asker, sched, posts, kv } = penanya({ gps: geo({ gagal: true }) });
  asker.start();
  sched.advance(15000);
  assert.doesNotThrow(() => asker.answer('yes'));
  assert.equal(posts.length, 0);
  assert.equal(kv.getItem('k307:location'), 'yes', 'jawabannya tetap tersimpan: kartu tidak muncul lagi');
});

test('jawaban yang sudah ada di perangkat menyembunyikan kartu walau jadwal sudah habis', () => {
  const { asker, sched, kv } = penanya();
  asker.start();
  sched.advance(15000);
  assert.equal(asker.isDue(), true);
  saveAnswer(kv, 'no');
  assert.equal(asker.isDue(), false);
});
