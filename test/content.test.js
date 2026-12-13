import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { content } from '../story/index.js';
import { validateContent } from '../src/core/validate.js';
import { AUDIO_EVENT_IDS } from '../audio/events.js';
import { MYSTERIES } from '../data/mysteries.js';
import { createRegistry, STATUS } from '../src/core/evidence.js';
import { RELEASE, featureOn } from '../data/release.js';
import { bab1Evidence } from '../story/bab1/evidence.js';
import { bab2Evidence } from '../story/bab2/evidence.js';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');

test('seluruh konten cerita sah dan semua rujukan silang ada', () => {
  const errors = validateContent(content, { audioEventIds: AUDIO_EVENT_IDS });
  assert.deepEqual(errors, []);
});

test('validator benar-benar menangkap kerusakan (bukan lolos karena longgar)', () => {
  const broken = structuredClone(content);
  broken.rooms.lobi.hotspots[0].on[2].do = [{ goto: 'ruang_hilang' }, { evidence: 'ev_hantu' }, { say: 'dialog_hilang' }];
  broken.chapters[1].label = 'Bab 2 Tiga Belas Menit';
  broken.dialogues.dimas_lagi.nodes.yatim = { lines: [{ who: 'orang_asing', text: 'Halo.' }] };
  broken.notes.note_prosedur_sebelas.text += ' \u2014 salah';
  const msg = validateContent(broken, { audioEventIds: AUDIO_EVENT_IDS }).join('\n');
  assert.match(msg, /ruangan tidak ada \(ruang_hilang\)/);
  assert.match(msg, /bukti tidak ada \(ev_hantu\)/);
  assert.match(msg, /dialog tidak ada \(dialog_hilang\)/);
  assert.match(msg, /judul harus memakai titik dua/);
  assert.match(msg, /node tidak terjangkau \(yatim\)/);
  assert.match(msg, /pembicara tidak dikenal \(orang_asing\)/);
  assert.match(msg, /em dash atau en dash/);
});

test('enam bab: judul bertitik dua, semuanya bisa dimainkan (Bab 6 baru bagian pertama), tiap bab punya empat unsur wajib', () => {
  assert.equal(content.chapters.length, 6);
  assert.deepEqual(content.chapters.map((c) => c.label), [
    'Bab 1: Check-in',
    'Bab 2: Tiga Belas Menit',
    'Bab 3: Dinding yang Berbicara',
    'Bab 4: Tamu yang Tidak Pernah Keluar',
    'Bab 5: Malam Ketujuh',
    'Bab 6: Check-out',
  ]);
  assert.deepEqual(content.chapters.map((c) => c.playable), [true, true, true, true, true, true]);
  const ids = new Set(MYSTERIES.map((m) => m.id));
  for (const c of content.chapters) {
    assert.ok(c.mystery.length >= 1 && c.mystery.every((m) => ids.has(m)), `Bab ${c.n} mengarah ke misteri`);
    for (const f of ['discovery', 'audioEvent', 'decision', 'hotelChange']) assert.ok(c[f], `Bab ${c.n}.${f}`);
  }
});

test('empat misteri inti persis seperti brief', () => {
  assert.deepEqual(
    MYSTERIES.map((m) => m.question),
    [
      'Siapa yang membunuh Maya Wijayakusuma?',
      'Mengapa tujuh tamu menghilang?',
      'Apa yang sebenarnya terjadi pada Bima?',
      'Apa peran Nara di masa lalu Hotel Aruna?',
    ],
  );
});

test('bukti Bab 1 menampilkan keempat tingkat reliabilitas dan setiap bukti dari sumber berbeda', () => {
  const reg = createRegistry(content.evidence);
  assert.deepEqual(reg.validate(), []);
  const sources = bab1Evidence.map((e) => e.source);
  assert.equal(new Set(sources).size, sources.length, 'tiap bukti dari sumber yang berbeda');
  assert.equal(bab1Evidence.filter((e) => e.nature === 'fake').length, 1);
  assert.equal(bab1Evidence.filter((e) => e.taint).length, 1);
  assert.ok(bab1Evidence.length <= 5);
  assert.equal(Object.values(STATUS).length, 4);
});

