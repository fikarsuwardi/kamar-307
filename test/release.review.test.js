import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../src/core/save.js';
import { RELEASE } from '../data/release.js';
import { NAME_MAX, TEXT_MAX, SCORES, EMPTY_DRAFT, isScore, reviewBody, outcomeOf, sendReview, loadReview, saveReview, createReviewSender } from '../src/release/review.js';
import { envOf, blockedStorage } from './_helpers.js';

const DEVICE = 'abcdefghij0123456789';
const KEYS_BODY = ['game', 'device', 'score', 'text', 'name', 'anonymous', 'version', 'lang', 'website'];

test('skor sah hanya bilangan bulat 1 sampai 10', () => {
  assert.deepEqual([...SCORES], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (let s = 1; s <= 10; s++) assert.equal(isScore(s), true);
  for (const s of [0, 11, 7.5, -1, NaN, '7', null, undefined, Infinity]) assert.equal(isScore(s), false, String(s));
});

test('isi kiriman: bentuk yang diminta laporan-game, game kamar-307, bahasa id, versi game, dipangkas', () => {
  const b = reviewBody({ score: 9, text: '  Suka sekali endingnya.\n', name: '  Rina ', anonymous: false }, DEVICE, '0.8.0', '');
  assert.deepEqual(Object.keys(b), KEYS_BODY);
  assert.deepEqual(b, { game: 'kamar-307', device: DEVICE, score: 9, text: 'Suka sekali endingnya.', name: 'Rina', anonymous: false, version: '0.8.0', lang: 'id', website: '' });
});

test('teks maksimal 1000 dan nama maksimal 30; boleh kosong', () => {
  assert.equal(TEXT_MAX, 1000);
  assert.equal(NAME_MAX, 30);
  const b = reviewBody({ score: 5, text: 'x'.repeat(TEXT_MAX + 50), name: 'n'.repeat(NAME_MAX + 5), anonymous: false }, DEVICE, '0.8.0');
  assert.equal(b.text.length, TEXT_MAX);
  assert.equal(b.name.length, NAME_MAX);
  assert.ok(JSON.stringify(b).length < 2300);
  const kosong = reviewBody({ score: 5, text: '', name: '', anonymous: false }, DEVICE, '0.8.0');
  assert.equal(kosong.text, '');
  assert.equal(kosong.name, '');
});

test('anonim: nama dikosongkan walau terisi', () => {
  const b = reviewBody({ score: 3, text: '', name: 'Rina', anonymous: true }, DEVICE, '0.8.0');
  assert.equal(b.name, '');
  assert.equal(b.anonymous, true);
});

test('skor wajib: tanpa skor tidak ada isi kiriman', () => {
  assert.equal(reviewBody({ ...EMPTY_DRAFT, text: 'Halo' }, DEVICE, '0.8.0'), null);
  assert.equal(reviewBody({ score: 0, text: 'Halo', name: '', anonymous: false }, DEVICE, '0.8.0'), null);
  assert.equal(reviewBody({ score: 11, text: '', name: '', anonymous: false }, DEVICE, '0.8.0'), null);
  assert.equal(reviewBody(null, DEVICE, '0.8.0'), null);
});

test('kolom jebakan website diteruskan apa adanya (laporan yang membuang yang terisi)', () => {
  assert.equal(reviewBody({ score: 7, text: '', name: '', anonymous: false }, DEVICE, '0.8.0', 'http://spam').website, 'http://spam');
});

test('hasil menurut status: 204 terkirim, 429 sibuk, lainnya gagal', () => {
  assert.equal(outcomeOf(204), 'sent');
  assert.equal(outcomeOf(429), 'busy');
  for (const status of [200, 400, 403, 413, 500, 0]) assert.equal(outcomeOf(status), 'failed', String(status));
});

function bodiUji() {
  return reviewBody({ score: 8, text: 'Bagus', name: 'Fikri', anonymous: false }, DEVICE, '0.8.0');
}

test('mengirim: teks JSON tanpa preflight ke titik akhir review, lalu membaca status', async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    return { status: 204 };
  };
  assert.equal(await sendReview(bodiUji(), fetcher, true), 'sent');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://laporan-game.pages.dev/api/review');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.mode, 'cors');
  assert.deepEqual(calls[0].init.headers, { 'Content-Type': 'text/plain' });
  assert.deepEqual(JSON.parse(calls[0].init.body), bodiUji());
  assert.equal(await sendReview(bodiUji(), async () => ({ status: 429 }), true), 'busy');
  assert.equal(await sendReview(bodiUji(), async () => ({ status: 403 }), true), 'failed');
  assert.equal(await sendReview(bodiUji(), async () => Promise.reject(new TypeError('Failed to fetch')), true), 'failed');
});

test('menggantung dianggap gagal, dan saat offline tidak dicoba sama sekali', async () => {
  const hang = (_url, init) => new Promise((_ok, bad) => init.signal.addEventListener('abort', () => bad(new Error('batal'))));
  assert.equal(await sendReview(bodiUji(), hang, true, { timeoutMs: 15 }), 'failed');
  let dipanggil = false;
  assert.equal(await sendReview(bodiUji(), async () => void (dipanggil = true), false), 'offline');
  assert.equal(dipanggil, false);
});

