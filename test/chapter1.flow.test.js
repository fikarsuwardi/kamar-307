import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, playDialogue } from './_helpers.js';

// Jalan lengkap potongan Bab 1, memakai API yang sama dengan UI.

function toKamar307(ctx) {
  const { game } = ctx;
  game.newGame();
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
  game.interact('h_tangga');
  game.interact('h_pintu_307');
}

test('permainan baru: Bab 1, lobi, berkas awal, tujuan pertama, dan ambience bab diumumkan', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  game.newGame();
  assert.equal(game.state.chapter, 1);
  assert.equal(game.state.roomId, 'lobi');
  assert.equal(game.state.time, '23.40');
  assert.deepEqual(game.state.evidence.found, ['ev_berkas_polisi']);
  assert.equal(game.state.evidence.status.ev_berkas_polisi, 'tidak_stabil');
  assert.equal(game.objective().id, 'o_minta_kunci');
  assert.deepEqual(ofType('chapter:enter').map((c) => c.label), ['Bab 1: Check-in']);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'ev:ev_berkas_polisi'), 'entri otomatis dari berkas awal');
  assert.ok(game.log.some((l) => l.text.startsWith('Hotel Aruna. Pukul 23.40.')), 'narasi pembuka');
  const view = game.roomView();
  assert.equal(view.title, 'Lobi Hotel Aruna');
  assert.equal(view.artState.receptionist, undefined, 'resepsionis ada (bawaan)');
  assert.equal(view.artState.key307, true, 'kunci 307 masih di papan');
  assert.equal(view.hotspots.length, 6);
});

test('pintu terkunci sebelum dialog, register tertutup sebelum Dimas bicara', () => {
  const { game } = makeGame();
  game.newGame();
  game.interact('h_tangga');
  assert.equal(game.state.roomId, 'lobi');
  assert.match(game.log.at(-1).text, /belum terdaftar tidak boleh naik/);
  game.interact('h_register');
  assert.match(game.log.at(-1).text, /Dimas menutup buku register/);
  assert.equal(game.state.evidence.found.includes('ev_catatan_checkout'), false);
  assert.deepEqual(game.interact('h_tidak_ada'), { ok: false, reason: 'tidak_ada' });
  game.interact('h_pintu_307'); // hotspot ruangan lain tidak bisa dipicu dari lobi
  assert.equal(game.state.roomId, 'lobi');
});

test('dialog Dimas: pilihan sekali pakai, bocoran prosedur jadi catatan, keputusan sabar', () => {
  const { game, ofType } = makeGame();
  game.newGame();
  game.interact('h_resepsionis');
  assert.equal(game.dialogueView().who, 'narator');
  assert.deepEqual(game.interact('h_papan_kunci'), { ok: false, reason: 'dialog' }, 'hotspot terkunci saat dialog');
  playDialogue(game, ['Kamar 307.', 'Perbaikan apa?', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
  assert.equal(game.dialogue, null);
  assert.equal(game.flag('punya_kunci_307'), true);
  assert.equal(game.flag('izin_naik'), true);
  assert.equal(game.flag('keputusan_dimas'), 'sabar');
  assert.equal(game.flag('dimas_tahu_bima'), true);
  assert.equal(game.flag('dialog_dimas_selesai'), true);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_prosedur_sebelas'));
  assert.equal(ofType('dialogue:start').length, 1);
  assert.equal(ofType('dialogue:end').length, 1);
  // Setelah selesai, Dimas hanya menjawab dialog singkat.
  game.interact('h_resepsionis');
  assert.equal(game.dialogueView().text, 'Ada yang bisa saya bantu lagi, Bu?');
});

test('dialog Dimas: jalur ancaman menyimpan keputusan berbeda', () => {
  const { game } = makeGame();
  game.newGame();
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Saya tidak menanyakan kamar lain', 'Tidak perlu. Kuncinya sekarang']);
  assert.equal(game.flag('keputusan_dimas'), 'ancam');
  assert.equal(game.flag('punya_kunci_307'), true);
  assert.equal(game.flag('dimas_tahu_bima'), undefined);
});

test('masuk Kamar 307 membunyikan kunci berputar dan memindahkan ruangan', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  toKamar307(ctx);
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.flag('masuk_307'), true);
  assert.ok(ofType('audio:event').some((e) => e.id === 'nara_masuk_307'));
  assert.equal(game.objective().id, 'o_periksa');
  // Keluar lalu masuk lagi tidak membunyikan kunci untuk kedua kalinya.
  const before = ofType('audio:event').length;
  game.interact('h_pintu_keluar');
  game.interact('h_pintu_307');
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(ofType('audio:event').length, before);
});

test('ranjang menolak menunggu sebelum kamar diperiksa', () => {
  const ctx = makeGame();
  toKamar307(ctx);
  ctx.game.interact('h_ranjang');
  assert.equal(ctx.game.sequence, null);
  assert.match(ctx.game.log.at(-1).text, /Kolong ranjang/);
});

