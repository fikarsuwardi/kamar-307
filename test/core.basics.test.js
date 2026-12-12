import test from 'node:test';
import assert from 'node:assert/strict';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { check, validateCondition } from '../src/core/conditions.js';
import { validateEffect } from '../src/core/effects.js';
import { sanitizeSettings, shouldReduceMotion, createSettings, DEFAULT_SETTINGS } from '../src/core/settings.js';

test('bus: on, once, onAny, off, dan galat pendengar tidak merusak yang lain', () => {
  const bus = createBus();
  const got = [];
  const off = bus.on('a', (p) => got.push(['a', p]));
  bus.once('a', (p) => got.push(['once', p]));
  bus.onAny((t, p) => got.push(['any', t, p]));
  bus.on('a', () => {
    throw new Error('sengaja');
  });
  const origError = console.error;
  console.error = () => {};
  bus.emit('a', 1);
  bus.emit('a', 2);
  console.error = origError;
  off();
  bus.emit('a', 3);
  assert.deepEqual(got.filter((g) => g[0] === 'a'), [['a', 1], ['a', 2]]);
  assert.deepEqual(got.filter((g) => g[0] === 'once'), [['once', 1]]);
  assert.equal(got.filter((g) => g[0] === 'any').length, 3);
  assert.equal(bus.errors.length, 3, 'pendengar yang melempar galat tetap terpasang, tiap emit tercatat');
});

test('rng: deterministik per seed dan bobot dihormati', () => {
  const a = createRng(42);
  const b = createRng(42);
  assert.deepEqual([a.next(), a.next(), a.next()], [b.next(), b.next(), b.next()]);
  const r = createRng(1);
  let heavy = 0;
  for (let i = 0; i < 2000; i++) if (r.weighted(['x', 'y'], (v) => (v === 'x' ? 9 : 1)) === 'x') heavy++;
  assert.ok(heavy > 1650 && heavy < 1950, `bobot 9:1 menghasilkan ${heavy}/2000`);
  for (let i = 0; i < 100; i++) {
    const n = r.int(3, 5);
    assert.ok(n >= 3 && n <= 5);
  }
});

const api = (over = {}) => ({
  flag: (k) => ({ a: true, n: 3, s: 'x' })[k],
  has: (id) => id === 'ev1',
  status: (id) => (id === 'ev1' ? 'palsu' : undefined),
  chapter: () => 2,
  visited: (id) => id === 'lobi',
  seen: (k) => k === 'd:n',
  important: (id) => id === 'ev1',
  room: () => 'lobi',
  ...over,
});

test('kondisi: semua bentuk dievaluasi dengan benar', () => {
  const A = api();
  assert.equal(check(undefined, A), true);
  assert.equal(check({ flag: 'a' }, A), true);
  assert.equal(check({ flag: 'zz' }, A), false);
  assert.equal(check({ flag: 's', is: 'x' }, A), true);
  assert.equal(check({ flag: 'n', gte: 3 }, A), true);
  assert.equal(check({ flag: 'n', gte: 4 }, A), false);
  assert.equal(check({ not: { flag: 'zz' } }, A), true);
  assert.equal(check({ all: [{ flag: 'a' }, { has: 'ev1' }] }, A), true);
  assert.equal(check({ any: [{ flag: 'zz' }, { has: 'ev2' }] }, A), false);
  assert.equal(check([{ flag: 'a' }, { chapter: 2 }], A), true);
  assert.equal(check({ chapter: { gte: 3 } }, A), false);
  assert.equal(check({ status: { id: 'ev1', is: 'palsu' } }, A), true);
  assert.equal(check({ status: { id: 'ev1', is: ['terverifikasi', 'palsu'] } }, A), true);
  assert.equal(check({ hasAny: ['ev2', 'ev1'] }, A), true);
  assert.equal(check({ visited: 'lobi' }, A), true);
  assert.equal(check({ seen: 'd:n' }, A), true);
  assert.equal(check({ important: 'ev1' }, A), true);
  assert.equal(check({ room: 'lobi' }, A), true);
  assert.throws(() => check({ salah: 1 }, A), /tidak dikenal/);
});

test('validasi kondisi dan efek menangkap salah ketik', () => {
  assert.deepEqual(validateCondition({ flag: 'a' }), []);
  assert.ok(validateCondition({ flg: 'a' }).length > 0);
  assert.ok(validateCondition({ flag: 'a', has: 'x' }).length > 0);
  assert.ok(validateCondition({ status: { id: 'x' } }).length > 0);
  assert.deepEqual(validateEffect({ set: 'a', to: 3 }), []);
  assert.ok(validateEffect({ set: 'a', evidence: 'b' }).length > 0);
  assert.ok(validateEffect({ narrate: 'x', kind: 'aneh' }).length > 0);
  assert.ok(validateEffect({ goto: 3 }).length > 0);
  assert.ok(validateEffect({ when: { flag: 'a' } }).length > 0);
});

test('pengaturan: dirapikan, volume dijepit, dan perubahan diumumkan', () => {
  const s = sanitizeSettings({ volume: { master: 9, ambience: -2, effects: 'abc' }, captions: 'ya', reduceMotion: 'aneh' });
  assert.equal(s.volume.master, 1);
  assert.equal(s.volume.ambience, 0);
  assert.equal(s.volume.effects, DEFAULT_SETTINGS.volume.effects);
  assert.equal(s.captions, true);
  assert.equal(s.reduceMotion, 'auto');
  assert.equal(sanitizeSettings(null).volume.master, DEFAULT_SETTINGS.volume.master);

  assert.equal(shouldReduceMotion({ reduceMotion: 'auto' }, true), true);
  assert.equal(shouldReduceMotion({ reduceMotion: 'auto' }, false), false);
  assert.equal(shouldReduceMotion({ reduceMotion: 'ya' }, false), true);
  assert.equal(shouldReduceMotion({ reduceMotion: 'tidak' }, true), false);

  const bus = createBus();
  let saved = null;
  const events = [];
  bus.on('settings:changed', (p) => events.push(p));
  const st = createSettings({ load: () => ({ volume: { master: 0.3 } }), save: (v) => (saved = v), bus });
  assert.equal(st.get().volume.master, 0.3);
  st.update({ volume: { effects: 0.1 }, captions: false });
  assert.equal(st.get().volume.master, 0.3, 'pembaruan sebagian tidak menghapus volume lain');
  assert.equal(st.get().volume.effects, 0.1);
  assert.equal(saved.captions, false);
  assert.equal(events.length, 1);
  st.reset();
  assert.equal(st.get().volume.master, DEFAULT_SETTINGS.volume.master);
});
