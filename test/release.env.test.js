import test from 'node:test';
import assert from 'node:assert/strict';
import { RELEASE } from '../data/release.js';
import { isLiveHost, isItchHost, sendableHere, canSend, canSendLocation, shouldAskLocation, readFlags, browserEnv } from '../src/release/env.js';
import { fakeWin } from './_helpers.js';

const LIVE = 'kamar-307.pages.dev';
const ITCH = 'html-classic.itch.zone';

test('host: hanya dua yang dikenal (situs live dan salinan itch.io), persis, bukan awalan atau akhiran', () => {
  assert.equal(RELEASE.liveHosts.length, 1);
  assert.equal(isLiveHost(LIVE), true);
  assert.equal(isItchHost(ITCH), true);
  for (const host of ['localhost', '127.0.0.1', '', `abc123.${LIVE}`, `${LIVE}.evil.example`, 'img.itch.zone', 'itch.zone', 'warung-gosip.pages.dev']) {
    assert.equal(isLiveHost(host), false, host);
    assert.equal(isItchHost(host), false, host);
    assert.equal(canSend({ host, online: true, debug: false }), false, host);
  }
});

test('kunjungan, nama, review: hanya dari situs live atau itch.io, saat online, tanpa ?debug', () => {
  assert.equal(canSend({ host: LIVE, online: true, debug: false }), true);
  assert.equal(canSend({ host: ITCH, online: true, debug: false }), true);
  assert.equal(canSend({ host: LIVE, online: false, debug: false }), false, 'offline');
  assert.equal(canSend({ host: LIVE, online: true, debug: true }), false, 'debug');
  assert.equal(canSend({ host: ITCH, online: true, debug: true }), false, 'debug di itch.io');
  assert.equal(sendableHere({ host: LIVE, debug: false }), true);
  assert.equal(sendableHere({ host: LIVE, debug: true }), false);
});

test('lokasi: hanya situs live, tidak pernah itch.io, tidak pernah dengan ?debug', () => {
  assert.equal(canSendLocation({ host: LIVE, debug: false }), true);
  assert.equal(canSendLocation({ host: ITCH, debug: false }), false);
  assert.equal(canSendLocation({ host: LIVE, debug: true }), false);
  assert.equal(canSendLocation({ host: 'localhost', debug: false }), false);
});

test('kartu lokasi: tampil di situs live, tidak di itch.io, tidak di localhost kecuali uji ?debug&rilis, dan sampai dijawab', () => {
  const base = { host: LIVE, hasGeolocation: true, debug: false, rilis: false };
  assert.equal(shouldAskLocation(base, null), true);
  assert.equal(shouldAskLocation(base, 'yes'), false);
  assert.equal(shouldAskLocation(base, 'no'), false);
  assert.equal(shouldAskLocation({ ...base, hasGeolocation: false }, null), false);
  assert.equal(shouldAskLocation({ ...base, host: ITCH }, null), false);
  assert.equal(shouldAskLocation({ ...base, host: ITCH, debug: true, rilis: true }, null), false, 'itch.io tidak pernah, bahkan dengan uji');
  assert.equal(shouldAskLocation({ ...base, host: 'localhost' }, null), false);
  assert.equal(shouldAskLocation({ ...base, host: 'localhost', debug: true }, null), false, '?debug saja tidak memaksa');
  assert.equal(shouldAskLocation({ ...base, host: 'localhost', rilis: true }, null), false, '?rilis tanpa ?debug tidak memaksa');
  assert.equal(shouldAskLocation({ ...base, host: 'localhost', debug: true, rilis: true }, null), true, '?debug&rilis memaksa');
  assert.equal(shouldAskLocation({ ...base, host: 'localhost', debug: true, rilis: true }, 'no'), false);
});

test('bendera query: ?debug dalam bentuk apa pun terbaca, ?rilis terpisah', () => {
  assert.deepEqual(readFlags(''), { debug: false, rilis: false });
  assert.deepEqual(readFlags('?debug'), { debug: true, rilis: false });
  assert.deepEqual(readFlags('?debug=1'), { debug: true, rilis: false });
  assert.deepEqual(readFlags('?debug=0'), { debug: true, rilis: false }, 'bahkan debug=0 tetap debug');
  assert.deepEqual(readFlags('?x=1&debug&rilis'), { debug: true, rilis: true });
  assert.deepEqual(readFlags('?rilis'), { debug: false, rilis: true });
});

test('browserEnv membaca window saat diminta: status online selalu terbaru', () => {
  const { win } = fakeWin({ host: LIVE, search: '?debug&rilis' });
  const env = browserEnv(win);
  assert.deepEqual(env(), { host: LIVE, online: true, debug: true, rilis: true, hasGeolocation: false });
  win.navigator.onLine = false;
  assert.equal(env().online, false);
});
