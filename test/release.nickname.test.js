import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMemoryStorage, KEYS } from '../src/core/save.js';
import {
  NICKNAME_MAX,
  NICKNAME_MIN,
  cleanNickname,
  isNickname,
  loadNickname,
  saveNickname,
  markSent,
  nicknameBody,
  outcomeOf,
  sendNickname,
  createNicknameSync,
} from '../src/release/nickname.js';
import { envOf, blockedStorage, makeGame } from './_helpers.js';

const DEVICE = 'abcdefghij0123456789';
const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');

test('membersihkan seperti laporan: karakter kendali jadi spasi, spasi beruntun jadi satu, dipangkas', () => {
  assert.equal(cleanNickname('  Fikar   S  '), 'Fikar S');
  assert.equal(cleanNickname('Ab\ncd\t\u0007e'), 'Ab cd e');
  assert.equal(cleanNickname(null), '');
  assert.equal(cleanNickname(undefined), '');
});

test('dipotong di 20 karakter, emoji dihitung satu', () => {
  assert.equal(cleanNickname('a'.repeat(25)), 'a'.repeat(NICKNAME_MAX));
  assert.equal([...cleanNickname('😀'.repeat(22))].length, NICKNAME_MAX);
  assert.equal(isNickname('😀'.repeat(20)), true, 'dua puluh emoji sah');
  assert.equal(isNickname('😀'.repeat(21)), false);
});

test('sah bila 2 sampai 20 karakter sesudah dibersihkan: kurang dari 2 ditolak', () => {
  assert.equal(NICKNAME_MIN, 2);
  assert.equal(NICKNAME_MAX, 20);
  assert.equal(isNickname(cleanNickname('')), false);
  assert.equal(isNickname(cleanNickname('   ')), false);
  assert.equal(isNickname(cleanNickname('  a  ')), false, 'satu karakter');
  assert.equal(isNickname(cleanNickname('😀')), false, 'satu emoji');
  assert.equal(isNickname(cleanNickname('Al')), true);
  assert.equal(isNickname(cleanNickname('😀😀')), true);
  assert.equal(isNickname('a'.repeat(20)), true);
  assert.equal(isNickname('a'.repeat(21)), false);
  assert.equal(isNickname(' dengan spasi '), false, 'harus sudah bersih');
  assert.equal(isNickname(42), false);
  assert.equal(isNickname(null), false);
});

test('nama tersimpan di k307:nickname sebagai { v, name, sent }, baru berstatus belum terkirim', () => {
  const kv = createMemoryStorage();
  assert.equal(loadNickname(kv), null);
  assert.equal(saveNickname(kv, 'Rani'), true);
  assert.deepEqual(JSON.parse(kv.getItem('k307:nickname')), { v: 1, name: 'Rani', sent: false });
  assert.deepEqual(loadNickname(kv), { name: 'Rani', sent: false });
  assert.equal(markSent(kv, 'Rani'), true);
  assert.deepEqual(JSON.parse(kv.getItem('k307:nickname')), { v: 1, name: 'Rani', sent: true });
  assert.deepEqual(kv.keys(), ['k307:nickname'], 'tidak ada kunci lain yang ditulis');
});

test('nama yang sama membawa tanda terkirimnya, nama baru tidak', () => {
  const kv = createMemoryStorage();
  saveNickname(kv, 'Rani');
  markSent(kv, 'Rani');
  saveNickname(kv, 'Rani');
  assert.equal(loadNickname(kv).sent, true);
  saveNickname(kv, 'Dewi');
  assert.deepEqual(loadNickname(kv), { name: 'Dewi', sent: false });
});

test('nama yang diubah saat sedang dikirim tidak ikut ditandai terkirim', () => {
  const kv = createMemoryStorage();
  saveNickname(kv, 'Rani');
  saveNickname(kv, 'Dewi');
  assert.equal(markSent(kv, 'Rani'), false);
  assert.deepEqual(loadNickname(kv), { name: 'Dewi', sent: false });
});

test('nama yang tidak sah tidak disimpan', () => {
  const kv = createMemoryStorage();
  assert.equal(saveNickname(kv, 'A'), false);
  assert.equal(saveNickname(kv, ' Rani '), false);
  assert.equal(saveNickname(kv, 'x'.repeat(21)), false);
  assert.equal(loadNickname(kv), null);
});

