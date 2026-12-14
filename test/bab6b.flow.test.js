import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { content } from '../story/index.js';
import { chapters } from '../story/chapters.js';
import { validateContent } from '../src/core/validate.js';
import { createMemoryStorage, SAVE_VERSION } from '../src/core/save.js';
import { AUDIO_EVENTS, AUDIO_EVENT_IDS, referencedCues } from '../audio/events.js';
import { RECIPES, isSpeechCue, speechPlan } from '../audio/synth.js';
import { createAudioDirector } from '../audio/director.js';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { ENDING_IDS, endingFor, BUKTI_INTI, MIN_BUKTI_INTI } from '../data/ending.js';
import { buildEpilog } from '../data/epilog.js';
import { renderEndingArt, renderArt } from '../src/ui/art.js';
import { loadFixture, makeGame, playDialogue, fakeScheduler } from './_helpers.js';

// Bab 6 Tahap B: keputusan akhir di lobi, empat ending, layar ending (data), coba keputusan lain, dan penjaga konsistensi.
// Semua jalan mulai dari simpanan sungguhan akhir Tahap A (test/fixtures/save-v1-bab6a-*.json, direkam dari HEAD b9b3940).

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const fixtureDir = join(root, 'test/fixtures');

const JALUR = {
  'naik+salin': 'save-v1-bab6a-selesai-naik-salin.json',
  'naik+serahkan': 'save-v1-bab6a-selesai-naik-serahkan.json',
  'rekaman+salin': 'save-v1-bab6a-selesai-rekaman-salin.json',
  'rekaman+serahkan': 'save-v1-bab6a-selesai-rekaman-serahkan.json',
};
const PILIHAN = {
  selamatkan_bima: 'Saya tidak menghapus apa pun',
  sebar_bukti: 'Rekaman ini keluar',
  hapus_rekaman: 'Hapus semuanya',
  ungkap_masa_lalu: 'Saya yang membuka pintu itu',
};

// Seperti loadFixture, tetapi simpanannya diubah dulu (untuk bukti lemah atau lima bukti yang tidak lengkap).
function muatTurunan(berkas, ubah) {
  const d = JSON.parse(readFileSync(join(fixtureDir, berkas), 'utf8'));
  ubah(d);
  const storage = createMemoryStorage();
  storage.setItem('k307:save', JSON.stringify(d));
  const ctx = makeGame({ storage });
  const res = ctx.game.loadGame();
  assert.equal(res.ok, true, berkas);
  return ctx;
}

const kosongkanPerbandingan = (d) => {
  d.state.evidence.compared = {};
};
const buangBuktiLuka = (d) => {
  d.state.evidence.found = d.state.evidence.found.filter((id) => id !== 'ev_bekas_luka');
  delete d.state.evidence.status.ev_bekas_luka;
  d.state.evidence.compared = Object.fromEntries(Object.entries(d.state.evidence.compared).filter(([k]) => !k.includes('ev_bekas_luka')));
};

const menit = (t) => {
  const [j, m] = String(t).split('.').map(Number);
  return j * 60 + m;
};

// Membuka keputusan akhir: Nara turun ke lobi, Bu Ratna menunggu dengan kunci induk, dialog keputusan terbuka.
function bukaKeputusan(ctx) {
  assert.equal(ctx.game.beginFinale().ok, true);
  ctx.sched.advance(12000);
  assert.ok(ctx.game.dialogue, 'dialog keputusan terbuka');
  assert.equal(ctx.game.dialogue && ctx.game.dialogueView().id, 'ratna_keputusan');
  return ctx;
}

function putuskan(ctx, keputusan) {
  playDialogue(ctx.game, [PILIHAN[keputusan]]);
  ctx.sched.advance(300000);
  return ctx;
}

function jalankan(berkas, keputusan, ubah) {
  const ctx = ubah ? muatTurunan(berkas, ubah) : loadFixture(berkas);
  assert.equal(ctx.game.flag('tuntas_bab6'), true);
  bukaKeputusan(ctx);
  putuskan(ctx, keputusan);
  return ctx;
}

const audioIds = (ctx) => ctx.ofType('audio:event').map((e) => e.id);
const ending = (ctx) => ctx.ofType('ending:reached');

function periksaAkhirSah(ctx, id) {
  const { game } = ctx;
  assert.equal(game.flag('ending'), id);
  assert.equal(game.flag('ending_tercapai'), true);
  assert.equal(game.busy, false);
  assert.equal(ending(ctx).length, 1, 'layar ending tampil sekali');
  assert.equal(ending(ctx)[0].id, id);
  assert.equal(ending(ctx)[0].restored, false);
  assert.ok(ending(ctx)[0].paragraphs.length >= 4);
  assert.deepEqual(game.store.readEndings(), [id]);
  // Alur pintu depan: hening total lalu suara Maya, dalam urutan itu, tepat satu kali.
  const ids = audioIds(ctx);
  assert.equal(ids.filter((x) => x === 'nara_hampir_keluar').length, 1);
  const suara = id === 'rahasia' ? 'ending_maya_rahasia' : 'ending_maya';
  assert.equal(ids.filter((x) => x === suara).length, 1);
  assert.ok(ids.indexOf('nara_hampir_keluar') < ids.indexOf(suara));
  assert.equal(ids.indexOf(suara), ids.length - 1 - ids.slice(ids.indexOf(suara) + 1).length, 'suara Maya adalah bunyi terakhir');
  // Jam cerita: tidak pernah mundur sejak 07.52, pintu terbuka antara 08.00 dan 08.30.
  const waktu = ctx.ofType('time:changed').map((e) => menit(e.time)).filter((m) => m >= 7 * 60 + 50);
  assert.equal(waktu[0], menit('07.52'));
  for (let i = 1; i < waktu.length; i++) assert.ok(waktu[i] >= waktu[i - 1], `jam tidak mundur (${waktu[i - 1]} lalu ${waktu[i]})`);
  const akhir = menit(game.state.time);
  assert.ok(akhir >= menit('08.00') && akhir <= menit('08.30'), `pintu terbuka ${game.state.time}`);
  assert.equal(ctx.bus.errors.length, 0);
}

// ---------------------------------------------------------------------------------------------
// Bentuk isi
// ---------------------------------------------------------------------------------------------

test('isi Tahap B lolos validasi, efek decide dan ending dikenal, dan versi simpanan tetap 1', () => {
  assert.deepEqual(validateContent(content, { audioEventIds: AUDIO_EVENT_IDS }), []);
  assert.equal(SAVE_VERSION, 1);
  const c6 = chapters[5];
  assert.equal(c6.partial, undefined);
  assert.ok(c6.finale.length >= 2 && c6.finaleLabel);
  assert.ok(content.dialogues.ratna_keputusan);
  const rusak = structuredClone(content);
  rusak.dialogues.ratna_keputusan.nodes.pilih.options[0].effects = [{ decide: 'bukan_keputusan' }, { ending: 'sekarang' }];
  const pesan = validateContent(rusak, { audioEventIds: AUDIO_EVENT_IDS }).join('\n');
  assert.match(pesan, /keputusan akhir tidak dikenal/);
  assert.match(pesan, /efek ending hanya mengenal/);
});