test('review terakhir disimpan di k307:review dan dibaca lagi untuk mengisi form', () => {
  const kv = createMemoryStorage();
  assert.equal(loadReview(kv), null);
  assert.equal(saveReview(kv, bodiUji(), 555), true);
  assert.deepEqual(JSON.parse(kv.getItem('k307:review')), { v: 1, score: 8, text: 'Bagus', name: 'Fikri', anonymous: false, sentAt: 555 });
  assert.deepEqual(loadReview(kv), { score: 8, text: 'Bagus', name: 'Fikri', anonymous: false, sentAt: 555 });
});

test('simpanan review yang rusak, versi tak dikenal, atau penyimpanan menolak tidak melempar galat', () => {
  const dengan = (v) => {
    const kv = createMemoryStorage();
    kv.setItem('k307:review', v);
    return kv;
  };
  assert.equal(loadReview(dengan('{rusak')), null);
  assert.equal(loadReview(dengan(JSON.stringify({ v: 2, score: 5 }))), null);
  assert.equal(loadReview(dengan(JSON.stringify({ v: 1, score: 99 }))), null);
  assert.equal(loadReview(blockedStorage), null);
  assert.equal(saveReview(blockedStorage, bodiUji(), 1), false);
});

function pengirim({ env = envOf(), status = 204 } = {}) {
  const kv = createMemoryStorage();
  const calls = [];
  const sender = createReviewSender({
    kv,
    env,
    fetch: async (url, init) => {
      calls.push(JSON.parse(init.body));
      return { status: typeof status === 'function' ? status() : status };
    },
    version: RELEASE.version,
    now: () => 777,
  });
  return { kv, calls, sender };
}

const DRAF = { score: 8, text: 'Bagus', name: 'Fikri', anonymous: false };

test('pengirim: tanpa skor tidak ada kiriman dan tidak ada yang disimpan', async () => {
  const { sender, calls, kv } = pengirim();
  const r = await sender.send({ ...DRAF, score: null });
  assert.equal(r.outcome, 'perlu_skor');
  assert.equal(calls.length, 0);
  assert.equal(kv.getItem('k307:review'), null);
});

test('pengirim: terkirim menyimpan review, memakai id perangkat k307:device, versi 0.8.0, dan bahasa id', async () => {
  const { sender, calls, kv } = pengirim();
  const r = await sender.send(DRAF, '');
  assert.equal(r.outcome, 'sent');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].device, kv.getItem('k307:device'));
  assert.match(calls[0].device, /^[a-z0-9]{20}$/);
  assert.equal(calls[0].version, '0.8.0');
  assert.equal(calls[0].lang, 'id');
  assert.equal(calls[0].game, 'kamar-307');
  assert.deepEqual(sender.load(), { score: 8, text: 'Bagus', name: 'Fikri', anonymous: false, sentAt: 777 });
});

test('pengirim: sibuk (429) dan gagal tidak menyimpan review, supaya pemain bisa mencoba lagi', async () => {
  for (const [status, harap] of [[429, 'busy'], [500, 'failed'], [403, 'failed']]) {
    const { sender, kv } = pengirim({ status });
    assert.equal((await sender.send(DRAF)).outcome, harap, String(status));
    assert.equal(kv.getItem('k307:review'), null);
  }
});

test('pengirim: offline di situs live menjawab offline tanpa mencoba', async () => {
  const { sender, calls } = pengirim({ env: envOf({ online: false }) });
  assert.equal((await sender.send(DRAF)).outcome, 'offline');
  assert.equal(calls.length, 0);
});

test('pengirim: dari localhost, pratinjau, file://, atau ?debug tidak ada yang keluar dan tidak ada yang disimpan', async () => {
  for (const patch of [{ host: 'localhost' }, { host: '127.0.0.1' }, { host: '' }, { host: 'abc.kamar-307.pages.dev' }, { debug: true }, { debug: true, rilis: true }]) {
    const { sender, calls, kv } = pengirim({ env: envOf(patch) });
    assert.equal((await sender.send(DRAF)).outcome, 'blocked', JSON.stringify(patch));
    assert.equal(calls.length, 0);
    assert.equal(kv.getItem('k307:review'), null, 'tidak ada review palsu yang tersimpan');
  }
});

test('pengirim: salinan itch.io juga boleh mengirim review', async () => {
  const { sender, calls } = pengirim({ env: envOf({ host: 'html-classic.itch.zone' }) });
  assert.equal((await sender.send(DRAF)).outcome, 'sent');
  assert.equal(calls.length, 1);
});

test('satu per perangkat: kirim lagi memakai id yang sama (mengganti di laporan) dan form berikutnya mulai dari yang terakhir', async () => {
  const { sender, calls } = pengirim();
  await sender.send(DRAF);
  await sender.send({ score: 3, text: 'Direvisi', name: '', anonymous: true });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].device, calls[1].device, 'id perangkat sama, jadi laporan mengganti');
  assert.equal(calls[1].score, 3);
  assert.deepEqual(sender.load(), { score: 3, text: 'Direvisi', name: '', anonymous: true, sentAt: 777 });
});

test('kolom jebakan yang terisi ikut terkirim apa adanya', async () => {
  const { sender, calls } = pengirim();
  await sender.send(DRAF, 'spam.example');
  assert.equal(calls[0].website, 'spam.example');
});
