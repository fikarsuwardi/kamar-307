import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../src/core/save.js';
import { RELEASE } from '../data/release.js';
import { createRelease } from '../src/release/index.js';
import { fakeWin, fakeScheduler } from './_helpers.js';

function buat(winOpts = {}, extra = {}) {
  const kv = createMemoryStorage();
  const { win, calls } = fakeWin({ ...winOpts, geolocation: winOpts.geolocation ?? null });
  const sched = fakeScheduler();
  const release = createRelease({ kv, win, timers: sched, ...extra });
  return { kv, win, calls, sched, release };
}

test('perakit: situs live mengirim kunjungan, nama, dan review dari satu id perangkat', async () => {
  const { release, calls, kv } = buat();
  assert.equal(release.version, '0.8.0');
  assert.deepEqual({ ...release.links }, { trakteer: 'https://trakteer.id/fikarsuwardi/tip', kofi: 'https://ko-fi.com/freebenchtools/tip/' });
  assert.equal(await release.logVisit(), 'dikirim');
  assert.equal(calls.beacon.length, 1);
  assert.equal(release.nickname.save('Rani'), true);
  assert.equal(await release.nickname.sync(), 'sent');
  assert.equal((await release.review.send({ score: 9, text: '', name: '', anonymous: true })).outcome, 'sent');
  const device = kv.getItem('k307:device');
  assert.equal(JSON.parse(await calls.beacon[0].blob.text()).device, device);
  assert.deepEqual(calls.fetch.map((c) => [c.url, JSON.parse(c.init.body).device]), [
    ['https://laporan-game.pages.dev/api/nama', device],
    ['https://laporan-game.pages.dev/api/review', device],
  ]);
});

test('perakit: localhost dan ?debug tidak mengirim apa pun, tetapi nama dan jawaban tetap tersimpan lokal', async () => {
  for (const winOpts of [{ host: 'localhost' }, { host: '127.0.0.1', search: '?debug' }, { host: 'kamar-307.pages.dev', search: '?debug=1' }]) {
    const { release, calls, kv } = buat(winOpts);
    assert.equal(await release.logVisit(), 'dilewati');
    release.nickname.save('Rani');
    assert.equal(await release.nickname.sync(), 'dilewati');
    assert.equal((await release.review.send({ score: 9, text: '', name: '', anonymous: false })).outcome, 'blocked');
    assert.equal(calls.beacon.length + calls.fetch.length, 0, JSON.stringify(winOpts));
    assert.deepEqual(release.nickname.load(), { name: 'Rani', sent: false });
    assert.equal(kv.getItem('k307:device'), null);
  }
});

test('perakit: kartu lokasi dijadwalkan 15 detik dari waktu uji ?debug&rilis di localhost, tanpa kiriman', () => {
  const gps = { getCurrentPosition: (ok) => ok({ coords: { latitude: -7.9, longitude: 112.6, accuracy: 20 } }) };
  const { release, sched, calls } = buat({ host: 'localhost', search: '?debug&rilis', geolocation: gps });
  let tiba = 0;
  assert.equal(release.location.start(() => tiba++), true);
  assert.equal(release.location.isDue(), false);
  sched.advance(15000);
  assert.equal(tiba, 1);
  assert.equal(release.location.isDue(), true);
  release.location.answer('yes');
  assert.equal(release.location.isDue(), false);
  assert.equal(calls.fetch.length + calls.beacon.length, 0);
});

test('perakit: saklar besar mati mematikan semuanya, tanpa permintaan keluar', async () => {
  const config = { ...RELEASE, enabled: false };
  const { release, calls, sched } = buat({}, { config });
  for (const name of Object.keys(RELEASE.features)) assert.equal(release.on(name), false, name);
  assert.equal(await release.logVisit(), 'mati');
  release.nickname.save('Rani');
  assert.equal(await release.nickname.sync(), 'mati');
  assert.equal(release.location.start(), false);
  assert.equal(sched.pending(), 0);
  assert.equal(release.location.isDue(), false);
  assert.equal(calls.beacon.length + calls.fetch.length, 0);
});

test('perakit: satu flag mati hanya mematikan fiturnya', async () => {
  const config = { ...RELEASE, features: { ...RELEASE.features, visitLog: false } };
  const { release, calls } = buat({}, { config });
  assert.equal(release.on('visitLog'), false);
  assert.equal(release.on('nickname'), true);
  assert.equal(await release.logVisit(), 'mati');
  assert.equal(calls.beacon.length, 0);
});
