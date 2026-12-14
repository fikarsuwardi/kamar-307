import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../src/core/save.js';
import { RELEASE } from '../data/release.js';
import { randomDeviceId, deviceId, visitPayload, clientHints, createVisitLogger } from '../src/release/visit.js';
import { envOf, fakeWin, blockedStorage } from './_helpers.js';

const LIVE = 'kamar-307.pages.dev';
const KEYS_CATATAN = ['game', 'device', 'version', 'ua', 'model', 'osVersion', 'platform', 'lang', 'tz', 'screenW', 'screenH', 'windowW', 'windowH', 'touch', 'cores', 'memoryGb'];

function pembuat(over = {}) {
  const kv = over.kv || createMemoryStorage();
  const { win, calls } = fakeWin(over.win);
  const env = over.env || envOf({ host: win.location.hostname, online: win.navigator.onLine, debug: /[?&]debug/.test(win.location.search) });
  const log = createVisitLogger({ kv, env, navigator: win.navigator, screen: win.screen, win, fetch: (u, i) => win.fetch(u, i), version: RELEASE.version, hintsTimeoutMs: 20, ...over.logger });
  return { kv, win, calls, log };
}

test('id perangkat: 20 karakter a sampai z dan 0 sampai 9, dibuat sekali, disimpan di k307:device', () => {
  const id = randomDeviceId();
  assert.match(id, /^[a-z0-9]{20}$/);
  assert.equal(randomDeviceId(() => 0), 'a'.repeat(20));
  assert.equal(randomDeviceId(() => 0.999999), '9'.repeat(20));
  const kv = createMemoryStorage();
  const a = deviceId(kv);
  assert.equal(kv.getItem('k307:device'), a);
  assert.equal(deviceId(kv), a, 'id yang sama dipakai lagi');
  kv.setItem('k307:device', 'rusak!');
  const b = deviceId(kv);
  assert.match(b, /^[a-z0-9]{20}$/);
  assert.notEqual(b, 'rusak!');
  assert.equal(kv.getItem('k307:device'), b, 'id yang tidak sah diganti');
});

test('id perangkat: penyimpanan yang menolak tetap menghasilkan id yang sah dan tidak melempar galat', () => {
  assert.match(deviceId(blockedStorage), /^[a-z0-9]{20}$/);
});

test('isi catatan: bentuk yang diminta laporan-game, game kamar-307, versi game, tanpa alamat IP', () => {
  const { win } = fakeWin();
  const body = visitPayload({ navigator: win.navigator, screen: win.screen, win, timeZone: 'Asia/Jakarta' }, 'abcdefghij0123456789', null, RELEASE.version);
  assert.deepEqual(Object.keys(body), KEYS_CATATAN);
  assert.equal(body.game, 'kamar-307');
  assert.equal(body.version, '0.8.0');
  assert.deepEqual(
    { ua: body.ua, platform: body.platform, lang: body.lang, tz: body.tz, screenW: body.screenW, screenH: body.screenH, windowW: body.windowW, windowH: body.windowH, touch: body.touch, cores: body.cores, memoryGb: body.memoryGb, model: body.model, osVersion: body.osVersion },
    { ua: 'UA-uji', platform: 'MacIntel', lang: 'id-ID', tz: 'Asia/Jakarta', screenW: 1440, screenH: 900, windowW: 1100, windowH: 800, touch: 0, cores: 8, memoryGb: 8, model: null, osVersion: null },
  );
  assert.ok(!JSON.stringify(body).toLowerCase().includes('"ip"'));
  assert.ok(JSON.stringify(body).length < 4096);
  const hint = visitPayload({ navigator: win.navigator, screen: win.screen, win }, 'abcdefghij0123456789', { model: 'Pixel 8', platformVersion: '14.0.0' }, '0.8.0');
  assert.equal(hint.model, 'Pixel 8');
  assert.equal(hint.osVersion, '14.0.0');
  const kosong = visitPayload({}, 'abcdefghij0123456789', null, '0.8.0');
  assert.deepEqual(Object.keys(kosong), KEYS_CATATAN);
  assert.equal(kosong.screenW, null);
  assert.equal(kosong.touch, null);
});

test('petunjuk klien: dipakai bila datang, ditinggalkan setelah batas waktu atau galat', async () => {
  assert.equal(await clientHints({}), null);
  assert.deepEqual(await clientHints({ userAgentData: { getHighEntropyValues: async () => ({ model: 'M', platformVersion: '1' }) } }), { model: 'M', platformVersion: '1' });
  assert.equal(await clientHints({ userAgentData: { getHighEntropyValues: () => new Promise(() => {}) } }, 20), null, 'menggantung: lanjut tanpa petunjuk');
  assert.equal(await clientHints({ userAgentData: { getHighEntropyValues: async () => Promise.reject(new Error('x')) } }), null);
});