test('sepuluh urutan ending: waktu naik, tiap urutan berujung hening total lalu suara Maya lalu layar ending', () => {
  const ids = Object.keys(content.sequences).filter((k) => k.startsWith('akhir_') && k !== 'akhir_pembuka');
  assert.equal(ids.length, 10);
  for (const id of ids) {
    const steps = content.sequences[id].steps;
    for (let i = 1; i < steps.length; i++) assert.ok(steps[i].at > steps[i - 1].at, `${id}: langkah ${i} setelah langkah ${i - 1}`);
    const efek = steps.flatMap((s, i) => s.do.map((e) => ({ ...e, at: s.at, i })));
    const hening = efek.find((e) => e.audio === 'nara_hampir_keluar');
    const suara = efek.find((e) => e.audio === 'ending_maya' || e.audio === 'ending_maya_rahasia');
    const tampil = efek.find((e) => e.ending === 'tampil');
    assert.ok(hening && suara && tampil, id);
    // Suara di dalam hening total tidak terdengar, jadi suara Maya menunggu sampai hening selesai.
    assert.ok(suara.at - hening.at >= AUDIO_EVENTS.nara_hampir_keluar.steps[0].silence, `${id}: suara Maya sesudah hening`);
    assert.ok(tampil.at - suara.at >= 3500, `${id}: layar ending menunggu kalimat selesai`);
    assert.equal(efek.at(-1).ending, 'tampil', `${id}: layar ending di akhir`);
    // Adegan pintu tidak ikut dilewati.
    const kunci = steps.findIndex((s) => s.keep);
    assert.ok(kunci > 0 && kunci <= hening.i, `${id}: adegan kunci sebelum hening`);
    // Waktu cerita: hanya antara 07.52 dan 08.30, naik terus.
    const jam = efek.filter((e) => e.time).map((e) => menit(e.time));
    for (let i = 0; i < jam.length; i++) {
      assert.ok(jam[i] >= menit('07.53') && jam[i] <= menit('08.30'), `${id}: ${jam[i]}`);
      if (i) assert.ok(jam[i] >= jam[i - 1], `${id}: jam naik`);
    }
  }
  const jam = content.sequences.akhir_pembuka.steps.flatMap((s) => s.do).find((e) => e.time);
  assert.equal(jam.time, '07.52');
});

test('peristiwa audio Tahap B: tiap resep baru dipakai, hening total mematikan ambience, suara Maya terdengar sesudahnya', () => {
  for (const id of ['akhir_modem', 'akhir_sirene', 'rantai_dipotong', 'rantai_dilepas', 'ending_maya_rahasia', 'nara_hampir_keluar', 'ending_maya']) assert.ok(AUDIO_EVENTS[id], id);
  const dipakai = referencedCues();
  for (const cue of ['nada_modem', 'sirene_jauh', 'rantai_jatuh', 'suara_maya_hidup']) {
    assert.ok(RECIPES[cue], `${cue} punya resep`);
    assert.ok(dipakai.has ? dipakai.has(cue) : dipakai.includes(cue), `${cue} dipakai peristiwa`);
  }
  for (const id of ['akhir_modem', 'akhir_sirene', 'rantai_dipotong', 'rantai_dilepas', 'ending_maya_rahasia']) {
    assert.equal(AUDIO_EVENTS[id].chapter, 6, id);
    for (const s of AUDIO_EVENTS[id].steps) {
      assert.ok(s.caption || s.phrases, `${id}: langkah suara punya teks pengganti`);
      assert.ok((s.gain ?? 1) <= 0.95, `${id}: tanpa suara mendadak keras`);
    }
  }
  assert.ok(isSpeechCue('suara_maya_hidup'));
  assert.ok(speechPlan('suara_maya_hidup').total > 1);
  // Kalimat Maya persis, di kedua peristiwa.
  for (const id of ['ending_maya', 'ending_maya_rahasia']) {
    const s = AUDIO_EVENTS[id].steps.find((x) => x.phrases);
    assert.deepEqual(s.phrases, ['Sekarang kamu tahu.'], id);
  }
  assert.equal(AUDIO_EVENTS.nara_hampir_keluar.steps[0].total, true);

  // Direktur dengan mesin palsu: hening total meminta mesin menutup semua bus (ambience ikut), lalu suara Maya diputar.
  const calls = [];
  const bus = createBus();
  const timers = fakeScheduler();
  const engine = {
    unlock: () => true,
    setVolumes() {},
    startAmbience() {},
    stopAmbience() {},
    setRoomMix() {},
    play(cue, o) {
      calls.push({ name: 'play', cue, o });
      return { durationMs: 1000, played: true };
    },
    silence: (ms, o) => calls.push({ name: 'silence', ms, o }),
    stopSfx() {},
    suspend() {},
    resume() {},
    dispose() {},
  };
  createAudioDirector({ bus, engine, settings: { get: () => ({ volume: { master: 1, ambience: 1, effects: 1 } }) }, rng: createRng(3), timers });
  const silences = [];
  bus.on('audio:silence', (s) => silences.push(s));
  bus.emit('audio:event', { id: 'nara_hampir_keluar' });
  assert.deepEqual(calls.filter((c) => c.name === 'silence').map((c) => [c.ms, c.o.total]), [[6500, true]]);
  assert.equal(silences[0].phase, 'start');
  timers.advance(6500);
  assert.equal(silences.at(-1).phase, 'end');
  bus.emit('audio:event', { id: 'ending_maya' });
  timers.advance(2000);
  assert.ok(calls.some((c) => c.name === 'play' && c.cue === 'suara_maya'), 'suara Maya diputar sesudah hening');
});

// ---------------------------------------------------------------------------------------------
// Keputusan akhir: empat jalur x empat keputusan, dari simpanan sungguhan
// ---------------------------------------------------------------------------------------------

