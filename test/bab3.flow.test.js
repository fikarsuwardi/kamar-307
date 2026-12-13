import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../story/index.js';
import { AUDIO_EVENTS } from '../audio/events.js';
import { speechPlan } from '../audio/synth.js';
import { PELAT } from '../data/pelat.js';
import { SEMUA_TEMUAN_RUANG_REKAM } from '../story/bab3/rooms.js';
import { makeGame, loadFixture, mainkanBab3, bukaDinding, periksaRuangRekam, URUTAN_PAKU, playDialogue } from './_helpers.js';

// Bab 3 dimulai dari simpanan sungguhan akhir Bab 2 (direkam dari HEAD bbb6cc8), jadi jalur
// "muat simpanan, lanjut ke Bab 3" ikut teruji di setiap tes.
const AKHIR_BAB2 = { hentikan: 'save-v1-bab2-selesai-hentikan.json', biarkan: 'save-v1-bab2-selesai-biarkan.json' };

function mulaiBab3(pilihan = 'hentikan') {
  const ctx = loadFixture(AKHIR_BAB2[pilihan]);
  assert.equal(ctx.res.ok, true);
  assert.equal(ctx.game.beginNextChapter().ok, true);
  return ctx;
}

// Game baru yang memuat simpanan dari penyimpanan yang sama (seperti membuka ulang halaman).
function muatDari(storage) {
  const b = makeGame({ storage });
  assert.equal(b.game.loadGame().ok, true);
  return b.game;
}

const lastLog = (game, n = 8) => game.log.slice(-n).map((l) => l.text).join('\n');
const audioIds = (ctx) => ctx.ofType('audio:event').map((e) => e.id);
const status = (game, id) => game.state.evidence.status[id];

test('Bab 3 bisa dimainkan dan dimulai dari akhir Bab 2: kamar 307, pukul 04.02, ketukan tiga belas', () => {
  const ctx = loadFixture(AKHIR_BAB2.hentikan);
  const { game } = ctx;
  assert.equal(game.pendingChapter().n, 3, 'simpanan akhir Bab 2 menawarkan Bab 3');
  assert.equal(game.objective(), null);
  assert.equal(game.beginNextChapter().ok, true);
  assert.equal(game.state.chapter, 3);
  assert.equal(game.state.time, '04.02');
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.objective().id, 'o_dinding');
  assert.ok(audioIds(ctx).includes('ketukan_tiga_belas'), 'suara yang tidak pernah dijelaskan');
  assert.equal(AUDIO_EVENTS.ketukan_tiga_belas.steps[0].count, 13);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_ketukan_tiga_belas'));
  assert.match(lastLog(game, 6), /jangan jawab ketukannya/);
  assert.equal(game.roomView().artState.plateFound, undefined);
  assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_dinding').label, 'Dinding di belakang ranjang');
  assert.equal(ctx.bus.errors.length, 0);
});

test('pelat: urutan benar sama dengan urutan tahun di buku tamu dan dengan suara di Bab 1', () => {
  const urut = [...PELAT].sort((a, b) => a.urut - b.urut);
  assert.deepEqual(urut.map((p) => p.urut), [1, 2, 3, 4, 5, 6, 7]);
  const buku = content.evidence.find((e) => e.id === 'ev_buku_tamu').detail;
  let last = 0;
  for (const p of urut) {
    const at = buku.indexOf(p.lengkap);
    assert.ok(at > last, `${p.lengkap} muncul menurut urutan di buku tamu`);
    last = at;
  }
  const dibaca = AUDIO_EVENTS.daftar_nama_dibaca.steps[0].phrases.slice(0, 6).map((s) => s.replace('.', ''));
  assert.deepEqual(dibaca, urut.slice(0, 6).map((p) => p.lengkap), 'enam nama pertama persis seperti yang dibacakan suara di Bab 1');
  assert.ok(!AUDIO_EVENTS.daftar_nama_dibaca.steps[0].phrases.some((s) => s.includes('Gunawan')), 'yang ketujuh hanya bisa disimpulkan dari buku tamu');
});