test('jalan lengkap: bukti, perbandingan, status berubah, malam pertama, lobi berubah, bab selesai', () => {
  const ctx = makeGame();
  const { game, sched, ofType } = ctx;
  game.newGame();
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);

  // Register: bukti palsu yang tampak biasa.
  game.interact('h_register');
  assert.equal(game.state.evidence.status.ev_catatan_checkout, 'tidak_stabil');

  game.interact('h_tangga');
  game.interact('h_pintu_307');
  game.interact('h_kolong');
  assert.ok(game.state.evidence.found.includes('ev_jam_bima'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'ev:ev_jam_bima' && e.mystery === 'bima'));

  // Dimiliki saja belum membongkar apa pun.
  assert.equal(game.state.evidence.status.ev_catatan_checkout, 'tidak_stabil');
  const exposure = game.compareEvidence('ev_catatan_checkout', 'ev_jam_bima');
  assert.equal(exposure.type, 'contradicts');
  assert.equal(exposure.typeLabel, 'Bertentangan');
  assert.equal(game.state.evidence.status.ev_catatan_checkout, 'palsu');
  assert.ok(ofType('evidence:status').some((s) => s.id === 'ev_catatan_checkout' && s.to === 'palsu'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'st:ev_catatan_checkout:palsu' && e.kind === 'perubahan'));
  assert.match(game.evidenceView('ev_catatan_checkout').reason, /ditulis ulang/);

  game.compareEvidence('ev_berkas_polisi', 'ev_jam_bima');
  assert.equal(game.state.evidence.status.ev_berkas_polisi, 'tidak_stabil', 'baru satu pendukung');

  // Malam pertama.
  game.interact('h_ranjang');
  assert.equal(game.busy, true);
  assert.deepEqual(game.interact('h_jendela'), { ok: false, reason: 'sibuk' });
  assert.equal(game.state.casebook.entries.some((e) => e.id === 'note:note_ketukan_dinding'), false);
  const audioBefore = ofType('audio:event').length;
  sched.advance(4000);
  assert.deepEqual(ofType('time:changed').map((t) => t.time).slice(-2), ['01.20', '02.45']);
  sched.advance(60000);
  assert.equal(game.busy, false);
  assert.equal(game.flag('malam1_selesai'), true);
  assert.deepEqual(
    ofType('audio:event').slice(audioBefore).map((e) => e.id),
    ['hening_sebelum_ketukan', 'dinding_ketukan', 'daftar_nama_dibaca'],
    'urutan audio: keheningan dulu, lalu ketukan, lalu daftar nama',
  );
  assert.equal(game.state.time, '03.13');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_ketukan_dinding'));
  assert.equal(game.roomView().artState.wallTorn, true);

  // Daftar tamu lama: terkontaminasi sejak ditemukan.
  assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_celah'), true);
  game.interact('h_celah');
  assert.equal(game.state.evidence.status.ev_daftar_tamu_lama, 'terkontaminasi');
  assert.match(game.evidenceView('ev_daftar_tamu_lama').reason, /dipengaruhi ingatan/);
  assert.equal(game.roomView().artState.gapEmpty, true);
  assert.equal(game.objective().id, 'o_lobi');

  // Lobi berubah.
  game.interact('h_pintu_keluar');
  assert.equal(game.roomView().artState.door307Ajar, true);
  game.interact('h_turun');
  const lobi = game.roomView();
  assert.equal(lobi.artState.receptionist, false);
  assert.equal(lobi.artState.clock, '03.13');
  assert.equal(lobi.hotspots.find((h) => h.id === 'h_resepsionis').label, 'Kursi resepsionis (kosong)');
  game.interact('h_papan_kunci');
  assert.ok(game.state.evidence.found.includes('ev_kunci_kembali'));
  assert.equal(game.objective().id, 'o_bandingkan');
  assert.equal(game.state.flags.tuntas_bab1, undefined);

  // Verifikasi berkas: dua sumber terpisah, jam Bima dan kunci di papan.
  const r = game.compareEvidence('ev_berkas_polisi', 'ev_kunci_kembali');
  assert.equal(r.type, 'supports');
  assert.equal(game.state.evidence.status.ev_berkas_polisi, 'terverifikasi');
  assert.deepEqual(r.changes, [{ id: 'ev_berkas_polisi', from: 'tidak_stabil', to: 'terverifikasi' }]);
  assert.equal(game.state.flags.tuntas_bab1, true);
  const done = ofType('chapter:complete');
  assert.equal(done.length, 1);
  assert.deepEqual(done[0].next, { n: 2, label: 'Bab 2: Tiga Belas Menit', playable: true });
  assert.equal(done[0].chapter, 1);
  assert.match(done[0].endText, /namamu ada di dalamnya/);
  assert.equal(game.objective(), null);

  // Keempat tingkat reliabilitas terlihat bersamaan.
  const statuses = new Set(Object.values(game.state.evidence.status));
  assert.deepEqual([...statuses].sort(), ['palsu', 'terkontaminasi', 'terverifikasi', 'tidak_stabil']);
  assert.equal(ctx.bus.errors.length, 0);
});