test('data rusak, versi tak dikenal, atau penyimpanan yang menolak tidak melempar galat', () => {
  const dengan = (v) => {
    const kv = createMemoryStorage();
    kv.setItem('k307:nickname', v);
    return kv;
  };
  assert.equal(loadNickname(dengan('{rusak')), null);
  assert.equal(loadNickname(dengan(JSON.stringify({ v: 2, name: 'Rani', sent: true }))), null);
  assert.equal(loadNickname(dengan(JSON.stringify({ v: 1, name: 'R', sent: true }))), null);
  assert.equal(loadNickname(dengan(JSON.stringify({ v: 1, name: 5, sent: true }))), null);
  assert.deepEqual(loadNickname(dengan(JSON.stringify({ v: 1, name: 'Rani', sent: 'ya' }))), { name: 'Rani', sent: false });
  assert.equal(loadNickname(blockedStorage), null);
  assert.equal(saveNickname(blockedStorage, 'Rani'), false);
  assert.equal(markSent(blockedStorage, 'Rani'), false);
});

test('isi kiriman: game, device, name', () => {
  assert.deepEqual(nicknameBody(DEVICE, 'Rani'), { game: 'kamar-307', device: DEVICE, name: 'Rani' });
});

test('hasil menurut status: 204 terkirim, 429 sibuk, lainnya gagal', () => {
  assert.equal(outcomeOf(204), 'sent');
  assert.equal(outcomeOf(429), 'busy');
  for (const status of [200, 400, 403, 413, 500, 0]) assert.equal(outcomeOf(status), 'failed', String(status));
});

test('mengirim: teks JSON tanpa preflight ke titik akhir nama, lalu membaca status', async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    return { status: 204 };
  };
  const body = nicknameBody(DEVICE, 'Rani');
  assert.equal(await sendNickname(body, fetcher, true), 'sent');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://laporan-game.pages.dev/api/nama');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.mode, 'cors');
  assert.deepEqual(calls[0].init.headers, { 'Content-Type': 'text/plain' });
  assert.deepEqual(JSON.parse(calls[0].init.body), { game: 'kamar-307', device: DEVICE, name: 'Rani' });
  assert.equal(await sendNickname(body, async () => ({ status: 429 }), true), 'busy');
  assert.equal(await sendNickname(body, async () => ({ status: 500 }), true), 'failed');
  assert.equal(await sendNickname(body, async () => Promise.reject(new TypeError('Failed to fetch')), true), 'failed');
});

test('permintaan yang menggantung dianggap gagal setelah batas waktu, dan saat offline tidak dicoba', async () => {
  const hang = (_url, init) => new Promise((_ok, bad) => init.signal.addEventListener('abort', () => bad(new Error('batal'))));
  assert.equal(await sendNickname(nicknameBody(DEVICE, 'Rani'), hang, true, { timeoutMs: 15 }), 'failed');
  let dipanggil = false;
  assert.equal(
    await sendNickname(nicknameBody(DEVICE, 'Rani'), async () => {
      dipanggil = true;
      return { status: 204 };
    }, false),
    'offline',
  );
  assert.equal(dipanggil, false);
});

function pengirim({ env = envOf(), statuses = [204] } = {}) {
  const kv = createMemoryStorage();
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push(JSON.parse(init.body));
    const status = statuses.length > 1 ? statuses.shift() : statuses[0];
    return { status };
  };
  const sync = createNicknameSync({ kv, env, fetch: fetcher, device: () => DEVICE });
  return { kv, calls, sync };
}

test('sinkron: mengirim nama yang belum sampai dan menandainya terkirim, tidak mengirim dua kali', async () => {
  const { kv, calls, sync } = pengirim();
  assert.equal(await sync(), 'tidak_perlu', 'belum ada nama');
  saveNickname(kv, 'Rani');
  assert.equal(await sync(), 'sent');
  assert.deepEqual(calls, [{ game: 'kamar-307', device: DEVICE, name: 'Rani' }]);
  assert.equal(loadNickname(kv).sent, true);
  assert.equal(await sync(), 'tidak_perlu');
  assert.equal(calls.length, 1);
});

test('sinkron: ulang tiap halaman dibuka sampai 204 (gagal, sibuk, offline tetap belum terkirim)', async () => {
  const { kv, calls, sync } = pengirim({ statuses: [500, 429, 204] });
  saveNickname(kv, 'Rani');
  assert.equal(await sync(), 'failed');
  assert.equal(loadNickname(kv).sent, false);
  assert.equal(await sync(), 'busy');
  assert.equal(loadNickname(kv).sent, false);
  assert.equal(await sync(), 'sent');
  assert.equal(loadNickname(kv).sent, true);
  assert.equal(calls.length, 3);
  const off = pengirim({ env: envOf({ online: false }) });
  saveNickname(off.kv, 'Rani');
  assert.equal(await off.sync(), 'offline');
  assert.equal(off.calls.length, 0);
  assert.equal(loadNickname(off.kv).sent, false);
});

test('sinkron: tidak ada yang keluar dari localhost, pratinjau, atau dengan ?debug, dan nama tetap tersimpan belum terkirim', async () => {
  for (const patch of [{ host: 'localhost' }, { host: '127.0.0.1' }, { host: 'abc.kamar-307.pages.dev' }, { debug: true }, { debug: true, rilis: true }]) {
    const { kv, calls, sync } = pengirim({ env: envOf(patch) });
    saveNickname(kv, 'Rani');
    assert.equal(await sync(), 'dilewati', JSON.stringify(patch));
    assert.equal(calls.length, 0);
    assert.deepEqual(loadNickname(kv), { name: 'Rani', sent: false });
  }
});