test('pelat: tata letak paku diacak terhadap urutan, tidak ada hotspot yang tumpang tindih, semua cukup besar', () => {
  const kiriKeKanan = [...PELAT].sort((a, b) => a.y - b.y || a.x - b.x).map((p) => p.urut);
  assert.notDeepEqual(kiriKeKanan, [1, 2, 3, 4, 5, 6, 7], 'menekan dari kiri ke kanan bukan jawabannya');
  const room = content.rooms.pelat_dinding;
  const boxes = room.hotspots.map((h) => ({ id: h.id, l: h.x - h.w / 2, r: h.x + h.w / 2, t: h.y - h.h / 2, b: h.y + h.h / 2 }));
  for (const b of boxes) assert.ok(b.l >= 0 && b.r <= 100 && b.t >= 0 && b.b <= 100, `${b.id} di dalam panggung`);
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const c = boxes[j];
      const overlap = a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b;
      assert.equal(overlap, false, `${a.id} dan ${c.id} tidak tumpang tindih`);
    }
  }
  for (const p of PELAT) {
    const h = room.hotspots.find((x) => x.id === `h_paku_${p.id}`);
    assert.equal(h.x, p.x);
    assert.equal(h.y, p.y);
    assert.ok(h.w >= 12 && h.h >= 20, 'cukup besar untuk disentuh (44 px di layar 360 px)');
  }
});

test('pelat: pelat ditemukan sekali, lalu teka-teki salah, petunjuk bertingkat, dan urutan benar membuka dinding', () => {
  const ctx = mulaiBab3();
  const { game, sched } = ctx;
  assert.equal(game.interact('h_dinding').ok, true);
  assert.equal(game.state.roomId, 'pelat_dinding');
  assert.equal(game.flag('pelat_ditemukan'), true);
  assert.ok(game.state.evidence.found.includes('ev_pelat_nama'));
  assert.equal(game.objective().id, 'o_pelat');
  game.interact('h_mundur');
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.roomView().artState.plateFound, true);
  assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_dinding').label, 'Pelat kuningan di dinding');
  game.interact('h_dinding');
  assert.equal(game.state.roomId, 'pelat_dinding', 'kedua kali langsung ke pelat, tidak mengulang penemuan');
  assert.equal(game.state.evidence.found.filter((i) => i === 'ev_pelat_nama').length, 1);

  // Salah dari paku pertama (yang ketujuh lebih dulu): tidak ada kemajuan, hitungan salah naik.
  game.interact('h_paku_gunawan');
  assert.equal(game.flag('pelat_langkah') || 0, 0);
  assert.equal(game.flag('pelat_salah'), 1);
  assert.ok(audioIds(ctx).includes('pelat_melenting'));

  // Benar tiga, lalu salah: semua kembali ke awal.
  for (const id of URUTAN_PAKU.slice(0, 3)) game.interact(id);
  assert.equal(game.flag('pelat_langkah'), 3);
  assert.equal(game.roomView().artState.pressed, 3);
  assert.ok(audioIds(ctx).includes('pelat_ditekan'));
  game.interact('h_paku_bambang');
  assert.equal(game.flag('pelat_langkah'), 0);
  assert.equal(game.roomView().artState.pressed, undefined);
  assert.equal(game.flag('pelat_salah'), 2);
  assert.match(lastLog(game, 3), /Raba saja/, 'setelah dua kesalahan, pemain diarahkan ke petunjuk');

  // Menekan paku pertama lagi di tengah urutan berarti mulai dari awal, bukan kesalahan.
  for (const id of URUTAN_PAKU.slice(0, 2)) game.interact(id);
  game.interact(URUTAN_PAKU[0]);
  assert.equal(game.flag('pelat_langkah'), 1);
  assert.equal(game.flag('pelat_salah'), 2, 'mulai ulang bukan kesalahan');
  game.interact('h_paku_sulastri');
  game.interact('h_paku_hendra');
  assert.equal(game.flag('pelat_langkah'), 1);

  // Petunjuk: tiga tingkat, makin jelas, tidak mengubah apa pun pada teka-teki.
  const petunjuk = [];
  for (let i = 0; i < 4; i++) {
    game.interact('h_raba');
    petunjuk.push(lastLog(game, 1));
  }
  assert.match(petunjuk[0], /Urutan itu pasti ada alasannya/);
  assert.match(petunjuk[1], /panel Bukti \(tombol B\)/);
  assert.match(petunjuk[2], /Hendra, Sulastri, Surya, Wiryo, Lestari, Bambang/);
  assert.match(petunjuk[2], /Gunawan/);
  assert.match(petunjuk[3], /Gunawan di akhir/, 'sesudah tingkat terakhir, petunjuk tetap bisa diulang');
  assert.equal(game.flag('pelat_petunjuk'), 3);
  assert.equal(game.flag('pelat_langkah'), 1, 'petunjuk tidak menyentuh kemajuan');

  // Urutan benar dari awal: paku ketujuh memulai urutan, pemain tidak bisa berinteraksi selama berjalan.
  game.interact('h_paku_gunawan');
  assert.equal(game.flag('pelat_langkah'), 0, 'paku ketujuh sekarang salah karena kemajuan baru 1');
  for (const id of URUTAN_PAKU) game.interact(id);
  assert.equal(game.flag('pelat_langkah'), 7);
  assert.equal(game.busy, true);
  assert.equal(game.interact('h_mundur').ok, false, 'terkunci selama dinding bergeser');
  assert.equal(game.flag('dinding_terbuka'), undefined);
  sched.advance(2800);
  assert.ok(audioIds(ctx).includes('hening_sebelum_panel'));
  assert.ok(audioIds(ctx).includes('dinding_bergeser'));
  assert.equal(game.flag('dinding_terbuka'), undefined);
  sched.advance(4100);
  assert.equal(game.busy, false);
  assert.equal(game.flag('dinding_terbuka'), true);
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.state.time, '04.12');
  assert.equal(game.roomView().artState.wallOpen, true);
  assert.equal(game.roomView().hotspots.find((h) => h.id === 'h_dinding').label, 'Lubang di dinding: ruang rekam');
  assert.equal(game.objective().id, 'o_masuk');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_hotel_berubah'));
  // Perubahan nyata pada hotel: lampu lorong berkedip tidak teratur.
  game.interact('h_pintu_keluar');
  assert.equal(game.roomView().artState.flickerHard, true);
  assert.equal(game.roomView().artState.flicker, true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('pelat: jalan lain ke akhir urutan: dilewati saat berjalan, hasil akhirnya sama dan suara dihentikan', () => {
  const ctx = mulaiBab3();
  const { game } = ctx;
  game.interact('h_dinding');
  for (const id of URUTAN_PAKU) game.interact(id);
  assert.equal(game.busy, true);
  assert.equal(game.skipSequence(), true);
  assert.equal(game.busy, false);
  assert.equal(game.flag('dinding_terbuka'), true);
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.state.time, '04.12');
  assert.equal(audioIds(ctx).includes('dinding_bergeser'), false, 'suara tidak dimainkan saat dilewati');
});

