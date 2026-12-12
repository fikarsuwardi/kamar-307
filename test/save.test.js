import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage, safeStorage, createSaveStore, migrateSave, KEYS, SAVE_VERSION, STORAGE_PREFIX } from '../src/core/save.js';
import { createRegistry } from '../src/core/evidence.js';
import { createState } from '../src/core/state.js';
import { content } from '../story/index.js';
import { makeGame } from './_helpers.js';

const registry = createRegistry(content.evidence);

test('semua kunci penyimpanan berprefiks k307:', () => {
  assert.equal(STORAGE_PREFIX, 'k307:');
  for (const k of Object.values(KEYS)) assert.ok(k.startsWith('k307:'), k);
  assert.equal(SAVE_VERSION, 1);
});

test('tulis lalu baca simpanan: bentuk berversi, state kembali utuh', () => {
  const storage = createMemoryStorage();
  const store = createSaveStore(storage, content, registry, () => 99);
  assert.equal(store.exists(), false);
  const s = createState(content);
  s.chapter = 1;
  s.flags.punya_kunci_307 = true;
  s.roomId = 'lorong_3';
  s.evidence.found.push('ev_berkas_polisi');
  store.write(s);
  const raw = JSON.parse(storage.getItem('k307:save'));
  assert.equal(raw.v, 1);
  assert.equal(raw.savedAt, 99);
  const back = store.read();
  assert.equal(back.ok, true);
  assert.equal(back.state.roomId, 'lorong_3');
  assert.equal(back.state.flags.punya_kunci_307, true);
  assert.deepEqual(back.state.evidence.found, ['ev_berkas_polisi']);
  store.clear();
  assert.equal(store.exists(), false);
});

test('simpanan rusak, dari versi lebih baru, atau tak masuk akal ditolak tanpa melempar galat', () => {
  const storage = createMemoryStorage();
  const store = createSaveStore(storage, content, registry);
  storage.setItem(KEYS.save, '{bukan json');
  assert.equal(store.read().ok, false);
  storage.setItem(KEYS.save, JSON.stringify({ v: 99, state: {} }));
  assert.equal(store.read().reason, 'versi_tidak_dikenal');
  storage.setItem(KEYS.save, JSON.stringify({ v: 1, state: { chapter: 'x' } }));
  assert.equal(store.read().reason, 'bab_tidak_sah');
  storage.setItem(KEYS.save, JSON.stringify({ v: 1, state: { chapter: 9 } }));
  assert.equal(store.read().ok, false);
});

test('muat merapikan data: ruangan hilang jatuh ke awal, bukti tak dikenal dibuang', () => {
  const storage = createMemoryStorage();
  const store = createSaveStore(storage, content, registry);
  storage.setItem(
    KEYS.save,
    JSON.stringify({ v: 1, state: { chapter: 1, roomId: 'ruang_hilang', evidence: { found: ['ev_jam_bima', 'ev_hantu'] } } }),
  );
  const r = store.read();
  assert.equal(r.ok, true);
  assert.equal(r.state.roomId, content.startRoom);
  assert.deepEqual(r.state.evidence.found, ['ev_jam_bima']);
});

test('migrasi: simpanan lama dinaikkan bertahap ke versi sekarang', () => {
  const migrations = {
    1: (s) => ({ ...s, state: { ...s.state, naik1: true } }),
    2: (s) => ({ ...s, state: { ...s.state, naik2: true } }),
  };
  const out = migrateSave({ v: 1, state: {} }, migrations, 3);
  assert.equal(out.v, 3);
  assert.deepEqual(out.state, { naik1: true, naik2: true });
  assert.equal(migrateSave({ v: 1, state: {} }, {}, 2), null, 'migrasi hilang berarti ditolak');
  assert.equal(migrateSave({ v: 4, state: {} }, migrations, 3), null);
  assert.equal(migrateSave(null), null);
  assert.equal(migrateSave({ v: 0 }), null);
});

test('storage yang menolak tulis (mode privat) jatuh ke memori, game tetap jalan', () => {
  const broken = {
    getItem() {
      throw new Error('ditolak');
    },
    setItem() {
      throw new Error('ditolak');
    },
    removeItem() {
      throw new Error('ditolak');
    },
  };
  const s = safeStorage(broken);
  assert.equal(s.setItem('k307:x', '1'), false);
  assert.equal(s.getItem('k307:x'), '1');
  s.removeItem('k307:x');
  assert.equal(s.getItem('k307:x'), null);
  assert.equal(s.persistent, false);
});

test('pengaturan memakai kunci sendiri dan tidak ikut terhapus bersama simpanan', () => {
  const storage = createMemoryStorage();
  const store = createSaveStore(storage, content, registry);
  store.writeSettings({ volume: { master: 0.2 } });
  store.write(createState(content));
  store.clear();
  assert.deepEqual(store.readSettings(), { volume: { master: 0.2 } });
  assert.ok(storage.keys().every((k) => k.startsWith('k307:')));
});

test('game: simpan otomatis saat main, muat mengembalikan ruangan, bukti, dan flag', () => {
  const { game, storage } = makeGame();
  assert.equal(game.hasSave(), false);
  game.newGame();
  assert.equal(game.hasSave(), true, 'permainan baru langsung tersimpan');
  game.setFlag('punya_kunci_307');
  game.addEvidence('ev_jam_bima');
  game.goTo('lorong_3');
  const { game: g2 } = makeGame({ storage });
  assert.equal(g2.hasSave(), true);
  const res = g2.loadGame();
  assert.equal(res.ok, true);
  assert.equal(g2.state.roomId, 'lorong_3');
  assert.equal(g2.flag('punya_kunci_307'), true);
  assert.ok(g2.state.evidence.found.includes('ev_jam_bima'));
  assert.equal(g2.state.evidence.status.ev_jam_bima, 'tidak_stabil', 'status dihitung ulang saat muat');
  assert.equal(g2.roomView().id, 'lorong_3');
});

test('game: tidak menyimpan saat dialog atau urutan berjalan, lalu menyimpan setelah selesai', () => {
  const { game, storage, sched } = makeGame();
  game.newGame();
  game.setFlag('izin_naik');
  game.goTo('lobi');
  const before = storage.getItem(KEYS.save);
  game.startDialogue('dimas_lagi');
  game.setFlag('tengah_dialog');
  game.apply([{ set: 'tengah_dialog_2' }]);
  assert.equal(storage.getItem(KEYS.save), before, 'tidak menulis saat dialog aktif');
  game.advanceDialogue(); // baris pembuka, lalu muncul pilihan
  game.chooseOption(1); // Tidak. Terima kasih. -> selesai
  assert.notEqual(storage.getItem(KEYS.save), before);
  assert.equal(JSON.parse(storage.getItem(KEYS.save)).state.flags.tengah_dialog_2, true);

  game.addEvidence('ev_jam_bima');
  game.startSequence('malam_pertama');
  const mid = storage.getItem(KEYS.save);
  sched.advance(3000);
  assert.equal(storage.getItem(KEYS.save), mid, 'tidak menulis saat urutan berjalan');
  sched.advance(60000);
  assert.equal(JSON.parse(storage.getItem(KEYS.save)).state.flags.malam1_selesai, true);
});
