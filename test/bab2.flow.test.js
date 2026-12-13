import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, playDialogue } from './_helpers.js';
import { content } from '../story/index.js';
import { AUDIO_EVENTS } from '../audio/events.js';
import { speechPlan } from '../audio/synth.js';
import { validateContent } from '../src/core/validate.js';
import { AUDIO_EVENT_IDS } from '../audio/events.js';

// Jalan lengkap potongan Bab 2 lewat API yang sama dengan UI, dari Bab 1 yang baru selesai.

function finishBab1(ctx) {
  const { game, sched } = ctx;
  game.newGame();
  game.interact('h_resepsionis');
  playDialogue(game, ['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
  game.interact('h_register');
  game.interact('h_tangga');
  game.interact('h_pintu_307');
  game.interact('h_kolong');
  game.compareEvidence('ev_catatan_checkout', 'ev_jam_bima');
  game.compareEvidence('ev_berkas_polisi', 'ev_jam_bima');
  game.interact('h_ranjang');
  sched.advance(64000);
  game.interact('h_celah');
  game.interact('h_pintu_keluar');
  game.interact('h_turun');
  game.interact('h_papan_kunci');
  game.compareEvidence('ev_berkas_polisi', 'ev_kunci_kembali');
  assert.equal(game.flag('tuntas_bab1'), true);
}

// Membaca dialog sampai selesai sambil mengumpulkan teks tiap baris (baris dialog tidak masuk ke log narasi).
function bacaDialog(game) {
  const lines = [];
  let guard = 0;
  while (game.dialogue && guard++ < 100) {
    const v = game.dialogueView();
    assert.equal(v.kind, 'line');
    lines.push(v.text);
    game.advanceDialogue();
  }
  return lines.join('\n');
}

// Dari lobi Bab 2 sampai buku tamu dibaca.
function bacaBukuTamu(ctx) {
  const { game } = ctx;
  game.interact('h_laci_meja');
  game.interact('h_pintu_arsip');
  game.interact('h_buku_tamu');
  return bacaDialog(game);
}

function putarRekaman(ctx, pilihan) {
  const { game, sched } = ctx;
  game.interact('h_pemutar');
  assert.equal(game.busy, true);
  sched.advance(31000);
  assert.equal(game.busy, false);
  assert.equal(game.dialogueView().id, 'keputusan_rekaman');
  playDialogue(game, [pilihan]);
}

test('konten Bab 2 sah, termasuk rujukan audio dan ruang arsip', () => {
  assert.deepEqual(validateContent(content, { audioEventIds: AUDIO_EVENT_IDS }), []);
  assert.ok(content.rooms.ruang_arsip);
  assert.equal(content.chapters[1].playable, true);
  assert.ok(content.chapters[1].objectives.length >= 8);
});

test('akhir Bab 1 menawarkan Bab 2, dan memulainya membawa Nara ke lobi pukul 03.14', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  finishBab1(ctx);
  assert.deepEqual(game.pendingChapter(), { n: 2, label: 'Bab 2: Tiga Belas Menit', title: 'Tiga Belas Menit' });
  assert.equal(game.objective(), null);
  // Memilih menjelajah dulu tidak memutus jalan masuk ke Bab 2.
  assert.equal(game.beginNextChapter().ok, true);
  assert.equal(game.state.chapter, 2);
  assert.equal(game.state.roomId, 'lobi');
  assert.equal(game.state.time, '03.14');
  assert.deepEqual(ofType('chapter:enter').map((c) => c.label), ['Bab 1: Check-in', 'Bab 2: Tiga Belas Menit']);
  assert.equal(game.objective().id, 'o_laci');
  assert.equal(game.pendingChapter(), null, 'Bab 2 belum tuntas');
  assert.equal(game.beginNextChapter().ok, false);
  assert.ok(game.log.some((l) => l.text.includes('Kamu turun lagi ke lobi')));
  const ids = game.roomView().hotspots.map((h) => h.id);
  assert.ok(ids.includes('h_laci_meja') && ids.includes('h_pintu_arsip'));
  assert.equal(game.roomView().artState.arsipDoor, true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('Bab 2 tidak bisa dimulai sebelum Bab 1 tuntas atau saat adegan berjalan', () => {
  const ctx = makeGame();
  const { game } = ctx;
  assert.equal(game.beginNextChapter().ok, false, 'belum mulai');
  game.newGame();
  assert.equal(game.pendingChapter(), null);
  assert.equal(game.beginNextChapter().reason, 'belum_tuntas');
});

test('arsip: pintu terkunci sampai kunci dari laci diambil, lalu buku tamu memuat delapan nama', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();

  game.interact('h_pintu_arsip');
  assert.equal(game.state.roomId, 'lobi');
  assert.match(game.log.at(-1).text, /Terkunci/);
  game.interact('h_laci_meja');
  assert.equal(game.flag('punya_kunci_arsip'), true);
  assert.equal(game.flag('lihat_papan_nama_dimas'), true);
  assert.equal(game.objective().id, 'o_arsip');
  game.interact('h_pintu_arsip');
  assert.equal(game.state.roomId, 'ruang_arsip');
  assert.equal(game.flag('masuk_arsip'), true);
  assert.equal(game.objective().id, 'o_buku');

  // Pemutar menolak sebelum buku tamu dibaca.
  game.interact('h_pemutar');
  assert.equal(game.sequence, null);
  assert.equal(game.flag('rekaman_diputar'), undefined);

  const audioBefore = ofType('audio:event').length;
  game.interact('h_buku_tamu');
  assert.equal(game.dialogueView().id, 'baca_buku_tamu');
  const text = bacaDialog(game);
  assert.equal(game.flag('buku_tamu_dibaca'), true);
  assert.deepEqual(ofType('audio:event').slice(audioBefore).map((e) => e.id), ['nara_baca_buku_tamu']);
  for (const nama of ['Hendra Pratama', 'Sulastri', 'Surya Atmadja', 'Wiryo Kusnadi', 'Lestari Anggraini', 'Bambang Harun', 'Gunawan Setiadi', 'Bima Prameswari']) {
    assert.ok(text.includes(nama), nama);
  }
  assert.match(text, /D\. KUSNADI/);
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'tidak_stabil');
  const ids = game.state.casebook.entries.map((e) => e.id);
  assert.ok(ids.includes('note:note_delapan_nama') && ids.includes('note:note_kusnadi') && ids.includes('ev:ev_buku_tamu'));
  assert.equal(game.objective().id, 'o_lukisan');
  assert.equal(ctx.bus.errors.length, 0);
});

test('catatan Kusnadi tidak muncul bila pemain tidak melihat papan nama di laci', () => {
  const ctx = makeGame();
  const { game } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  game.setFlag('punya_kunci_arsip');
  game.interact('h_pintu_arsip');
  game.interact('h_buku_tamu');
  const text = bacaDialog(game);
  assert.equal(game.state.casebook.entries.some((e) => e.id === 'note:note_kusnadi'), false);
  assert.doesNotMatch(text, /D\. KUSNADI/);
});

test('rekaman: urutan suara berwaktu, keheningan 2,5 detik, lalu keputusan hentikan', () => {
  const ctx = makeGame();
  const { game, sched, ofType } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  const before = ofType('audio:event').length;
  game.interact('h_pemutar');
  assert.equal(game.busy, true);
  sched.advance(1);
  assert.equal(game.state.time, '03.31');
  assert.deepEqual(game.interact('h_rak'), { ok: false, reason: 'sibuk' });
  sched.advance(31000);
  assert.deepEqual(
    ofType('audio:event').slice(before).map((e) => e.id),
    ['nara_putar_rekaman', 'rekaman_percakapan', 'hening_rekaman_berubah', 'rekaman_suara_berubah'],
  );
  assert.equal(game.state.evidence.status.ev_rekaman_pertama, 'tidak_stabil');
  assert.equal(game.state.evidence.status.ev_suara_berubah, 'terkontaminasi');
  assert.equal(game.flag('rekaman_diputar'), true);
  assert.equal(game.flag('keputusan_rekaman'), undefined, 'keputusan belum diambil');
  assert.equal(game.dialogueView().id, 'keputusan_rekaman');
  assert.equal(game.state.time, '03.31');

  const audioBefore = ofType('audio:event').length;
  playDialogue(game, ['Tekan STOP sekarang.']);
  assert.equal(game.flag('keputusan_rekaman'), 'hentikan');
  assert.equal(game.busy, true);
  sched.advance(8000);
  assert.equal(game.busy, false);
  assert.deepEqual(ofType('audio:event').slice(audioBefore).map((e) => e.id), ['pita_dihentikan', 'pita_berputar_mundur']);
  assert.equal(game.state.time, '03.34');
  assert.equal(game.flag('pita_macet'), true);
  assert.equal(game.flag('pita_terpotong'), undefined);
  assert.equal(game.flag('rekaman_selesai'), true);
  assert.equal(game.flag('lorong_memanjang'), true);
  assert.equal(game.state.evidence.found.includes('ev_ujung_pita'), false);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_rekaman_dihentikan'));
  assert.equal(game.state.casebook.entries.some((e) => e.id === 'note:note_rekaman_dilanjutkan'), false);
  assert.match(game.roomView().description.join(' '), /Lampu mejanya terasa lebih redup/);
  assert.equal(ctx.bus.errors.length, 0);
});

test('rekaman: biarkan sampai habis membuang tiga belas menit dan meninggalkan ujung pita', () => {
  const ctx = makeGame();
  const { game, sched, ofType } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  putarRekaman(ctx, 'Biarkan pitanya');
  assert.equal(game.flag('keputusan_rekaman'), 'biarkan');
  const audioBefore = ofType('audio:event').length;
  sched.advance(15000);
  assert.equal(game.busy, false);
  assert.deepEqual(ofType('audio:event').slice(audioBefore).map((e) => e.id), ['rekaman_lanjutan', 'pita_dipotong', 'pita_berputar_mundur']);
  assert.equal(game.state.time, '03.44', 'tiga belas menit dari 03.31');
  assert.equal(game.flag('nara_goyah'), true);
  assert.equal(game.flag('pita_terpotong'), true);
  assert.equal(game.flag('pita_macet'), undefined);
  assert.equal(game.flag('lorong_memanjang'), true);
  assert.ok(game.state.evidence.found.includes('ev_ujung_pita'));
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_rekaman_dilanjutkan'));
  assert.match(game.log.map((l) => l.text).join('\n'), /Tiga belas menit hilang/);
});

test('waktu suara: percakapan selesai sebelum hening, hening 2,5 detik langsung disusul suara yang berubah', () => {
  const steps = content.sequences.putar_rekaman.steps;
  const at = (id) => steps.find((s) => s.do.some((e) => e.audio === id)).at;
  const ev = (id) => AUDIO_EVENTS[id].steps;
  const end = (id, start) => start + Math.max(...ev(id).filter((s) => s.phrases).map((s) => (s.at ?? 0) + speechPlan(s.cue, s.phrases).total * 1000));

  assert.ok(end('nara_putar_rekaman', at('nara_putar_rekaman')) < at('rekaman_percakapan'), 'bisikan Maya selesai sebelum percakapan');
  assert.ok(end('rekaman_percakapan', at('rekaman_percakapan')) < at('hening_rekaman_berubah'), 'percakapan selesai sebelum hening');
  const hush = ev('hening_rekaman_berubah')[0].silence;
  assert.ok(hush >= 2000 && hush <= 3000, 'hening 2 sampai 3 detik');
  assert.equal(at('hening_rekaman_berubah') + hush, at('rekaman_suara_berubah'), 'hening berakhir tepat saat suara berganti');
  const last = steps.at(-1).at;
  assert.ok(end('rekaman_suara_berubah', at('rekaman_suara_berubah')) < last, 'suara berganti selesai sebelum keputusan');

  const bima = content.sequences.rekaman_biarkan.steps;
  const lanj = bima.find((s) => s.do.some((e) => e.audio === 'rekaman_lanjutan')).at;
  const potong = bima.find((s) => s.do.some((e) => e.audio === 'pita_dipotong')).at;
  assert.ok(end('rekaman_lanjutan', lanj) < potong, 'bisikan selesai sebelum pita terpotong');
});

test('suara berganti: Maya, lalu suara yang tidak dijelaskan; tidak ada jawaban soal pemilik suara', () => {
  const steps = AUDIO_EVENTS.rekaman_suara_berubah.steps;
  assert.equal(steps[1].cue, 'suara_nara_rekaman');
  assert.equal(steps[1].speaker, 'Suara seperti suara Nara', 'ditulis "seperti", bukan "adalah"');
  const ev = content.evidence.find((e) => e.id === 'ev_suara_berubah');
  assert.ok(ev.taint.reason);
  // Bab 3 memasang pembersihnya: hanya salinan master yang dibuat sendiri (keputusan_salinan 'salin').
  assert.deepEqual(ev.taint.clearedBy, ['ev_kaset_master']);
  assert.equal(ev.nature, undefined);
});

test('jebakan transkrip: palsu setelah dibandingkan dengan rekaman, bukan karena dimiliki saja', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  game.interact('h_rak');
  assert.ok(game.state.evidence.found.includes('ev_transkrip_rekaman'));
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'tidak_stabil', 'tampak biasa saat ditemukan');
  putarRekaman(ctx, 'Tekan STOP');
  ctx.sched.advance(8000);
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'tidak_stabil', 'memiliki dua bukti saja belum membongkar');
  assert.equal(game.state.evidence.status.ev_rekaman_pertama, 'tidak_stabil', 'rekaman tunggal tetap tidak stabil');

  const r = game.compareEvidence('ev_transkrip_rekaman', 'ev_rekaman_pertama');
  assert.equal(r.type, 'contradicts');
  assert.equal(game.state.evidence.status.ev_transkrip_rekaman, 'palsu');
  assert.equal(game.state.evidence.status.ev_rekaman_pertama, 'tidak_stabil', 'rekaman asli tidak ikut jatuh');
  assert.match(game.evidenceView('ev_transkrip_rekaman').reason, /tidak pernah tercatat/);
  assert.ok(ofType('evidence:status').some((s) => s.id === 'ev_transkrip_rekaman' && s.to === 'palsu'));
});