test('waktu suara: hening 2,8 detik berakhir tepat saat dinding bergeser, geseran selesai sebelum langkah akhir', () => {
  const steps = content.sequences.panel_terbuka.steps;
  const at = (id) => steps.find((s) => s.do.some((e) => e.audio === id)).at;
  const hush = AUDIO_EVENTS.hening_sebelum_panel.steps[0].silence;
  assert.ok(hush >= 2000 && hush <= 3000, 'hening 2 sampai 3 detik');
  assert.equal(at('hening_sebelum_panel') + hush, at('dinding_bergeser'), 'hening berakhir tepat saat dinding bergeser');
  assert.ok(at('dinding_bergeser') + 3700 < steps.at(-1).at, 'geseran (sekitar 3,7 detik) selesai sebelum dinding terbuka');
});

test('ruang rekam: Twist 1 terungkap saat masuk, kaset ditemukan dengan mesin ketik, Bu Ratna hanya datang setelah semua diperiksa', () => {
  const ctx = mulaiBab3();
  const { game } = ctx;
  bukaDinding(ctx);
  game.interact('h_dinding');
  assert.equal(game.state.roomId, 'ruang_rekam');
  assert.equal(game.flag('masuk_ruang_rekam'), true);
  assert.ok(game.state.evidence.found.includes('ev_ruang_rekam'), 'Twist 1: ruang rekam adalah bukti pertama yang didapat di dalam');
  assert.match(lastLog(game, 5), /Ini bukan kamar yang dikutuk/);
  assert.equal(game.objective().id, 'o_periksa');

  // Mesin ketik dari dalam dinding terdengar saat kaset ditemukan, bukan sebelumnya.
  assert.equal(audioIds(ctx).includes('nara_temukan_kaset'), false);
  game.interact('h_rak_kaset');
  assert.ok(audioIds(ctx).includes('nara_temukan_kaset'));
  assert.ok(game.state.evidence.found.includes('ev_kaset_terhapus'));
  assert.match(lastLog(game, 9), /JANGAN BIARKAN NARA TAHU/);
  assert.match(lastLog(game, 9), /Tidak ada mesin ketik di ruangan ini/);
  assert.equal(content.evidence.find((e) => e.id === 'ev_kaset_terhapus').summary.includes('Jangan biarkan Nara tahu.'), true);
  game.interact('h_rak_kaset');
  assert.equal(audioIds(ctx).filter((i) => i === 'nara_temukan_kaset').length, 1, 'mesin ketik hanya sekali');

  // Keluar sebelum semua diperiksa: tidak ada Bu Ratna.
  game.interact('h_keluar_rekam');
  assert.equal(game.dialogue, null);
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.flag('ratna_datang'), undefined);
  game.interact('h_dinding');

  for (const id of ['h_mikrofon', 'h_foto', 'h_meja_kerja', 'h_buku_catatan', 'h_laci_berkas']) {
    assert.equal(game.dialogue, null);
    game.interact(id);
  }
  for (const ev of SEMUA_TEMUAN_RUANG_REKAM) assert.ok(game.state.evidence.found.includes(ev), ev);
  assert.equal(game.objective().id, 'o_keluar');
  game.interact('h_keluar_rekam');
  assert.equal(game.flag('ratna_datang'), true);
  assert.equal(game.dialogueView().id, 'ratna_ruang_rekam');
  assert.ok(audioIds(ctx).includes('ratna_mengetuk'));
  assert.equal(game.state.roomId, 'kamar_307');
  assert.equal(game.state.time, '04.35');
  assert.equal(ctx.bus.errors.length, 0);
});

