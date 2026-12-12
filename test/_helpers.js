/*
 * Pembantu tes (bukan tes). Berada di folder test/ jadi ikut dijalankan `node --test`, tetapi tidak
 * berisi tes sehingga tidak melakukan apa-apa.
 */
import { Game } from '../src/core/game.js';
import { createBus } from '../src/core/eventBus.js';
import { createRng } from '../src/core/rng.js';
import { createMemoryStorage } from '../src/core/save.js';
import { content } from '../story/index.js';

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