test('Tahap A tuntas membuka keputusan akhir: Bu Ratna menunggu di lobi pukul 07.52, kantornya kosong, tuduhan masih bisa diubah', () => {
  for (const [nama, berkas] of Object.entries(JALUR)) {
    const ctx = loadFixture(berkas);
    const { game } = ctx;
    assert.deepEqual(game.pendingFinale(), { n: 6, label: 'Bab 6: Check-out', started: false }, nama);
    assert.equal(game.objective().id, 'o_temui_ratna');
    const sebelum = game.accusationView(game.content.mysteries[0]);
    assert.equal(sebelum.locked, false);
    assert.equal(game.beginFinale().ok, true);
    assert.equal(game.beginFinale().ok, false, 'tidak bisa dimulai dua kali saat urutan berjalan');
    assert.equal(game.busy, true);
    ctx.sched.advance(12000);
    assert.equal(game.state.roomId, 'lobi');
    assert.equal(game.state.time, '07.52');
    assert.equal(game.flag('akhir_dimulai'), true);
    assert.equal(game.pendingFinale().started, true);
    assert.ok(game.dialogue);
    // Dialog ditutup lewat "periksa catatan": Bu Ratna menunggu di lobi, bisa diajak bicara lagi lewat hotspot.
    playDialogue(game, ['Beri saya waktu']);
    assert.equal(game.dialogue, null);
    assert.ok(!game.flag('keputusan_akhir'));
    const ids = game.roomView().hotspots.map((h) => h.id);
    assert.ok(ids.includes('h_ratna_lobi'), nama);
    assert.ok(!ids.includes('h_resepsionis'), 'meja resepsionis diganti Bu Ratna');
    assert.equal(game.interact('h_ratna_lobi').ok, true);
    assert.ok(game.dialogue);
    // Tawaran yang sama tidak dibacakan ulang.
    assert.match(game.dialogueView().text, /Saya masih di sini/);
    playDialogue(game, ['Beri saya waktu']);
    // Tuduhan masih bisa diubah sebelum menjawab.
    const res = game.accuse('maya', { suspect: 'hadi', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] });
    assert.equal(res.ok, true);
    assert.equal(game.accusationView(game.content.mysteries[0]).locked, false);
    // Kantor Bu Ratna kosong sejak ia menunggu di lobi.
    game.state.roomId = 'kantor_ratna';
    assert.ok(!game.roomView().hotspots.some((h) => h.id === 'h_ratna'));
    assert.equal(ctx.bus.errors.length, 0);
  }
});

const HARAPAN = {
  'naik+salin': { selamatkan_bima: 'kebenaran_terbuka', sebar_bukti: 'kebenaran_terbuka', hapus_rekaman: 'hotel_menang', ungkap_masa_lalu: 'rahasia' },
  'naik+serahkan': { selamatkan_bima: 'kebenaran_terbuka', sebar_bukti: 'kebenaran_terbuka', hapus_rekaman: 'hotel_menang', ungkap_masa_lalu: 'kebenaran_terbuka' },
  'rekaman+salin': { selamatkan_bima: 'kebenaran_terbuka', sebar_bukti: 'keadilan_pahit', hapus_rekaman: 'hotel_menang', ungkap_masa_lalu: 'rahasia' },
  'rekaman+serahkan': { selamatkan_bima: 'kebenaran_terbuka', sebar_bukti: 'keadilan_pahit', hapus_rekaman: 'hotel_menang', ungkap_masa_lalu: 'rahasia' },
};

for (const [nama, berkas] of Object.entries(JALUR)) {
  for (const [keputusan, id] of Object.entries(HARAPAN[nama])) {
    test(`jalur ${nama}, keputusan ${keputusan}: berujung ${id}`, () => {
      const ctx = jalankan(berkas, keputusan);
      const { game } = ctx;
      assert.equal(game.flag('keputusan_akhir'), keputusan);
      periksaAkhirSah(ctx, id);
      // `ungkap_masa_lalu` tanpa kelima bukti Terverifikasi gagal dan mengikuti jalur menyebar bukti.
      assert.equal(game.flag('ungkap_gagal') === true, keputusan === 'ungkap_masa_lalu' && id !== 'rahasia');
      // Tuduhan terkunci sesudah keputusan.
      assert.equal(game.accuse('maya', { suspect: 'dimas', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] }).reason, 'terkunci');
      assert.equal(game.accusationView(game.content.mysteries[0]).locked, true);
      // Pintu terbuka di gambar lobi, dan bukan lagi dirantai.
      const view = game.roomView();
      assert.equal(view.artState.doorOpen, true);
      assert.equal(view.artState.ending, id);
      assert.equal(view.artState.frontDoor, false);
      // Isi layar ending: judul, nomor, epilog, ringkasan, daftar empat ending, dan tombol coba lagi.
      const v = ending(ctx)[0];
      assert.equal(v.label, { kebenaran_terbuka: 'Kebenaran Terbuka', keadilan_pahit: 'Keadilan Pahit', hotel_menang: 'Hotel Menang', rahasia: 'Ending Rahasia' }[id]);
      assert.equal(v.no, ENDING_IDS.indexOf(id) + 1);
      assert.equal(v.canRewind, true);
      assert.equal(v.endings.length, 4);
      assert.equal(v.endings.filter((e) => e.found).length, 1);
      assert.equal(v.endings.find((e) => e.current).id, id);
      assert.ok(v.summary.some((r) => r.label === 'Bukti inti Terverifikasi'));
      assert.ok(v.summary.some((r) => r.label === 'Tuduhan terakhir'));
    });
  }
}

test('jalur rekaman, sebar bukti: Keadilan Pahit tanpa kematian digambarkan, Bima tidak ditemukan, palka tetap terkunci', () => {
  const ctx = jalankan(JALUR['rekaman+salin'], 'sebar_bukti');
  const teks = JSON.stringify(content.sequences.akhir_sebar_rekaman);
  assert.match(teks, /Palka baja itu masih terkunci/);
  assert.match(teks, /tidak ada tiga ketukan/);
  const ep = ending(ctx)[0].paragraphs.join('\n');
  assert.match(ep, /hilang/);
  assert.match(ep, /Bima tidak ada/);
  assert.doesNotMatch(ep + teks, /darah|jasad|mayat|tewas|membunuh Bima|Bima mati/i);
  assert.equal(ctx.game.flag('bima_hilang'), true);
});

test('bukti lemah: kurang dari tiga bukti inti Terverifikasi mengubah Kebenaran Terbuka menjadi Hotel Menang, dan Keadilan Pahit tetap Keadilan Pahit', () => {
  // Simpanan bukti lemah (naik, sebar dari simpanan nyata yang perbandingannya dikosongkan).
  for (const keputusan of ['selamatkan_bima', 'sebar_bukti', 'ungkap_masa_lalu']) {
    const ctx = jalankan('save-v1-bab6a-bukti-lemah.json', keputusan);
    assert.ok(ctx.game.flag('ending_inti') < MIN_BUKTI_INTI);
    assert.equal(ctx.game.flag('ending_lemah'), true);
    periksaAkhirSah(ctx, 'hotel_menang');
    const ep = ending(ctx)[0].paragraphs.join('\n');
    assert.match(ep, /tidak cukup/);
    assert.match(ep, /satu kamar di lantai tiga tetap bisa dipesan/);
  }
  // Jalur rekaman dengan bukti lemah: sebar bukti = Keadilan Pahit, tetapi epilognya hanya "cukup untuk membuat hotel diperiksa".
  const ctx = jalankan(JALUR['rekaman+salin'], 'sebar_bukti', kosongkanPerbandingan);
  assert.equal(ctx.game.flag('ending_lemah'), true);
  periksaAkhirSah(ctx, 'keadilan_pahit');
  assert.match(ending(ctx)[0].paragraphs.join('\n'), /hanya cukup untuk membuat hotel diperiksa/);
  const kuat = jalankan(JALUR['rekaman+salin'], 'sebar_bukti');
  assert.match(ending(kuat)[0].paragraphs.join('\n'), /Hotel Aruna ditutup/);
  // Hapus rekaman tidak peduli kuat atau lemahnya bukti.
  periksaAkhirSah(jalankan('save-v1-bab6a-bukti-lemah.json', 'hapus_rekaman'), 'hotel_menang');
});