test('ruang rekam: tidak ada yang menjawab siapa pembangun, siapa penulis label, atau siapa penyunting pita', () => {
  const garis = Object.values(content.dialogues.ratna_ruang_rekam.nodes).flatMap((n) => n.lines || []);
  const ratna = garis.filter((l) => l.who === 'ratna').map((l) => l.text).join('\n');
  assert.match(ratna, /Saya tidak menulis itu/);
  assert.doesNotMatch(ratna, /Maya|Arya|Hadi|Dimas|Bima:/, 'Bu Ratna tidak menyebut nama siapa pun sebagai pelaku');
  assert.doesNotMatch(ratna, /saya yang (membangun|menulis|menghapus|menyunting)/i);
  // Bukti Bab 3 tidak menyebut pelaku penyuntingan atau penghapusan (keputusan 8 dan 12 tetap terbuka).
  for (const id of ['ev_kaset_terhapus', 'ev_surat_izin_ruang', 'ev_kaset_master']) {
    const e = content.evidence.find((x) => x.id === id);
    assert.ok(!/(ditulis|dihapus|disunting|ditaruh) oleh (Arya|Ratna|Hadi|Dimas|Maya|Bima|Pak|Bu)/.test(e.detail + e.summary + (e.fakeReason || '')), `${id} tidak menyebut pelakunya`);
  }
  // Rahasia yang tidak boleh dibuka di Bab 3: Maya menyamar, Ratna mencoba menyelamatkan Maya.
  const semuaTeks = JSON.stringify([content.rooms.ruang_rekam, content.rooms.pelat_dinding, content.dialogues.ratna_ruang_rekam, content.sequences, content.notes]);
  assert.doesNotMatch(semuaTeks, /Ratna asli|menyamar|mencoba menyelamatkan Maya|Maya masih hidup/);
});

test('dialog Bu Ratna: pertanyaan hanya sekali, pertanyaan bersyarat mengikuti bukti dan flag', () => {
  const ctx = mulaiBab3('biarkan');
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  const { game } = ctx;
  while (game.dialogueView().kind === 'line') game.advanceDialogue();
  let v = game.dialogueView();
  const teks = v.options.map((o) => o.text);
  assert.ok(teks.some((t) => t.includes('Siapa yang membangun')));
  assert.ok(teks.some((t) => t.includes('namaku')), 'tersedia karena kaset terhapus dimiliki');
  assert.ok(teks.some((t) => t.includes('Bima pernah')), 'tersedia karena potongan pita dimiliki');
  game.chooseOption(v.options.find((o) => o.text.includes('Siapa yang membangun')).index);
  while (game.dialogueView().kind === 'line') game.advanceDialogue();
  v = game.dialogueView();
  assert.equal(v.options.some((o) => o.text.includes('Siapa yang membangun')), false, 'sudah ditanyakan');

  // Nara yang goyah (jalur "biarkan") mendapat satu kalimat tambahan sebelum keputusan.
  game.chooseOption(v.options.find((o) => o.text.includes('Apa yang Anda inginkan')).index);
  const baris = [];
  while (game.dialogueView().kind === 'line') {
    baris.push(game.dialogueView().text);
    game.advanceDialogue();
  }
  assert.ok(baris.some((t) => t.includes('Tiga belas menit hilang')));
  assert.equal(game.dialogueView().options.length, 2);
});

