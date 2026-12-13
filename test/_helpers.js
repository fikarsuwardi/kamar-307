/*
 * Pembantu tes (bukan tes). Berada di folder test/ jadi ikut dijalankan `node --test`, tetapi tidak
 * berisi tes sehingga tidak melakukan apa-apa.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Game } from '../src/core/game.js';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { createMemoryStorage } from '../src/core/save.js';
import { content } from '../story/index.js';
import { PELAT } from '../data/pelat.js';

// Penjadwal palsu: waktu maju hanya saat advance() dipanggil.
export function fakeScheduler() {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  return {
    set(fn, ms) {
      const id = ++nextId;
      timers.set(id, { id, at: now + ms, fn });
      return id;
    },
    clear(id) {
      timers.delete(id);
    },
    advance(ms) {
      const target = now + ms;
      for (;;) {
        const due = [...timers.values()].filter((t) => t.at <= target).sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!due) break;
        timers.delete(due.id);
        now = due.at;
        due.fn();
      }
      now = target;
    },
    pending: () => timers.size,
    now: () => now,
  };
}

export function makeGame({ storage = createMemoryStorage(), seed = 7 } = {}) {
  const bus = createBus();
  const sched = fakeScheduler();
  const game = new Game({ content, storage, bus, rng: createRng(seed), scheduler: sched, now: () => 1234567 });
  const events = [];
  bus.onAny((type, payload) => events.push({ type, payload }));
  return { game, bus, sched, storage, events, ofType: (t) => events.filter((e) => e.type === t).map((e) => e.payload) };
}

// Menjalankan dialog sampai selesai dengan memilih opsi menurut teks (potongan teks cukup).
export function playDialogue(game, picks) {
  let guard = 0;
  while (game.dialogue && guard++ < 200) {
    const v = game.dialogueView();
    if (v.kind === 'line') {
      game.advanceDialogue();
      continue;
    }
    const pick = picks.shift();
    if (pick === undefined) throw new Error('Dialog meminta pilihan tetapi daftar pilihan habis: ' + v.options.map((o) => o.text).join(' | '));
    const opt = v.options.find((o) => o.text.includes(pick));
    if (!opt) throw new Error(`Opsi "${pick}" tidak ada di: ` + v.options.map((o) => o.text).join(' | '));
    game.chooseOption(opt.index);
  }
}

// ---------- Simpanan sungguhan dan jalur Bab 3 (dipakai bab3.flow dan bab3.compat) ----------
const fixtureDir = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');

// Memuat simpanan v1 sungguhan dari test/fixtures lewat jalur muat yang sama dengan game.
export function loadFixture(name) {
  const raw = readFileSync(join(fixtureDir, name), 'utf8');
  const storage = createMemoryStorage();
  storage.setItem('k307:save', raw);
  const ctx = makeGame({ storage });
  const res = ctx.game.loadGame();
  return { ...ctx, res, saved: JSON.parse(raw) };
}

// Urutan paku yang benar (id hotspot), dibaca dari data pelat.
export const URUTAN_PAKU = [...PELAT].sort((a, b) => a.urut - b.urut).map((p) => `h_paku_${p.id}`);

// Dari awal Bab 3 sampai dinding terbuka, hanya lewat interaksi yang dipakai UI.
export function bukaDinding({ game, sched }) {
  game.interact('h_dinding');
  for (const id of URUTAN_PAKU) game.interact(id);
  sched.advance(7000);
}

// Periksa seisi ruang rekam sampai Bu Ratna datang. Tidak mengambil keputusan.
export function periksaRuangRekam({ game }) {
  game.interact('h_dinding');
  for (const id of ['h_mikrofon', 'h_rak_kaset', 'h_foto', 'h_meja_kerja', 'h_buku_catatan', 'h_laci_berkas']) game.interact(id);
  game.interact('h_keluar_rekam');
}

// Bab 3 sampai tuntas. `salin`: true = simpan dan salin sendiri, false = serahkan ke Bu Ratna.
// Dipanggil setelah game berada di akhir Bab 2 (pendingChapter = Bab 3) atau sudah di Bab 3.
export function mainkanBab3(ctx, { salin }) {
  const { game, sched } = ctx;
  if (game.state.chapter < 3) game.beginNextChapter();
  bukaDinding(ctx);
  periksaRuangRekam(ctx);
  playDialogue(game, ['Siapa yang membangun', 'Apa yang Anda inginkan', salin ? 'menyimpannya sendiri' : 'Simpan semuanya']);
  sched.advance(20000);
  game.compareEvidence('ev_ruang_rekam', 'ev_catatan_maya');
  game.compareEvidence('ev_ruang_rekam', 'ev_foto_maya_nara');
  game.compareEvidence('ev_surat_izin_ruang', 'ev_catatan_maya');
  game.placeOnTimeline('t_maya_bangun');
  for (let i = 0; i < 8; i++) game.moveOnTimeline('t_maya_bangun', -1);
}