test('buku tamu jadi Terverifikasi lewat dua sumber terpisah, dan register dibandingkan lewat pertentangan', () => {
  const ctx = makeGame();
  const { game } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  game.interact('h_pintu_keluar'); // Dimas kembali
  game.interact('h_tangga');
  assert.equal(game.state.roomId, 'lorong_3');
  game.interact('h_lukisan');
  assert.ok(game.state.evidence.found.includes('ev_kertas_lukisan'));
  assert.equal(game.state.evidence.status.ev_kertas_lukisan, 'tidak_stabil');

  const first = game.compareEvidence('ev_buku_tamu', 'ev_berkas_polisi');
  assert.equal(first.type, 'supports');
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'tidak_stabil', 'satu pendukung belum cukup');
  const second = game.compareEvidence('ev_buku_tamu', 'ev_kertas_lukisan');
  assert.equal(second.type, 'supports');
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi');
  assert.deepEqual(second.changes.find((c) => c.id === 'ev_buku_tamu'), { id: 'ev_buku_tamu', from: 'tidak_stabil', to: 'terverifikasi' });
  assert.equal(game.compareEvidence('ev_buku_tamu', 'ev_catatan_checkout').type, 'contradicts');
});

test('lukisan, utilitas, dan lorong yang memanjang bergantung pada urutan yang dilakukan pemain', () => {
  const ctx = makeGame();
  const { game } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  game.interact('h_pintu_keluar');
  game.interact('h_tangga');
  assert.equal(game.state.roomId, 'lorong_3');
  assert.equal(game.roomView().artState.longer, undefined, 'lorong normal sebelum rekaman');
  assert.equal(game.flag('lorong_diperiksa_ulang'), undefined);
  game.interact('h_utilitas');
  assert.equal(game.flag('utilitas_300_dilihat'), undefined, 'belum tahu soal "300"');
  game.interact('h_lukisan');
  game.interact('h_utilitas');
  assert.equal(game.flag('utilitas_300_dilihat'), true);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_utilitas_300'));
  game.interact('h_lukisan');
  assert.match(game.log.at(-1).text, /kembali lurus/);

  game.interact('h_turun');
  game.interact('h_pintu_arsip');
  putarRekaman(ctx, 'Biarkan pitanya');
  ctx.sched.advance(15000);
  game.interact('h_pintu_keluar');
  game.interact('h_tangga');
  assert.equal(game.state.roomId, 'lorong_3');
  assert.equal(game.roomView().artState.longer, true);
  assert.equal(game.flag('lorong_diperiksa_ulang'), true);
  assert.match(game.roomView().description.join(' '), /lebih panjang/);
  assert.match(game.log.at(-1).text, /hitunganmu/, 'cabang keputusan "biarkan"');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_lorong_memanjang'));
});