test('sinkron: nama diganti saat sedang dikirim, nama lama tidak menimpa dan nama baru dikirim sesudahnya, berurutan', async () => {
  const kv = createMemoryStorage();
  const urutan = [];
  let lepas;
  const fetcher = (url, init) => {
    const name = JSON.parse(init.body).name;
    urutan.push(`mulai ${name}`);
    if (name === 'Rani') return new Promise((ok) => (lepas = () => ok({ status: 204 })));
    return Promise.resolve({ status: 204 });
  };
  const sync = createNicknameSync({ kv, env: envOf(), fetch: fetcher, device: () => DEVICE });
  saveNickname(kv, 'Rani');
  const pertama = sync();
  await new Promise((r) => setTimeout(r, 5));
  saveNickname(kv, 'Dewi');
  const kedua = sync();
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(urutan, ['mulai Rani'], 'yang kedua menunggu yang pertama selesai');
  lepas();
  assert.equal(await pertama, 'sent');
  assert.equal(await kedua, 'sent');
  assert.deepEqual(urutan, ['mulai Rani', 'mulai Dewi']);
  assert.deepEqual(loadNickname(kv), { name: 'Dewi', sent: true });
});

// ---------------------------------------------------------------------------------------------
// Nama tidak boleh merusak progres: semua simpanan di test/fixtures tetap termuat sama persis.
// ---------------------------------------------------------------------------------------------

const SEMUA_FIXTURE = readdirSync(fixtureDir).filter((f) => f.endsWith('.json'));

test('ada simpanan nyata di test/fixtures yang diuji', () => {
  assert.ok(SEMUA_FIXTURE.length >= 27, `ada ${SEMUA_FIXTURE.length} simpanan`);
});

test('semua simpanan nyata: menyimpan nama tidak mengubah satu byte pun dari simpanan, dan state termuat sama persis', () => {
  for (const nama of SEMUA_FIXTURE) {
    const raw = readFileSync(join(fixtureDir, nama), 'utf8');
    const storage = createMemoryStorage();
    storage.setItem(KEYS.save, raw);
    const sebelum = makeGame({ storage });
    assert.equal(sebelum.game.loadGame().ok, true, nama);
    const stateSebelum = structuredClone(sebelum.game.state);
    assert.equal(loadNickname(storage), null, 'pemain lama belum punya nama: kartu akan bertanya sekali');

    assert.equal(saveNickname(storage, 'Pemain Lama'), true);
    assert.equal(markSent(storage, 'Pemain Lama'), true);

    assert.equal(storage.getItem(KEYS.save), raw, `${nama}: simpanan tidak berubah satu byte pun`);
    assert.deepEqual(storage.keys().sort(), [KEYS.nickname, KEYS.save].sort(), `${nama}: hanya kunci nama yang bertambah`);
    const sesudah = makeGame({ storage });
    assert.equal(sesudah.game.loadGame().ok, true, nama);
    assert.deepEqual(sesudah.game.state, stateSebelum, `${nama}: termuat sama persis`);
    assert.deepEqual(sesudah.game.store.readEndings(), sebelum.game.store.readEndings());
  }
});

test('nama bertahan lewat Hapus simpanan dan Mulai baru; simpanan dan nama tidak saling menyentuh', () => {
  const storage = createMemoryStorage();
  const ctx = makeGame({ storage });
  saveNickname(storage, 'Rani');
  markSent(storage, 'Rani');
  ctx.game.newGame();
  assert.deepEqual(loadNickname(storage), { name: 'Rani', sent: true });
  assert.equal(ctx.game.hasSave(), true);
  const nama = storage.getItem(KEYS.nickname);
  ctx.game.deleteSave();
  assert.equal(ctx.game.hasSave(), false);
  assert.equal(storage.getItem(KEYS.nickname), nama, 'Hapus simpanan tidak menghapus nama');
  ctx.game.newGame();
  assert.equal(storage.getItem(KEYS.nickname), nama, 'Mulai baru tidak menyentuh nama');
});

test('permainan baru dan pemuatan tidak pernah menulis kunci nama, lokasi, review, atau perangkat sendiri', () => {
  const storage = createMemoryStorage();
  const ctx = makeGame({ storage });
  ctx.game.newGame();
  ctx.game.interact('h_resepsionis');
  const kunci = storage.keys().filter((k) => k !== KEYS.save && k !== KEYS.rewind && k !== KEYS.endings && k !== KEYS.settings);
  assert.deepEqual(kunci, [], 'hanya kunci permainan yang ditulis Game');
});