test('melewati urutan malam pertama menghasilkan keadaan akhir yang sama, tanpa suara', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  toKamar307(ctx);
  game.interact('h_kolong');
  game.interact('h_ranjang');
  const audioBefore = ofType('audio:event').length;
  assert.equal(game.skipSequence(), true);
  assert.equal(game.busy, false);
  assert.equal(game.flag('malam1_selesai'), true);
  assert.equal(game.state.time, '03.13');
  assert.equal(ofType('audio:event').length, audioBefore, 'dilewati berarti tidak ada suara');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_ketukan_dinding'));
  assert.equal(game.skipSequence(), false);
});

test('keluar ke judul di tengah urutan membatalkan pewaktu dan tidak mengubah simpanan', () => {
  const ctx = makeGame();
  const { game, sched, storage } = ctx;
  toKamar307(ctx);
  game.interact('h_kolong');
  const saved = storage.getItem('k307:save');
  game.interact('h_ranjang');
  game.leave();
  assert.equal(game.busy, false);
  assert.equal(sched.pending(), 0);
  sched.advance(60000);
  assert.equal(storage.getItem('k307:save'), saved);
  assert.equal(game.flag('malam1_selesai'), undefined);
});

test('kesimpulan yang bersandar pada bukti palsu ditandai perlu ditinjau setelah terbongkar', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  game.newGame();
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
  game.interact('h_register');
  const r = game.setConclusion('bima', { hypothesis: 'bersembunyi', evidence: ['ev_catatan_checkout'] });
  assert.equal(r.ok, true);
  assert.equal(game.casebookView().mysteries.find((m) => m.id === 'bima').health.level, 'lemah');
  game.interact('h_tangga');
  game.interact('h_pintu_307');
  game.interact('h_kolong');
  game.compareEvidence('ev_catatan_checkout', 'ev_jam_bima');
  assert.deepEqual(ofType('casebook:review'), [{ mystery: 'bima' }]);
  const view = game.casebookView().mysteries.find((m) => m.id === 'bima');
  assert.equal(view.conclusion.needsReview, true);
  assert.equal(view.health.level, 'rapuh');
  // Pemain mengubah kesimpulan berdasarkan bukti baru.
  const again = game.setConclusion('bima', { hypothesis: 'ditahan', evidence: ['ev_jam_bima'] });
  assert.equal(again.revision, 2);
  assert.equal(game.casebookView().mysteries.find((m) => m.id === 'bima').conclusion.needsReview, false);
  assert.equal(game.setConclusion('bima', { hypothesis: 'pembuka_pintu' }).ok, false, 'hipotesis bab 6 belum tersedia');
});

test('muat di tengah Bab 1 mengembalikan ruangan, bukti, status, tujuan, dan ambience bab', () => {
  const a = makeGame();
  toKamar307(a);
  a.game.interact('h_kolong');
  a.game.compareEvidence('ev_berkas_polisi', 'ev_jam_bima');
  const b = makeGame({ storage: a.storage });
  assert.equal(b.game.loadGame().ok, true);
  assert.equal(b.game.state.roomId, 'kamar_307');
  assert.equal(b.game.objective().id, 'o_tunggu');
  assert.equal(b.game.state.evidence.status.ev_berkas_polisi, 'tidak_stabil');
  assert.deepEqual(b.ofType('chapter:enter').map((c) => c.restored), [true]);
  assert.deepEqual(b.ofType('room:enter').map((c) => c.roomId), ['kamar_307']);
  // Hubungan yang sudah dibandingkan tetap terhitung setelah muat.
  b.game.interact('h_pintu_keluar');
  b.game.interact('h_turun');
  b.game.setFlag('malam1_selesai');
  b.game.interact('h_papan_kunci');
  b.game.compareEvidence('ev_berkas_polisi', 'ev_kunci_kembali');
  assert.equal(b.game.state.evidence.status.ev_berkas_polisi, 'terverifikasi');
});

test('linimasa dan tuduhan: API tersedia di game, terkunci sampai bab yang tepat', () => {
  const ctx = makeGame();
  const { game } = ctx;
  toKamar307(ctx);
  game.interact('h_kolong');
  assert.deepEqual(game.timelineEvents().map((e) => e.id), ['t_jam_berhenti']);
  assert.equal(game.setTimeline(['t_bima_masuk']).ok, false);
  assert.equal(game.setTimeline(['t_jam_berhenti']).ok, true);
  assert.equal(game.checkTimeline().ordered, true);
  assert.equal(game.accuse('maya', { suspect: 'arya', evidence: ['ev_jam_bima'] }).reason, 'belum_terbuka');
  assert.equal(game.casebookView().mysteries.every((m) => m.canAccuse === false), true);
});