test('keputusan "salin": master M.W. 1 disalin, ev_suara_berubah bersih, tapi tidak dijawab siapa penyuntingnya', () => {
  const ctx = mulaiBab3('hentikan');
  const { game, sched } = ctx;
  assert.equal(status(game, 'ev_suara_berubah'), 'terkontaminasi');
  mainkanBab3(ctx, { salin: true });
  assert.equal(game.flag('keputusan_salinan'), 'salin');
  assert.equal(game.flag('punya_salinan'), true);
  assert.equal(game.flag('ratna_pergi'), true);
  assert.ok(game.state.evidence.found.includes('ev_kaset_master'));
  assert.ok(audioIds(ctx).includes('nara_salin_master'));
  assert.equal(status(game, 'ev_suara_berubah'), 'tidak_stabil', 'taint hilang karena kaset bersih dimiliki');
  assert.equal(game.roomView().id, 'kamar_307');
  assert.equal(game.state.time, '04.58');
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_salin'));
  assert.equal(game.state.casebook.entries.some((e) => e.id === 'note:note_serahkan'), false);
  assert.match(game.log.map((l) => l.text).join('\n'), /Kaset yang macet di arsip tidak akan pernah memberimu sisa pitanya/, 'jalur "hentikan" mendapat kalimatnya');
  assert.doesNotMatch(game.log.map((l) => l.text).join('\n'), /Tidak ada menit yang hilang/);
  // Master dan pita kedua memperkuat ev_suara_berubah bila dibandingkan, tetapi tidak menyebut pelakunya.
  game.compareEvidence('ev_suara_berubah', 'ev_kaset_master');
  game.compareEvidence('ev_suara_berubah', 'ev_kaset_terhapus');
  assert.equal(status(game, 'ev_suara_berubah'), 'terverifikasi', 'dua sumber independen, setelah kontaminasi hilang');
  const master = content.evidence.find((e) => e.id === 'ev_kaset_master');
  assert.doesNotMatch(master.detail + master.summary + master.links.map((l) => l.note).join(' '), /Arya|Ratna|Hadi|Dimas|Bima yang/);
  // Rak kosong, ruang rekam tidak menambah bukti lagi, dan tidak ada yang rusak.
  game.interact('h_dinding');
  assert.equal(game.roomView().artState.rackEmpty, true);
  game.interact('h_rak_kaset');
  assert.match(lastLog(game, 1), /Semua kasetnya ada di tasmu/);
  assert.equal(sched.pending(), 0);
  assert.equal(ctx.bus.errors.length, 0);
});

test('keputusan "serahkan": tidak ada master, ev_suara_berubah tetap terkontaminasi, bukti foto tetap ada', () => {
  const ctx = mulaiBab3('biarkan');
  const { game } = ctx;
  mainkanBab3(ctx, { salin: false });
  assert.equal(game.flag('keputusan_salinan'), 'serahkan');
  assert.equal(game.flag('punya_salinan'), undefined);
  assert.equal(game.flag('ratna_pergi'), true);
  assert.equal(game.state.evidence.found.includes('ev_kaset_master'), false);
  assert.equal(status(game, 'ev_suara_berubah'), 'terkontaminasi', 'tanpa kaset bersih, kontaminasi tetap');
  assert.ok(audioIds(ctx).includes('ratna_pergi'));
  assert.equal(audioIds(ctx).includes('nara_salin_master'), false);
  assert.ok(game.state.casebook.entries.some((e) => e.id === 'note:note_serahkan'));
  assert.equal(game.state.casebook.entries.some((e) => e.id === 'note:note_salin'), false);
  assert.match(game.log.map((l) => l.text).join('\n'), /Kalau Bu Ratna jujur, semua ini aman/);
  // Bukti yang sudah difoto tetap ada walau fisiknya diserahkan.
  for (const ev of SEMUA_TEMUAN_RUANG_REKAM) assert.ok(game.state.evidence.found.includes(ev), ev);
  game.interact('h_dinding');
  assert.equal(game.roomView().artState.rackEmpty, true);
  game.interact('h_rak_kaset');
  assert.match(lastLog(game, 1), /Bu Ratna sudah membawa semuanya/);
  assert.equal(ctx.bus.errors.length, 0);
});