test('Dimas kembali ke mejanya dan menghindar; jawabannya bergantung pada keputusan di Bab 1', () => {
  for (const [pilihan, kunciDimas, ciri] of [
    ['Telepon dia', 'sabar', /mengangguk terlalu cepat/],
    ['Tidak perlu. Kuncinya sekarang', 'ancam', /tangannya gemetar|Tangannya gemetar/],
  ]) {
    const ctx = makeGame();
    const { game } = ctx;
    game.newGame();
    game.interact('h_resepsionis');
    playDialogue(game, ['Kamar 307.', 'Saya tidak menanyakan kamar lain', pilihan]);
    assert.equal(game.flag('keputusan_dimas'), kunciDimas);
    // Jalan pintas ke akhir Bab 1 hanya lewat bendera: yang diuji di sini hanya cabang Bab 2.
    game.setFlag('malam1_selesai');
    game.setFlag('tuntas_bab1');
    game.beginNextChapter();
    assert.equal(game.state.chapter, 2);
    assert.equal(game.roomView().artState.receptionist, false);
    game.interact('h_laci_meja');
    game.interact('h_pintu_arsip');
    game.interact('h_buku_tamu');
    bacaDialog(game);
    assert.equal(game.flag('dimas_kembali'), undefined, 'masih di arsip');
    game.interact('h_pintu_keluar');
    assert.equal(game.flag('dimas_kembali'), true);
    assert.equal(game.flag('dimas_menghindar'), true);
    assert.equal(game.roomView().artState.receptionist, true);
    assert.equal(game.roomView().hotspots.some((h) => h.id === 'h_laci_meja'), false, 'laci Dimas tidak bisa dibuka saat ia duduk di sana');
    assert.match(game.log.map((l) => l.text).join('\n'), ciri);

    game.interact('h_resepsionis');
    assert.equal(game.dialogueView().id, 'dimas_menghindar');
    const kata = [];
    while (game.dialogueView().kind === 'line') {
      kata.push(game.dialogueView().text);
      game.advanceDialogue();
    }
    assert.match(kata.join(' '), kunciDimas === 'ancam' ? /Kuncinya sudah Ibu bawa/ : /jangan dijawab/);
    playDialogue(game, ['Buku tamu di arsip', 'Wiryo Kusnadi', 'Cukup.']);
    assert.equal(game.flag('dimas_pergi'), true);
    assert.equal(game.flag('dimas_kusnadi_ditanya'), true);
    assert.equal(game.roomView().artState.receptionist, false, 'Dimas pergi, kursi kosong lagi');
    assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_resepsionis').label, 'Kursi resepsionis (kosong)');
    assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_dimas_menghindar'));
    assert.equal(game.dialogue, null);
  }
});

