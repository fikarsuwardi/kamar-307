import test from 'node:test';
import assert from 'node:assert/strict';
import {
  statusClass,
  healthText,
  toggleSelection,
  pruneSelection,
  captionLine,
  clockAngles,
  hotspotBox,
  stageSignature,
  shortcutFor,
  STATUS_CLASS,
  HEALTH_TEXT,
} from '../src/ui/model.js';
import { STATUS } from '../src/core/evidence.js';
import { content } from '../story/index.js';
import { makeGame } from './_helpers.js';
import { ART_IDS, renderArt } from '../src/ui/art.js';

test('setiap status bukti punya kelas tampilan, dan teks selalu menyertai warna', () => {
  for (const s of Object.values(STATUS)) assert.ok(STATUS_CLASS[s], s);
  assert.equal(statusClass('tidak_dikenal'), 's-tidak');
  assert.equal(new Set(Object.values(STATUS_CLASS)).size, 4);
});

test('setiap tingkat kekuatan kesimpulan punya teks', () => {
  for (const level of ['kosong', 'tanpa_bukti', 'rapuh', 'lemah', 'cukup', 'kuat']) {
    assert.ok(HEALTH_TEXT[level].label && HEALTH_TEXT[level].hint, level);
  }
  assert.equal(healthText('xx').label, 'Belum ada kesimpulan');
});

test('pemilihan bukti untuk dibandingkan: maksimal dua, yang terlama terlepas', () => {
  let sel = [];
  sel = toggleSelection(sel, 'a');
  sel = toggleSelection(sel, 'b');
  assert.deepEqual(sel, ['a', 'b']);
  sel = toggleSelection(sel, 'c');
  assert.deepEqual(sel, ['b', 'c']);
  sel = toggleSelection(sel, 'b');
  assert.deepEqual(sel, ['c']);
  assert.deepEqual(pruneSelection(['a', 'z'], ['a', 'b']), ['a']);
});

test('teks suara: pembicara tampil untuk ucapan, bunyi apa adanya', () => {
  assert.equal(captionLine({ kind: 'bicara', speaker: 'Maya', text: 'Sekarang kamu tahu.' }), 'Maya: "Sekarang kamu tahu."');
  assert.equal(captionLine({ kind: 'bunyi', text: '[Kunci berputar perlahan]' }), '[Kunci berputar perlahan]');
  assert.equal(captionLine({ kind: 'bicara', speaker: null, text: 'Halo.' }), 'Halo.');
});

test('sudut jarum jam', () => {
  assert.deepEqual(clockAngles('03.13'), { hour: 96.5, minute: 78 });
  const lobi = clockAngles('23.40');
  assert.equal(lobi.minute, 240);
  assert.equal(Math.round(lobi.hour), 350);
  assert.deepEqual(clockAngles('rusak'), { hour: 0, minute: 0 });
});

test('kotak hotspot tetap di dalam panggung', () => {
  assert.deepEqual(hotspotBox({ x: 50, y: 50, w: 10, h: 20 }), { left: '50%', top: '50%', width: '10%', height: '20%' });
  assert.equal(hotspotBox({ x: 120, y: -4, w: 10, h: 10 }).left, '100%');
  assert.equal(hotspotBox({ x: 120, y: -4, w: 10, h: 10 }).top, '0%');
});

test('semua hotspot di Bab 1 berada di dalam panggung dan punya label serta aksi', () => {
  for (const room of Object.values(content.rooms)) {
    for (const hs of room.hotspots) {
      assert.ok(hs.x - hs.w / 2 >= -1 && hs.x + hs.w / 2 <= 101, `${hs.id} masuk lebar panggung`);
      assert.ok(hs.y - hs.h / 2 >= -1 && hs.y + hs.h / 2 <= 101, `${hs.id} masuk tinggi panggung`);
      assert.ok(hs.label || hs.labels, `${hs.id} punya label`);
      assert.ok(hs.on && hs.on.length > 0, `${hs.id} punya aksi`);
    }
    assert.ok(ART_IDS.includes(room.art), `gambar ${room.art} tersedia`);
  }
});