test('waktu suara salin: pita dan suara Maya selesai sebelum salinan masuk, dan salinan sebelum Bu Ratna pergi', () => {
  const steps = content.sequences.salin_kaset.steps;
  const at = (id) => steps.find((s) => s.do.some((e) => e.audio === id)).at;
  const mulai = at('nara_salin_master');
  const maya = AUDIO_EVENTS.nara_salin_master.steps.find((s) => s.phrases);
  const selesai = mulai + maya.at + speechPlan(maya.cue, maya.phrases).total * 1000;
  const masuk = steps.find((s) => s.do.some((e) => e.evidence === 'ev_kaset_master')).at;
  assert.ok(selesai < masuk, 'Maya selesai bicara sebelum salinan masuk');
  const bed = AUDIO_EVENTS.nara_salin_master.steps[0].bed * 1000;
  assert.ok(bed >= selesai - mulai, 'desis pita menutupi seluruh suara Maya');
  assert.ok(masuk < at('ratna_pergi'), 'Bu Ratna pergi sesudahnya');
  assert.equal(maya.phrases.join(' '), 'Baik, Yah. Aku tidak akan menyentuhnya lagi.');
});

test('bukti Bab 3: jebakan surat izin bisa menipu verifikasi, lalu dibongkar dan verifikasi turun lagi', () => {
  const ctx = mulaiBab3();
  const { game } = ctx;
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  playDialogue(game, ['Apa yang Anda inginkan', 'Simpan semuanya']);
  ctx.sched.advance(20000);
  for (const id of SEMUA_TEMUAN_RUANG_REKAM) assert.equal(status(game, id), 'tidak_stabil', `${id} awalnya tidak stabil`);

  // Sebelum dibongkar, surat izin tampak mendukung ruang rekam: dua "sumber" yang tampak independen.
  game.compareEvidence('ev_ruang_rekam', 'ev_surat_izin_ruang');
  game.compareEvidence('ev_ruang_rekam', 'ev_catatan_maya');
  assert.equal(status(game, 'ev_ruang_rekam'), 'terverifikasi', 'terverifikasi, tetapi lewat pendukung yang palsu');
  assert.equal(status(game, 'ev_surat_izin_ruang'), 'tidak_stabil', 'surat izin belum terbongkar');

  // Dibandingkan dengan catatan Maya, surat izin terbongkar palsu dan tidak lagi dihitung sebagai pendukung.
  const res = game.compareEvidence('ev_surat_izin_ruang', 'ev_catatan_maya');
  assert.equal(res.type, 'contradicts');
  assert.equal(status(game, 'ev_surat_izin_ruang'), 'palsu');
  assert.equal(status(game, 'ev_ruang_rekam'), 'tidak_stabil', 'verifikasi yang bersandar pada bukti palsu gugur');

  // Pendukung sungguhan: catatan Maya dan foto, dua sumber yang berbeda.
  game.compareEvidence('ev_ruang_rekam', 'ev_foto_maya_nara');
  assert.equal(status(game, 'ev_ruang_rekam'), 'terverifikasi');
  const def = (id) => content.evidence.find((e) => e.id === id);
  assert.notEqual(def('ev_catatan_maya').source, def('ev_foto_maya_nara').source);
  assert.equal(def('ev_surat_izin_ruang').fakeReason.includes('Maya'), true);
  assert.equal(ctx.bus.errors.length, 0);
});

test('bukti Bab 3: setiap bukti punya sumber sendiri dan kelompok sumber tidak berbagi dengan bab lain', () => {
  const bab3 = ['ev_pelat_nama', 'ev_ruang_rekam', 'ev_catatan_maya', 'ev_foto_maya_nara', 'ev_kaset_terhapus', 'ev_potongan_pita', 'ev_surat_izin_ruang', 'ev_kaset_master'];
  const baru = content.evidence.filter((e) => bab3.includes(e.id));
  assert.equal(baru.length, 8);
  const lain = new Set(content.evidence.filter((e) => !bab3.includes(e.id)).map((e) => e.source));
  const sumber = baru.map((e) => e.source);
  assert.equal(new Set(sumber).size, sumber.length, 'sumber unik');
  for (const s of sumber) assert.equal(lain.has(s), false, `${s} tidak dipakai bukti bab lain`);
  // Pembersih taint Bab 2 dan jebakan: tepat satu bukti palsu baru dan tepat satu pembersih.
  assert.deepEqual(baru.filter((e) => e.nature === 'fake').map((e) => e.id), ['ev_surat_izin_ruang']);
  assert.deepEqual(content.evidence.find((e) => e.id === 'ev_suara_berubah').taint.clearedBy, ['ev_kaset_master']);
});