test('bukti Bab 2: ada jebakan yang bisa dibongkar, ada yang bisa diverifikasi, rekaman tunggal tidak stabil', () => {
  const byId = Object.fromEntries(bab2Evidence.map((e) => [e.id, e]));
  assert.deepEqual(Object.keys(byId).sort(), ['ev_buku_tamu', 'ev_kertas_lukisan', 'ev_rekaman_pertama', 'ev_suara_berubah', 'ev_transkrip_rekaman', 'ev_ujung_pita']);
  // Jebakan: palsu, harus punya pertentangan dengan bukti yang kredibel dan alasan tertulis.
  const trap = byId.ev_transkrip_rekaman;
  assert.equal(trap.nature, 'fake');
  assert.ok(trap.fakeReason);
  assert.ok(trap.links.some((l) => l.type === 'contradicts' && !byId[l.to]?.nature && !byId[l.to]?.taint));
  // Satu bukti terkontaminasi (hanya telinga Nara).
  assert.ok(byId.ev_suara_berubah.taint.reason);
  // Rekaman pertama: satu rekaman saja, jadi Tidak stabil dengan alasan tertulis.
  assert.ok(byId.ev_rekaman_pertama.unstableReason);
  // Verifikasi buku tamu butuh dua sumber independen: berkas polisi dan kertas dari lukisan.
  const reg = createRegistry(content.evidence);
  assert.deepEqual(reg.validate(), []);
  const supporters = byId.ev_buku_tamu.links.filter((l) => l.type === 'supports').map((l) => l.to);
  const groups = new Set(supporters.map((id) => reg.get(id).source));
  assert.ok(groups.size >= 2, 'dua kelompok sumber berbeda');
  assert.ok(!groups.has(byId.ev_buku_tamu.source));
  // Kelompok sumber yang sama hanya boleh dibagi oleh bukti dari kaset yang sama secara fisik (disengaja): tiga dari
  // arsip (kaset_arsip) dan kaset M.W. 5 rusak yang diambil di Bab 5 lalu diputar di Bab 6 (salinan_jaringan).
  const counts = {};
  for (const e of content.evidence) counts[e.source] = (counts[e.source] || 0) + 1;
  const shared = Object.entries(counts).filter(([, n]) => n > 1);
  assert.deepEqual(shared, [['kaset_arsip', 3], ['salinan_jaringan', 2]]);
});

test('standar rilis Ciptasa: semua fitur mati dan tidak ada permintaan jaringan keluar di tahap fondasi', () => {
  assert.equal(RELEASE.enabled, false);
  for (const name of Object.keys(RELEASE.features)) assert.equal(featureOn(name), false, name);
  assert.deepEqual(RELEASE.liveHosts, []);
  assert.equal(RELEASE.links.trakteer, 'https://trakteer.id/fikarsuwardi/tip');
  assert.equal(RELEASE.links.kofi, 'https://ko-fi.com/freebenchtools/tip/');
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.match(html, /connect-src 'self'/);
  assert.doesNotMatch(html, /https?:\/\/(?!trakteer|ko-fi)/, 'index.html tidak memuat sumber luar');
});

// Pemeriksa seluruh proyek untuk tanda pisah panjang dan pendek (aturan tetap pemilik).
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

test('tidak ada em dash atau en dash di file teks mana pun di proyek', () => {
  const textExt = new Set(['.js', '.mjs', '.json', '.md', '.html', '.css', '.txt', '.gitignore', '']);
  const bad = [];
  for (const file of walk(root)) {
    if (!textExt.has(extname(file))) continue;
    const text = readFileSync(file, 'utf8');
    if (/[\u2013\u2014]/.test(text)) bad.push(file.replace(root + '/', ''));
  }
  assert.deepEqual(bad, []);
});