test('tanda tangan panggung berubah hanya saat gambar atau hotspot berubah', () => {
  const { game } = makeGame();
  game.newGame();
  const a = stageSignature(game.roomView());
  game.narrate('hanya narasi');
  assert.equal(stageSignature(game.roomView()), a);
  game.setFlag('malam1_selesai');
  assert.notEqual(stageSignature(game.roomView()), a);
});

test('pintasan keyboard: B bukti, C catatan, angka memilih opsi, mati saat mengetik atau panel terbuka', () => {
  const ctx = { inGame: true, typing: false, modalOpen: false, options: 3 };
  assert.deepEqual(shortcutFor({ key: 'b' }, ctx), { type: 'panel', id: 'bukti' });
  assert.deepEqual(shortcutFor({ key: 'C' }, ctx), { type: 'panel', id: 'catatan' });
  assert.deepEqual(shortcutFor({ key: '2' }, ctx), { type: 'option', index: 1 });
  assert.equal(shortcutFor({ key: '4' }, ctx), null, 'tidak ada opsi keempat');
  assert.equal(shortcutFor({ key: 'b', ctrlKey: true }, ctx), null);
  assert.equal(shortcutFor({ key: 'b' }, { ...ctx, typing: true }), null);
  assert.equal(shortcutFor({ key: 'b' }, { ...ctx, modalOpen: true }), null);
  assert.equal(shortcutFor({ key: 'b' }, { ...ctx, inGame: false }), null);
  assert.equal(shortcutFor({ key: '1' }, { ...ctx, options: 0 }), null);
});

test('gambar SVG semua ruangan: tiap keadaan varian tergambar tanpa atribut style, NaN, undefined, atau tanda hubung panjang', () => {
  const dashes = [String.fromCharCode(0x2014), String.fromCharCode(0x2013)];
  const states = {};
  for (const room of Object.values(content.rooms)) {
    const list = [{}, ...(room.variants || []).map((v) => v.state)];
    // keadaan gabungan semua varian (yang bisa terjadi bersamaan di akhir cerita)
    list.push(Object.assign({}, ...list));
    states[room.id] = { art: room.art, list };
  }
  states.pelat_dinding.list.push(...[0, 1, 4, 7].map((pressed) => ({ pressed })));
  for (const [id, { art, list }] of Object.entries(states)) {
    for (const st of list) {
      const svg = renderArt(art, st);
      assert.match(svg, /^<svg /, `${id}`);
      assert.doesNotMatch(svg, /\sstyle=|NaN|undefined|null/, `${id} ${JSON.stringify(st)}`);
      for (const d of dashes) assert.equal(svg.includes(d), false, `${id} mengandung tanda hubung panjang`);
      assert.match(svg, /aria-label="[^"]{20,}"/, `${id} punya teks alternatif`);
    }
  }
  // Bab 3: pelat menampilkan ketujuh nama, dan paku yang sudah ditekan terlihat berbeda.
  const dua = renderArt('pelat_dinding', { pressed: 2 });
  for (const nama of ['Hendra', 'Sulastri', 'Surya', 'Wiryo', 'Lestari', 'Bambang', 'Gunawan']) assert.ok(dua.includes(`>${nama}<`), nama);
  assert.notEqual(dua, renderArt('pelat_dinding', { pressed: 3 }));
  assert.notEqual(renderArt('kamar_307', { wallTorn: true }), renderArt('kamar_307', { wallTorn: true, plateFound: true }));
  assert.notEqual(renderArt('kamar_307', { plateFound: true }), renderArt('kamar_307', { plateFound: true, wallOpen: true }));
  assert.ok(renderArt('lorong_3', { flicker: true, flickerHard: true }).includes('flick-hard'));
  assert.equal(renderArt('lorong_3', { flicker: true }).includes('flick-hard'), false);
  assert.notEqual(renderArt('ruang_rekam', {}), renderArt('ruang_rekam', { rackEmpty: true }));
});