test('linimasa Bab 3: peristiwa baru terbuka dari buku catatan Maya dan harus lebih dulu dari rekaman pertama', () => {
  const ctx = mulaiBab3();
  const { game } = ctx;
  assert.equal(game.timelineEvents().some((e) => e.id === 't_maya_bangun'), false, 'belum terbuka tanpa catatan Maya');
  assert.equal(game.timelineView().ordered, true, 'susunan Bab 2 tetap sah');
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  assert.equal(game.timelineEvents().some((e) => e.id === 't_maya_bangun'), true);
  game.placeOnTimeline('t_maya_bangun');
  assert.equal(game.timelineView().ordered, false, 'ditaruh di ujung: membangun ruang rekam setelah jam Bima berhenti tidak masuk akal');
  assert.ok(game.timelineView().conflicts.length > 0);
  for (let i = 0; i < 8; i++) game.moveOnTimeline('t_maya_bangun', -1);
  assert.equal(game.timelineView().ordered, true);
  assert.equal(game.timelineView().placed[0].id, 't_maya_bangun');
});

test('Bab 3 tuntas hanya setelah keputusan, Twist 1 terverifikasi, jebakan dibongkar, dan linimasa berurutan', () => {
  const ctx = mulaiBab3('biarkan');
  const { game, sched, ofType } = ctx;
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  assert.equal(game.flag('tuntas_bab3'), undefined);
  playDialogue(game, ['Apa yang Anda inginkan', 'Simpan semuanya']);
  sched.advance(20000);
  assert.equal(game.objective().id, 'o_bandingkan');
  game.compareEvidence('ev_ruang_rekam', 'ev_catatan_maya');
  game.compareEvidence('ev_ruang_rekam', 'ev_foto_maya_nara');
  assert.equal(game.flag('tuntas_bab3'), undefined, 'jebakan belum dibongkar');
  game.compareEvidence('ev_surat_izin_ruang', 'ev_catatan_maya');
  assert.equal(game.objective().id, 'o_linimasa');
  assert.equal(game.flag('tuntas_bab3'), undefined, 'linimasa belum lengkap');
  game.placeOnTimeline('t_maya_bangun');
  assert.equal(game.flag('tuntas_bab3'), undefined, 'lengkap tetapi salah urutan');
  for (let i = 0; i < 8; i++) game.moveOnTimeline('t_maya_bangun', -1);
  assert.equal(game.flag('tuntas_bab3'), true);
  const done = ofType('chapter:complete').filter((c) => c.chapter === 3);
  assert.equal(done.length, 1);
  assert.deepEqual(done[0].next, { n: 4, label: 'Bab 4: Tamu yang Tidak Pernah Keluar', playable: true });
  assert.match(done[0].endText, /Kamar 307 tidak dikutuk/);
  assert.equal(game.pendingChapter().n, 4, 'Bab 4 siap dimulai setelah Bab 3 tuntas');
  assert.equal(game.objective(), null);
  // Mengubah susunan setelah tuntas tidak mengumumkan bab selesai dua kali.
  game.moveOnTimeline('t_maya_bangun', 1);
  game.moveOnTimeline('t_maya_bangun', -1);
  assert.equal(ofType('chapter:complete').filter((c) => c.chapter === 3).length, 1);
  assert.equal(ctx.bus.errors.length, 0);
});

test('Bab 3 tuntas untuk keempat kombinasi keputusan Bab 2 dan Bab 3, dengan flag keputusan yang berbeda', () => {
  const hasil = [];
  for (const dari of ['hentikan', 'biarkan']) {
    for (const salin of [true, false]) {
      const ctx = mulaiBab3(dari);
      mainkanBab3(ctx, { salin });
      const { game } = ctx;
      assert.equal(game.flag('tuntas_bab3'), true, `${dari}/${salin ? 'salin' : 'serahkan'}`);
      assert.equal(game.flag('keputusan_rekaman'), dari, 'keputusan Bab 2 tetap ada');
      assert.equal(game.flag('keputusan_salinan'), salin ? 'salin' : 'serahkan');
      assert.equal(game.state.evidence.found.includes('ev_kaset_master'), salin);
      assert.equal(game.flag('pita_macet'), dari === 'hentikan' ? true : undefined);
      assert.equal(game.flag('nara_goyah'), dari === 'biarkan' ? true : undefined);
      assert.equal(ctx.bus.errors.length, 0);
      hasil.push(`${dari}:${game.flag('keputusan_salinan')}`);
    }
  }
  assert.deepEqual(hasil, ['hentikan:salin', 'hentikan:serahkan', 'biarkan:salin', 'biarkan:serahkan']);
});