test('ungkap_masa_lalu tanpa lima bukti Ratna-Maya gagal: Bu Ratna menyangkal, tidak ada pengakuan, dan hasilnya mengikuti sebar bukti', () => {
  for (const [berkas, id] of [
    [JALUR['naik+serahkan'], 'kebenaran_terbuka'],
    [JALUR['naik+salin'], 'rahasia'],
  ]) {
    const ctx = jalankan(berkas, 'ungkap_masa_lalu');
    const teks = JSON.stringify(ctx.events.filter((e) => e.type === 'narrate').map((e) => e.payload.text));
    if (id === 'rahasia') {
      assert.match(teks, /Namaku Maya Wijayakusuma/);
    } else {
      assert.match(teks, /Itu dugaan, Bu/);
      assert.doesNotMatch(teks, /Namaku Maya|Ratna yang asli|Maya Wijayakusuma/);
      assert.equal(ctx.game.flag('ungkap_gagal'), true);
      assert.match(ending(ctx)[0].paragraphs.join('\n'), /baris pertama kesaksianmu/);
    }
    periksaAkhirSah(ctx, id);
  }
  // Satu bukti hilang saja (bekas luka) sudah cukup untuk gagal di jalur rekaman, dan Bima naik lewat palka sebelum pintu.
  const ctx = jalankan(JALUR['rekaman+serahkan'], 'ungkap_masa_lalu', buangBuktiLuka);
  assert.equal(ctx.game.flag('ungkap_gagal'), true);
  periksaAkhirSah(ctx, 'keadilan_pahit');
  const teks = JSON.stringify(ctx.events.filter((e) => e.type === 'narrate').map((e) => e.payload.text));
  assert.doesNotMatch(teks, /Namaku Maya|Ratna yang asli/);
});

test('Ending Rahasia: pengakuan lengkap sesuai kerangka (mantel tertukar, perawat Sulastri, gaji sejak Mei, umpan, Prosedur 03.13, M.W. 5)', () => {
  for (const nama of ['naik+salin', 'rekaman+salin', 'rekaman+serahkan']) {
    const ctx = jalankan(JALUR[nama], 'ungkap_masa_lalu');
    const teks = ctx.events.filter((e) => e.type === 'narrate').map((e) => e.payload.text).join('\n');
    for (const pola of [
      /Namaku Maya Wijayakusuma/,
      /Ratna yang asli/,
      /menukar mantelnya dengan mantelku/,
      /tidak bisa membunuh anaknya dua kali/,
      /perawat Sulastri/,
      /sejak Mei aku menerima gaji atas nama Ratna/,
      /Aku bisa memperingatkan sebagian dari mereka/,
      /tidak ada lagi anak di hotel ini/,
      /Pesan untuk Bima itu aku yang mengirimnya/,
      /umpan/,
      /Pak Hadi menukar tehnya sendiri/,
      /Buku catatan kakek Dimas benar: Ratna turun memakai mantelku/,
      /memutus panggilan pukul tiga memang kantor Pemilik/,
      /Laporan polisi 2004 dan berita acara 1998 dibuat orang ayahku/,
      /Prosedur 03\.13/,
      /Hotel ini harus tetap dijaga, supaya tidak ada anak lain/,
      /Aku tidak menyelamatkanmu/,
    ]) {
      assert.match(teks, pola, `${nama}: ${pola}`);
    }
    assert.equal(/M\.W\. 5 yang asli ada di brankasnya/.test(teks), nama.endsWith('serahkan'), `${nama}: M.W. 5 di brankas hanya di jalur serahkan`);
    // Label "Jangan biarkan Nara tahu." tetap tidak dijawab.
    assert.doesNotMatch(teks, /Jangan biarkan Nara tahu/);
    periksaAkhirSah(ctx, 'rahasia');
    // Bima selalu selamat di Ending Rahasia, dan tujuh orang tidak kembali.
    const ep = ending(ctx)[0].paragraphs.join('\n');
    assert.match(ep, /Tujuh orang tidak kembali/);
    assert.match(ep, /Hotel Aruna tidak ditutup/);
    assert.ok(!ctx.game.flag('bima_hilang') || nama.startsWith('rekaman'));
  }
  // Pada jalur rekaman Pak Hadi menyerahkan kunci palka sebelum pintu, dan Prosedur tidak menyentuh Bima.
  const rekaman = JSON.stringify(content.sequences.akhir_ungkap_rahasia_rekaman);
  assert.match(rekaman, /Kunci palka ada pada Pak Hadi/);
  assert.match(rekaman, /palka_diketuk/);
});

// ---------------------------------------------------------------------------------------------
// Konsistensi cerita (penjaga)
// ---------------------------------------------------------------------------------------------

const TERLARANG_RATNA_MAYA = [
  /Ratna (adalah|itu|sebenarnya|ialah|tak lain) Maya/i,
  /Maya (adalah|itu|sebenarnya|ialah) (Bu )?Ratna/i,
  /Maya (masih hidup|selamat|tidak mati|tidak meninggal|menyamar)/i,
  /menyamar sebagai Ratna|Ratna yang asli|Ratna asli|Ratna palsu/i,
  /Maya hidup sebagai|hidup sebagai Ratna/i,
  /Namaku Maya/i,
  /perempuan (yang )?meninggal itu (bukan Maya|adalah Ratna)/i,
  /bukan Maya yang meninggal|yang meninggal (adalah|itu) Ratna/i,
  /jenazah (itu )?(adalah|ialah) Ratna/i,
  /menukar mantel/i,
  /ditinggalkan hidup-hidup oleh ayahnya/i,
];