test('opsi Kusnadi hanya muncul bila papan nama terlihat dan buku tamu dibaca', () => {
  const ctx = makeGame();
  const { game } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  game.setFlag('punya_kunci_arsip'); // tanpa lewat laci
  game.interact('h_pintu_arsip');
  game.interact('h_buku_tamu');
  bacaDialog(game);
  game.interact('h_pintu_keluar');
  game.interact('h_resepsionis');
  while (game.dialogueView().kind === 'line') game.advanceDialogue();
  const opts = game.dialogueView().options.map((o) => o.text);
  assert.equal(opts.some((t) => t.includes('Wiryo Kusnadi')), false);
  assert.equal(opts.some((t) => t.includes('Buku tamu di arsip')), true);
});

test('Bab 2 tuntas hanya setelah keputusan, bukti dibandingkan, dan linimasa lengkap dan berurutan', () => {
  const ctx = makeGame();
  const { game, sched, ofType } = ctx;
  finishBab1(ctx);
  game.beginNextChapter();
  bacaBukuTamu(ctx);
  game.interact('h_rak');
  putarRekaman(ctx, 'Biarkan pitanya');
  sched.advance(15000);
  game.interact('h_pintu_keluar'); // Dimas kembali
  game.interact('h_tangga');
  game.interact('h_lukisan');

  // Linimasa belum tersedia penuh: ada tujuh peristiwa terbuka.
  const events = game.timelineEvents();
  assert.deepEqual(events.map((e) => e.id).sort(), [
    't_bima_keluar_register', 't_bima_masuk', 't_hilang_ketujuh', 't_hilang_pertama', 't_hilang_wiryo', 't_jam_berhenti', 't_maya_rekam',
  ]);
  assert.equal(game.flag('tuntas_bab2'), undefined);

  game.compareEvidence('ev_transkrip_rekaman', 'ev_rekaman_pertama');
  game.compareEvidence('ev_buku_tamu', 'ev_berkas_polisi');
  assert.equal(game.flag('tuntas_bab2'), undefined, 'linimasa belum disusun');
  game.compareEvidence('ev_buku_tamu', 'ev_kertas_lukisan');
  assert.equal(game.state.evidence.status.ev_buku_tamu, 'terverifikasi');
  assert.equal(game.objective().id, 'o_linimasa');

  // Linimasa lewat API yang dipakai UI: taruh, geser, lepas.
  const salah = ['t_jam_berhenti', 't_maya_rekam', 't_hilang_pertama', 't_hilang_wiryo', 't_hilang_ketujuh', 't_bima_masuk', 't_bima_keluar_register'];
  for (const id of salah) assert.equal(game.placeOnTimeline(id).ok, true);
  assert.equal(game.placeOnTimeline('t_maya_rekam').ok, false, 'peristiwa ganda ditolak');
  let v = game.timelineView();
  assert.equal(v.ordered, false);
  assert.equal(v.complete, true);
  assert.ok(v.conflicts.length > 0);
  assert.equal(game.flag('tuntas_bab2'), undefined, 'lengkap tetapi salah urutan');

  for (let i = 0; i < 6; i++) game.moveOnTimeline('t_jam_berhenti', 1);
  v = game.timelineView();
  assert.deepEqual(v.placed.map((e) => e.id), ['t_maya_rekam', 't_hilang_pertama', 't_hilang_wiryo', 't_hilang_ketujuh', 't_bima_masuk', 't_bima_keluar_register', 't_jam_berhenti']);
  assert.equal(v.ordered, true);
  assert.equal(game.moveOnTimeline('t_jam_berhenti', 1).ok, true, 'geser di ujung tidak merusak');
  assert.equal(game.timelineView().placed.length, 7);
  assert.equal(game.flag('tuntas_bab2'), true);

  const done = ofType('chapter:complete').filter((c) => c.chapter === 2);
  assert.equal(done.length, 1);
  assert.deepEqual(done[0].next, { n: 3, label: 'Bab 3: Dinding yang Berbicara', playable: true });
  assert.match(done[0].endText, /Delapan nama/);
  assert.equal(game.pendingChapter().n, 3, 'Bab 3 siap dimulai');
  assert.equal(game.objective(), null);
  // Sumber yang meragukan tampil di model linimasa.
  const register = v.placed.find((e) => e.id === 't_bima_keluar_register');
  assert.equal(register.unreliable, true);
  assert.equal(register.sourceStatus, 'palsu');
  assert.equal(ctx.bus.errors.length, 0);
});

test('mengubah susunan linimasa setelah Bab 2 tuntas tetap aman: bab tidak selesai dua kali', () => {
  const ctx = makeGame();
  const { game, ofType } = ctx;
  game.newGame();
  for (const id of ['ev_buku_tamu', 'ev_rekaman_pertama', 'ev_kertas_lukisan', 'ev_catatan_checkout', 'ev_jam_bima']) game.addEvidence(id);
  game.state.chapter = 2;
  for (const id of ['t_maya_rekam', 't_hilang_pertama', 't_bima_masuk']) game.placeOnTimeline(id);
  game.removeFromTimeline('t_bima_masuk');
  assert.deepEqual(game.timelineView().placed.map((e) => e.id), ['t_maya_rekam', 't_hilang_pertama']);
  assert.equal(ofType('chapter:complete').length, 0);
});