test('jejak Bima di Bab 3 mengikuti jalur Bab 2: potongan pita memperkuat ujung pita hanya bila ada', () => {
  const biarkan = mulaiBab3('biarkan');
  bukaDinding(biarkan);
  periksaRuangRekam(biarkan);
  assert.match(biarkan.game.log.map((l) => l.text).join('\n'), /Goresannya sama persis/);
  biarkan.game.compareEvidence('ev_potongan_pita', 'ev_ujung_pita');
  assert.equal(biarkan.game.state.evidence.status.ev_ujung_pita, 'tidak_stabil', 'dua bukti Bima saling mendukung, tetapi keduanya sumber tunggal');

  const hentikan = mulaiBab3('hentikan');
  bukaDinding(hentikan);
  periksaRuangRekam(hentikan);
  assert.equal(hentikan.game.state.evidence.found.includes('ev_ujung_pita'), false);
  assert.match(hentikan.game.log.map((l) => l.text).join('\n'), /pasti berasal dari bagian lain/);
  assert.equal(hentikan.game.compareEvidence('ev_potongan_pita', 'ev_ujung_pita').ok, false, 'tidak bisa dibandingkan dengan yang belum dimiliki');
});

test('simpan dan muat di tengah teka-teki: kemajuan paku, penemuan pelat, dan keputusan tetap ada', () => {
  const ctx = mulaiBab3();
  const { game, storage } = ctx;
  game.interact('h_dinding');
  for (const id of URUTAN_PAKU.slice(0, 4)) game.interact(id);
  const lagi = muatDari(storage);
  assert.equal(lagi.state.roomId, 'pelat_dinding');
  assert.equal(lagi.flag('pelat_langkah'), 4);
  assert.equal(lagi.roomView().artState.pressed, 4);
  for (const id of URUTAN_PAKU.slice(4)) lagi.interact(id);
  assert.equal(lagi.flag('pelat_langkah'), 7);
  assert.equal(lagi.busy, true, 'urutan membuka dinding jalan setelah muat');
});

test('simpanan di tengah urutan tidak menyimpan hasilnya: keluar saat dinding bergeser, muat, paku ketujuh bisa ditekan lagi', () => {
  const ctx = mulaiBab3();
  const { game, storage } = ctx;
  game.interact('h_dinding');
  for (const id of URUTAN_PAKU.slice(0, 6)) game.interact(id);
  game.interact(URUTAN_PAKU[6]);
  assert.equal(game.busy, true);
  const lagi = muatDari(storage);
  assert.equal(lagi.flag('pelat_langkah'), 6, 'simpanan terakhir sebelum urutan');
  assert.equal(lagi.flag('dinding_terbuka'), undefined);
  lagi.interact(URUTAN_PAKU[6]);
  assert.equal(lagi.busy, true);
});

test('semua teks Bab 3 bebas tanda hubung panjang dan tidak ada "undefined", "null", atau "NaN"', () => {
  const kumpul = (o, out = []) => {
    if (typeof o === 'string') out.push(o);
    else if (Array.isArray(o)) o.forEach((x) => kumpul(x, out));
    else if (o && typeof o === 'object') Object.values(o).forEach((x) => kumpul(x, out));
    return out;
  };
  const teks = kumpul([content.rooms.pelat_dinding, content.rooms.ruang_rekam, content.dialogues.ratna_ruang_rekam, content.sequences.panel_terbuka, content.sequences.serahkan_kaset, content.sequences.salin_kaset, content.chapters[2]]).join('\n');
  const jelek = [String.fromCharCode(0x2014), String.fromCharCode(0x2013), 'undefined', 'NaN'];
  for (const j of jelek) assert.equal(teks.includes(j), false, `mengandung ${j}`);
  assert.doesNotMatch(teks, /\bnull\b/);
});

test('efek audio Bab 3 semuanya punya peristiwa audio, dan peristiwa baru bertanda bab 3', () => {
  const semua = JSON.stringify([content.rooms, content.sequences, content.dialogues]);
  const dipakai = [...new Set([...semua.matchAll(/"audio":"([a-z_0-9]+)"/g)].map((m) => m[1]))];
  for (const id of dipakai) assert.ok(AUDIO_EVENTS[id], `peristiwa audio ${id} ada`);
  for (const id of ['pelat_ditekan', 'pelat_melenting', 'dinding_bergeser', 'ratna_mengetuk', 'ratna_pergi', 'nara_salin_master']) {
    assert.equal(AUDIO_EVENTS[id].chapter, 3, id);
  }
});