function semuaString(o, out = []) {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach((x) => semuaString(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => semuaString(x, out));
  return out;
}

test('penjaga: "Sekarang kamu tahu." hanya muncul di urutan ending, peristiwa audio, dan layar ending, dan tidak ada ending sebelum pintu', () => {
  const sekarang = /Sekarang kamu tahu\./;
  const dihitung = (o) => semuaString(o).filter((t) => sekarang.test(t)).length;
  for (const k of ['rooms', 'dialogues', 'notes', 'evidence', 'chapters', 'intro']) assert.equal(dihitung(content[k]), 0, k);
  assert.equal(dihitung(chapters), 0);
  const urutan = Object.entries(content.sequences).filter(([, s]) => dihitung(s) > 0).map(([id]) => id).sort();
  assert.deepEqual(urutan, Object.keys(content.sequences).filter((k) => k.startsWith('akhir_') && k !== 'akhir_pembuka').sort(), 'semua urutan ending, dan hanya itu');
  for (const f of ['index.html', 'src/ui/app.js', 'src/ui/casebookPanel.js', 'src/ui/endingPanel.js', 'src/core/game.js']) {
    assert.doesNotMatch(readFileSync(join(root, f), 'utf8'), sekarang, f);
  }
  // Epilog tidak mengulang kalimat itu.
  for (const id of ENDING_IDS) assert.doesNotMatch(buildEpilog({ ending: id, flags: {}, inti: 8, intiTotal: 8 }).paragraphs.join('\n'), sekarang);
  // Tidak ada urutan ending yang dijalankan sebelum keputusan: tidak ada teks ending di dialog atau ruangan.
  assert.doesNotMatch(JSON.stringify({ rooms: content.rooms, dialogues: content.dialogues }), /Kebenaran Terbuka|Keadilan Pahit|Hotel Menang|Ending Rahasia/);
});

test('penjaga: Bu Ratna adalah Maya hanya di Ending Rahasia (urutan rahasia dan epilog rahasia), tidak di mana pun lagi', () => {
  const semua = { ...content.sequences };
  const rahasia = ['akhir_ungkap_rahasia_naik', 'akhir_ungkap_rahasia_rekaman'];
  for (const id of rahasia) delete semua[id];
  const teks = semuaString([content.rooms, content.dialogues, content.notes, content.evidence, chapters, semua]).join('\n');
  for (const re of TERLARANG_RATNA_MAYA) assert.doesNotMatch(teks, re, String(re));
  // Epilog tiga ending lain, untuk semua variasi flag dan tuduhan, tidak memuatnya.
  const bendera = [
    {},
    { keputusan_bima: 'bawa_naik', bima_tahu_masa_lalu: true, twist3_pembebasan: true, keputusan_akhir: 'selamatkan_bima' },
    { keputusan_bima: 'cari_rekaman', bima_curiga: true, twist3_tuduhan: true, keputusan_akhir: 'sebar_bukti', ending_lemah: true },
    { keputusan_bima: 'cari_rekaman', keputusan_akhir: 'ungkap_masa_lalu', ungkap_gagal: true, keputusan_ingatan: 'simpan', twist3_tuduhan: true, m5_banding: true },
    { keputusan_bima: 'bawa_naik', keputusan_akhir: 'hapus_rekaman' },
  ];
  const tuduhan = [null, ...['arya', 'ratna', 'dimas', 'hadi'].flatMap((s) => ['lemah', 'sedang', 'kuat', 'rapuh'].map((k) => ({ suspect: s, strength: k, correct: s === 'arya' })))];
  for (const id of ENDING_IDS.filter((x) => x !== 'rahasia')) {
    for (const f of bendera) {
      for (const acc of tuduhan) {
        const ep = buildEpilog({ ending: id, flags: f, accusation: acc, suspectName: acc ? acc.suspect : '', inti: 5, intiTotal: 8 }).paragraphs.join('\n');
        for (const re of TERLARANG_RATNA_MAYA) assert.doesNotMatch(ep, re, `${id} ${String(re)}`);
      }
    }
  }
  // Di Ending Rahasia hal itu memang ada, jadi penjaganya sungguh menangkap sesuatu.
  assert.match(JSON.stringify(content.sequences.akhir_ungkap_rahasia_naik), /Namaku Maya Wijayakusuma/);
  assert.match(JSON.stringify(content.sequences.akhir_ungkap_rahasia_rekaman), /Ratna yang asli/);
});

test('penjaga: tanpa tanda pisah panjang atau pendek, tanpa standar rilis Ciptasa di layar ending dan data cerita, tanpa kata-kata kekerasan visual', () => {
  const periksa = [];
  for (const dir of ['story/bab6', 'data', 'src/ui', 'src/core', 'audio']) for (const f of readdirSync(join(root, dir))) if (f.endsWith('.js')) periksa.push([`${dir}/${f}`, readFileSync(join(root, dir, f), 'utf8')]);
  periksa.push(['teks cerita', semuaString([content.rooms, content.dialogues, content.sequences, content.notes, content.evidence]).join('\n')]);
  for (const id of ENDING_IDS) periksa.push([`epilog ${id}`, buildEpilog({ ending: id, flags: { keputusan_akhir: 'sebar_bukti', keputusan_bima: 'cari_rekaman' }, inti: 5, intiTotal: 8 }).paragraphs.join('\n')]);
  for (const [nama, t] of periksa) assert.equal(/[\u2013\u2014]/.test(t), false, nama);
  // Standar rilis (0.8.0) hidup di Pengaturan, kartu nama, dan kartu lokasi. Layar ending (tanpa form review dan tanpa
  // tombol Trakteer atau Ko-fi: donasi cukup di Pengaturan) dan data cerita Tahap B tidak menyentuhnya.
  for (const f of ['src/ui/endingPanel.js', 'data/epilog.js', 'data/ending.js', 'story/bab6/keputusan.js']) {
    assert.doesNotMatch(readFileSync(join(root, f), 'utf8'), /trakteer|ko-fi|nickname|nama panggilan|visitor|pencatat kunjungan|form review/i, f);
  }
  // Tanpa kejutan visual: tidak ada kata untuk monster, darah, atau jumpscare di teks cerita Tahap B.
  const tahapB = semuaString([content.dialogues.ratna_keputusan, Object.entries(content.sequences).filter(([k]) => k.startsWith('akhir_')).map(([, s]) => s)]).join('\n');
  assert.doesNotMatch(tahapB, /darah|monster|hantu muncul|jumpscare|jasad|mayat|membunuh Bima/i);
});

// ---------------------------------------------------------------------------------------------
// Coba keputusan lain, simpanan, daftar ending
// ---------------------------------------------------------------------------------------------

test('coba keputusan lain: kembali ke lobi sebelum menjawab, tuduhan terbuka lagi, daftar ending bertambah, dan simpanan v1 tidak berubah bentuk', () => {
  const ctx = jalankan(JALUR['rekaman+salin'], 'hapus_rekaman');
  const { game, storage } = ctx;
  periksaAkhirSah(ctx, 'hotel_menang');
  assert.equal(game.canRewindDecision(), true);
  const raw = JSON.parse(storage.getItem('k307:save'));
  assert.equal(raw.v, 1);
  assert.equal(raw.state.flags.ending_tercapai, true, 'simpanan aktif sudah mencatat ending');
  assert.deepEqual(Object.keys(raw.state).sort(), Object.keys(JSON.parse(readFileSync(join(fixtureDir, JALUR['rekaman+salin']), 'utf8')).state).sort());

  assert.equal(game.rewindDecision().ok, true);
  assert.equal(game.state.roomId, 'lobi');
  assert.equal(game.state.time, '07.52');
  for (const k of ['keputusan_akhir', 'ending', 'ending_tercapai', 'akhir_pintu', 'rekaman_dihapus', 'ending_inti']) assert.equal(game.flag(k), undefined, k);
  assert.equal(game.flag('akhir_dimulai'), true);
  assert.equal(game.flag('keputusan_bima'), 'cari_rekaman');
  assert.equal(game.accusationView(game.content.mysteries[0]).locked, false, 'tuduhan bisa diubah lagi');
  assert.equal(game.busy, false);
  assert.equal(game.dialogue, null);
  assert.ok(game.roomView().hotspots.some((h) => h.id === 'h_ratna_lobi'));
  assert.deepEqual(game.store.readEndings(), ['hotel_menang'], 'ending yang sudah ditemukan tetap tercatat');
  // Simpanan aktif mengikuti salinan itu, jadi memuat ulang tidak membawa kembali ke layar ending.
  assert.equal(JSON.parse(storage.getItem('k307:save')).state.flags.keputusan_akhir, undefined);

  // Mengubah tuduhan, lalu memilih keputusan lain.
  assert.equal(game.accuse('maya', { suspect: 'ratna', evidence: ['ev_buku_tamu', 'ev_pelat_nama', 'ev_berkas_polisi'] }).ok, true);
  game.interact('h_ratna_lobi');
  putuskan(ctx, 'sebar_bukti');
  assert.equal(game.flag('ending'), 'keadilan_pahit');
  assert.deepEqual(game.store.readEndings().sort(), ['hotel_menang', 'keadilan_pahit']);
  const v2 = ending(ctx).at(-1);
  assert.equal(v2.endings.filter((e) => e.found).length, 2);
  assert.match(v2.paragraphs.join('\n'), /Kamu menuduh Bu Ratna sebagai pembunuh Maya/, 'tuduhan yang diubah ikut ke epilog');
  assert.equal(ctx.bus.errors.length, 0);

  // Salinan sebelum keputusan dihapus: tombol tidak lagi tersedia dan rewind gagal dengan rapi.
  storage.removeItem('k307:rewind');
  assert.equal(game.canRewindDecision(), false);
  assert.equal(game.rewindDecision().ok, false);
});

test('memuat simpanan yang sudah mencapai ending menampilkan layar ending lagi tanpa mencatat ulang, dan permainan baru membersihkan salinan', () => {
  const ctx = jalankan(JALUR['naik+salin'], 'selamatkan_bima');
  periksaAkhirSah(ctx, 'kebenaran_terbuka');
  const b = makeGame({ storage: ctx.storage });
  assert.equal(b.game.loadGame().ok, true);
  const v = b.ofType('ending:reached');
  assert.equal(v.length, 1);
  assert.equal(v[0].restored, true);
  assert.equal(v[0].id, 'kebenaran_terbuka');
  assert.equal(v[0].canRewind, true);
  assert.deepEqual(v[0].paragraphs, ending(ctx)[0].paragraphs);
  assert.deepEqual(b.game.store.readEndings(), ['kebenaran_terbuka']);
  // Mulai baru menghapus salinan keputusan, tetapi daftar ending tetap (tersimpan terpisah dari simpanan).
  b.game.newGame();
  assert.equal(b.game.canRewindDecision(), false);
  assert.deepEqual(b.game.store.readEndings(), ['kebenaran_terbuka']);
  // Hapus simpanan (Pengaturan) tidak menghapus daftar ending maupun menyisakan salinan lama.
  b.game.deleteSave();
  assert.deepEqual(b.game.store.readEndings(), ['kebenaran_terbuka']);
  assert.equal(b.game.canRewindDecision(), false);
});

test('keputusan akhir hanya sekali: mengulang decide tidak mengubah ending dan tidak menimpa salinan', () => {
  const ctx = loadFixture(JALUR['naik+salin']);
  bukaKeputusan(ctx);
  const { game } = ctx;
  assert.equal(game.decide('hapus_rekaman'), true);
  const salinan = ctx.storage.getItem('k307:rewind');
  assert.equal(game.decide('selamatkan_bima'), false);
  assert.equal(game.flag('keputusan_akhir'), 'hapus_rekaman');
  assert.equal(game.flag('ending'), 'hotel_menang');
  assert.equal(ctx.storage.getItem('k307:rewind'), salinan);
  assert.throws(() => game.decide('lari'), /tidak dikenal/);
});

test('melewati adegan: efek sebelum pintu dirampungkan seketika, adegan pintu tetap utuh (hening total dan suara Maya tidak terlewat)', () => {
  const ctx = loadFixture(JALUR['naik+salin']);
  bukaKeputusan(ctx);
  const { game } = ctx;
  playDialogue(game, [PILIHAN.hapus_rekaman]);
  assert.equal(game.busy, true);
  assert.equal(game.skipSequence(), true);
  // Kaset sudah "dihapus" dan pintu terbuka secara keadaan, tetapi adegan pintu belum selesai dan tidak bisa dilewati lagi.
  assert.equal(game.flag('rekaman_dihapus'), true);
  assert.equal(game.flag('akhir_pintu'), true);
  assert.equal(game.busy, true);
  assert.equal(game.skipSequence(), false, 'adegan pintu tidak bisa dilewati');
  assert.ok(!game.flag('ending_tercapai'));
  assert.ok(!audioIds(ctx).includes('pita_berputar_mundur'), 'bunyi yang dilewati tidak diputar');
  ctx.sched.advance(60000);
  periksaAkhirSah(ctx, 'hotel_menang');
  assert.equal(ctx.ofType('busy').at(-1).busy, false);
  // Melewati di akhir cerita tidak ada lagi yang dilewati: urutan "keputusan kembali" lain sudah dicakup di atas.
});

// ---------------------------------------------------------------------------------------------
// Epilog (fungsi murni)
// ---------------------------------------------------------------------------------------------

test('epilog: tuduhan terakhir dan bacaan Twist 3 mengubah isi, tuduhan salah ada akibatnya, dan Bima hilang tidak digambarkan ikut tahu', () => {
  const dasar = { keputusan_akhir: 'sebar_bukti', keputusan_bima: 'bawa_naik' };
  const ep = (ending, flags, acc = null) => buildEpilog({ ending, flags: { ...dasar, ...flags }, accusation: acc, suspectName: acc ? { arya: 'Pak Arya', ratna: 'Bu Ratna', dimas: 'Dimas', hadi: 'Pak Hadi' }[acc.suspect] : '', inti: 7, intiTotal: 8 });
  const teks = (o) => o.paragraphs.join('\n');

  // Tuduhan: Pak Arya (benar) per kekuatan, lalu tersangka keliru.
  const kekuatan = Object.fromEntries(['kuat', 'sedang', 'lemah', 'rapuh'].map((k) => [k, teks(ep('kebenaran_terbuka', {}, { suspect: 'arya', strength: k, correct: true }))]));
  assert.equal(new Set(Object.values(kekuatan)).size, 4, 'tiap kekuatan punya paragraf berbeda');
  assert.match(kekuatan.rapuh, /diduga/);
  assert.match(kekuatan.kuat, /namanya tertulis sebagai pelaku/);
  for (const [s, re] of [['ratna', /Kamu menuduh Bu Ratna/], ['dimas', /Kamu menuduh Dimas/], ['hadi', /Kamu menuduh Pak Hadi/]]) {
    const t = teks(ep('kebenaran_terbuka', {}, { suspect: s, strength: 'kuat', correct: false }));
    assert.match(t, re, s);
    assert.doesNotMatch(t, /namanya tertulis sebagai pelaku/);
  }
  assert.match(teks(ep('kebenaran_terbuka', {}, null)), /Kamu tidak pernah menuduh siapa pun secara resmi/);
  // Hotel Menang: tuduhan tidak pernah keluar dari Catatan Kasus.
  assert.match(teks(ep('hotel_menang', { keputusan_akhir: 'hapus_rekaman' }, { suspect: 'dimas', strength: 'lemah', correct: false })), /tidak pernah keluar dari sana/);
  assert.match(teks(ep('hotel_menang', { keputusan_akhir: 'hapus_rekaman' }, { suspect: 'arya', strength: 'kuat', correct: true })), /Tidak ada pengadilan yang pernah membukanya/);
  // Ending Rahasia: menuduh Bu Ratna terbaca ganjil.
  assert.match(teks(ep('rahasia', { keputusan_akhir: 'ungkap_masa_lalu' }, { suspect: 'ratna', strength: 'sedang', correct: false })), /betapa ganjilnya/);

  // Twist 3: pembebasan, hanya tuduhan, dan tuduhan tanpa perbandingan.
  assert.match(teks(ep('kebenaran_terbuka', { twist3_pembebasan: true })), /bukan salahmu/);
  const hanyaTuduhan = teks(ep('kebenaran_terbuka', { twist3_tuduhan: true }));
  assert.match(hanyaTuduhan, /tidak pernah membandingkannya/);
  assert.match(hanyaTuduhan, /tidak pernah dijawab/);
  assert.match(teks(ep('kebenaran_terbuka', { twist3_tuduhan: true, m5_banding: true })), /kedua kaset/);
  assert.doesNotMatch(teks(ep('kebenaran_terbuka', { twist3_tuduhan: true, twist3_pembebasan: true })), /tidak pernah dijawab/);

  // Bima: tahu masa lalu, curiga, belajar dari lobi, atau tidak ada karena hilang.
  assert.match(teks(ep('kebenaran_terbuka', { bima_tahu_masa_lalu: true })), /Bima tahu siapa yang membuka pintu itu/);
  assert.match(teks(ep('kebenaran_terbuka', { bima_curiga: true })), /Bima tidak pernah menanyakan/);
  assert.match(teks(ep('rahasia', { keputusan_akhir: 'ungkap_masa_lalu', keputusan_ingatan: 'simpan', bima_tahu_masa_lalu: true })), /dari mulutmu sendiri, di lobi/);
  const hilang = teks(ep('keadilan_pahit', { keputusan_bima: 'cari_rekaman', bima_curiga: true }));
  assert.match(hilang, /Bima hilang dengan satu pertanyaan/);
  assert.doesNotMatch(hilang, /duduk di sampingmu/);

  // Ringkasan: bukti inti, tuduhan terakhir, dan nasib Bima.
  const r = ep('keadilan_pahit', { keputusan_bima: 'cari_rekaman' }, { suspect: 'arya', strength: 'kuat', correct: true });
  assert.deepEqual(r.summary.map((x) => x.label), ['Keputusan', 'Bukti inti Terverifikasi', 'Tuduhan terakhir', 'Nasib Bima']);
  assert.equal(r.summary[0].value, 'Menyebarkan bukti');
  assert.equal(r.summary[1].value, '7 dari 8');
  assert.match(r.summary[2].value, /Pak Arya, bukti kuat, sesuai kebenaran/);
  assert.match(r.summary[3].value, /hilang lagi/);
  assert.equal(ep('kebenaran_terbuka', {}).summary[3].value, 'selamat');
  assert.deepEqual(buildEpilog({ ending: 'tidak_ada' }), { paragraphs: [], summary: [] });
});

test('epilog: tiap ending punya inti sendiri, varian jalur Bima dan bukti lemah, dan tidak ada paragraf kosong atau duplikat', () => {
  const inti = (ending, flags) => buildEpilog({ ending, flags, inti: 6, intiTotal: 8 }).paragraphs;
  const semuaInti = {
    kebenaran_terbuka: [inti('kebenaran_terbuka', { keputusan_bima: 'bawa_naik', keputusan_akhir: 'selamatkan_bima' }), inti('kebenaran_terbuka', { keputusan_bima: 'cari_rekaman', keputusan_akhir: 'sebar_bukti' })],
    keadilan_pahit: [inti('keadilan_pahit', { keputusan_bima: 'cari_rekaman', keputusan_akhir: 'sebar_bukti' }), inti('keadilan_pahit', { keputusan_bima: 'cari_rekaman', keputusan_akhir: 'sebar_bukti', ending_lemah: true })],
    hotel_menang: [inti('hotel_menang', { keputusan_bima: 'bawa_naik', keputusan_akhir: 'hapus_rekaman' }), inti('hotel_menang', { keputusan_bima: 'bawa_naik', keputusan_akhir: 'selamatkan_bima', ending_lemah: true, ending_inti: 2 })],
    rahasia: [inti('rahasia', { keputusan_bima: 'bawa_naik', keputusan_akhir: 'ungkap_masa_lalu' })],
  };
  for (const [id, varian] of Object.entries(semuaInti)) {
    for (const ps of varian) {
      assert.ok(ps.length >= 4 && ps.length <= 9, `${id}: ${ps.length} paragraf`);
      assert.equal(new Set(ps).size, ps.length, `${id}: tanpa paragraf duplikat`);
      for (const p of ps) assert.ok(p.trim().length > 20, `${id}: paragraf tidak kosong`);
    }
    if (varian.length > 1) assert.notDeepEqual(varian[0], varian[1], `${id}: varian berbeda`);
  }
  assert.match(semuaInti.hotel_menang[0].join('\n'), /Rekamannya sudah tidak ada/);
  assert.match(semuaInti.hotel_menang[1].join('\n'), /2 bukti inti/);
  assert.match(semuaInti.hotel_menang[1].join('\n'), /tidak cukup/);
  assert.match(semuaInti.hotel_menang[0].join('\n'), /Dimas sudah menulisnya/);
  assert.match(semuaInti.keadilan_pahit[0].join('\n'), /Hotel Aruna ditutup/);
  assert.match(semuaInti.kebenaran_terbuka[0].join('\n'), /jaringan Pak Arya tidak habis/);
});

// ---------------------------------------------------------------------------------------------
// Pemetaan ending, tata letak lobi, dan gambar
// ---------------------------------------------------------------------------------------------

test('pemetaan keputusan ke ending (keputusan 56): semua kombinasi bukti kuat dan lemah, Bima aman atau tidak, lima bukti lengkap atau tidak', () => {
  const kuat = Object.fromEntries(BUKTI_INTI.map((id) => [id, 'terverifikasi']));
  const lemah = {};
  const lima = { ev_tulisan_ratna: 'terverifikasi', ev_bekas_luka: 'terverifikasi', ev_buku_besar: 'terverifikasi', ev_suara_ratna_sekarang: 'terverifikasi', ev_ucapan_hadi: 'terverifikasi' };
  const f = (keputusan_akhir, keputusan_bima, status) => endingFor({ keputusan_akhir, keputusan_bima, status });
  for (const bima of ['bawa_naik', 'cari_rekaman']) {
    assert.equal(f('hapus_rekaman', bima, kuat), 'hotel_menang');
    assert.equal(f('hapus_rekaman', bima, lemah), 'hotel_menang');
    assert.equal(f('selamatkan_bima', bima, kuat), 'kebenaran_terbuka');
    assert.equal(f('selamatkan_bima', bima, lemah), 'hotel_menang');
    assert.equal(f('ungkap_masa_lalu', bima, { ...kuat, ...lima }), 'rahasia');
    assert.equal(f('ungkap_masa_lalu', bima, { ...kuat, ev_bekas_luka: 'palsu' }), bima === 'bawa_naik' ? 'kebenaran_terbuka' : 'keadilan_pahit');
  }
  assert.equal(f('sebar_bukti', 'bawa_naik', kuat), 'kebenaran_terbuka');
  assert.equal(f('sebar_bukti', 'bawa_naik', lemah), 'hotel_menang');
  assert.equal(f('sebar_bukti', 'cari_rekaman', kuat), 'keadilan_pahit');
  assert.equal(f('sebar_bukti', 'cari_rekaman', lemah), 'keadilan_pahit');
  assert.equal(f('lari', 'bawa_naik', kuat), null);
});

test('lobi: hotspot Bu Ratna tidak bertumpuk dengan hotspot lain, dan pintu depan terbuka tergambar per ending', () => {
  const ctx = loadFixture(JALUR['naik+salin']);
  bukaKeputusan(ctx);
  const hs = ctx.game.roomView().hotspots;
  assert.ok(hs.some((h) => h.id === 'h_ratna_lobi'));
  const kotak = (h) => ({ l: h.x - h.w / 2, r: h.x + h.w / 2, t: h.y - h.h / 2, b: h.y + h.h / 2 });
  for (const h of hs) {
    const b = kotak(h);
    assert.ok(b.l >= -1 && b.r <= 101 && b.t >= -1 && b.b <= 101, h.id);
  }
  for (let i = 0; i < hs.length; i++) {
    for (let j = i + 1; j < hs.length; j++) {
      const a = kotak(hs[i]);
      const c = kotak(hs[j]);
      const lebar = Math.min(a.r, c.r) - Math.max(a.l, c.l);
      const tinggi = Math.min(a.b, c.b) - Math.max(a.t, c.t);
      assert.equal(lebar > 0.5 && tinggi > 0.5, false, `${hs[i].id} dan ${hs[j].id}`);
    }
  }
  // Keadaan menunggu: Bu Ratna berdiri, pintu masih dirantai.
  const menunggu = ctx.game.roomView().artState;
  assert.equal(menunggu.finale, true);
  assert.equal(menunggu.frontDoor, true);
  assert.match(renderArt('lobi', menunggu), /key|<circle cx="104\.6"/);
  assert.ok(hs.some((h) => h.id === 'h_pintu_depan'), 'pintu depan masih terkunci selama Bu Ratna menunggu');

  const svg = Object.fromEntries(ENDING_IDS.map((id) => [id, renderEndingArt(id)]));
  for (const [id, s] of Object.entries(svg)) {
    assert.match(s, /^<svg /);
    assert.doesNotMatch(s, /style=|NaN|undefined|[\u2013\u2014]/, id);
  }
  assert.match(svg.keadilan_pahit, /stroke="#e6c25a" stroke-width="1.3"/, 'pita polisi');
  assert.doesNotMatch(svg.kebenaran_terbuka, /stroke="#e6c25a" stroke-width="1.3"/);
  assert.match(svg.hotel_menang, /fill="#5a3a2a"/, 'koper tamu baru');
  assert.doesNotMatch(svg.rahasia, /fill="#5a3a2a"/);
  assert.match(svg.rahasia, /stroke="#ecd0bd"/, 'garis bekas luka');
  assert.doesNotMatch(svg.hotel_menang, /stroke="#ecd0bd"/);
  assert.equal(new Set(Object.values(svg)).size, 4, 'empat gambar berbeda');
});

test('catatan dan tujuan Tahap B: catatan terdaftar, tujuan o_temui_ratna, dan model penolakan tuduhan terkunci', () => {
  assert.ok(content.notes.note_ratna_menunggu && content.notes.note_tangga_darurat);
  const ctx = loadFixture(JALUR['naik+salin']);
  bukaKeputusan(ctx);
  assert.ok(ctx.game.state.casebook.entries.some((e) => e.ref === 'note_ratna_menunggu'));
  playDialogue(ctx.game, ['Ke mana Dimas pergi?', 'Saya bisa memecahkan kaca', 'Beri saya waktu']);
  assert.ok(ctx.game.state.casebook.entries.some((e) => e.ref === 'note_tangga_darurat'));
  assert.equal(ctx.game.objective().id, 'o_temui_ratna');
  playDialogue(ctx.game.interact('h_ratna_lobi').ok ? ctx.game : ctx.game, [PILIHAN.hapus_rekaman]);
  ctx.sched.advance(300000);
  assert.equal(ctx.game.objective(), null, 'tujuan selesai sesudah keputusan');
  assert.ok(!ctx.game.roomView().hotspots.some((h) => h.id === 'h_pintu_depan'), 'pintu sudah terbuka: hotspot "terkunci dari luar" hilang');
});

test('bab 6 tidak lagi "bagian pertama" dan SAVE_VERSION tidak berubah oleh Tahap B', () => {
  assert.equal(chapters[5].partial, undefined);
  assert.equal(SAVE_VERSION, 1);
});