test('dari situs live: satu catatan lewat sendBeacon, teks biasa, ke titik akhir kunjungan', async () => {
  const { log, calls, kv } = pembuat();
  assert.equal(await log(), 'dikirim');
  assert.equal(calls.beacon.length, 1);
  assert.equal(calls.fetch.length, 0);
  const { url, blob } = calls.beacon[0];
  assert.equal(url, 'https://laporan-game.pages.dev/api/visit');
  assert.equal(blob.type, 'text/plain', 'permintaan sederhana: tanpa preflight');
  const body = JSON.parse(await blob.text());
  assert.deepEqual(Object.keys(body), KEYS_CATATAN);
  assert.equal(body.game, 'kamar-307');
  assert.equal(body.device, kv.getItem('k307:device'));
  assert.equal(body.version, '0.8.0');
});

test('sekali per halaman dibuka: pemanggilan kedua tidak mengirim lagi', async () => {
  const { log, calls } = pembuat();
  assert.equal(await log(), 'dikirim');
  assert.equal(await log(), 'diulang');
  assert.equal(calls.beacon.length, 1);
});

test('cadangan: bila sendBeacon tidak ada atau menolak, fetch no-cors keepalive', async () => {
  for (const win of [{ beacon: false }]) {
    const { log, calls } = pembuat({ win });
    assert.equal(await log(), 'dikirim');
    assert.equal(calls.fetch.length, 1);
    const { url, init } = calls.fetch[0];
    assert.equal(url, 'https://laporan-game.pages.dev/api/visit');
    assert.equal(init.method, 'POST');
    assert.equal(init.mode, 'no-cors');
    assert.equal(init.keepalive, true);
    assert.equal(init.body.type, 'text/plain');
  }
  const { win, calls, kv } = pembuat();
  delete win.navigator.sendBeacon;
  const log = createVisitLogger({ kv, env: envOf(), navigator: win.navigator, screen: win.screen, win, fetch: (u, i) => win.fetch(u, i), version: '0.8.0', hintsTimeoutMs: 20 });
  assert.equal(await log(), 'dikirim');
  assert.equal(calls.fetch.length, 1);
});

test('salinan itch.io juga mengirim', async () => {
  const { log, calls } = pembuat({ win: { host: 'html-classic.itch.zone' } });
  assert.equal(await log(), 'dikirim');
  assert.equal(calls.beacon.length, 1);
});

test('tidak ada yang dikirim dari localhost, 127.0.0.1, file://, pratinjau Pages, offline, atau dengan ?debug dalam bentuk apa pun', async () => {
  const kasus = [
    { host: 'localhost' },
    { host: '127.0.0.1' },
    { host: '' },
    { host: `abc123.${LIVE}` },
    { host: LIVE, online: false },
    { host: LIVE, search: '?debug' },
    { host: LIVE, search: '?debug=1' },
    { host: LIVE, search: '?debug=0' },
    { host: LIVE, search: '?debug&rilis' },
    { host: 'html-classic.itch.zone', search: '?debug' },
  ];
  for (const win of kasus) {
    const { log, calls, kv } = pembuat({ win });
    assert.equal(await log(), 'dilewati', JSON.stringify(win));
    assert.equal(calls.beacon.length + calls.fetch.length, 0, JSON.stringify(win));
    assert.equal(kv.getItem('k307:device'), null, 'tidak membuat id bila tidak mengirim');
  }
});

test('kegagalan diabaikan: sendBeacon dan fetch yang melempar galat tidak membuat pencatat melempar', async () => {
  const { win, kv } = pembuat();
  win.fetch = async () => {
    throw new Error('putus');
  };
  win.navigator.sendBeacon = () => {
    throw new Error('ditolak');
  };
  const rusak = createVisitLogger({ kv, env: envOf(), navigator: win.navigator, screen: win.screen, win, fetch: (u, i) => win.fetch(u, i), version: '0.8.0', hintsTimeoutMs: 20 });
  assert.equal(await rusak(), 'gagal');
  win.navigator.sendBeacon = () => false;
  const putus = createVisitLogger({ kv, env: envOf(), navigator: win.navigator, screen: win.screen, win, fetch: (u, i) => win.fetch(u, i), version: '0.8.0', hintsTimeoutMs: 20 });
  assert.equal(await putus(), 'gagal', 'fetch cadangan yang gagal juga diabaikan');
});

test('penyimpanan yang menolak: kunjungan tetap terkirim dengan id sementara', async () => {
  const { log, calls } = pembuat({ kv: blockedStorage });
  assert.equal(await log(), 'dikirim');
  assert.match(JSON.parse(await calls.beacon[0].blob.text()).device, /^[a-z0-9]{20}$/);
});
