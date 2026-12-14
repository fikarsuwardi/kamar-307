/*
 * Game: perakit semua sistem logika (tanpa DOM, tanpa Web Audio).
 *
 * UI dan mesin audio hanya berbicara dengan Game lewat metode publik dan event bus:
 *   Game -> bus: 'game:new' 'game:loaded' 'game:stop' 'chapter:enter' 'chapter:complete' 'room:enter'
 *                'narrate' 'toast' 'time:changed' 'flag:set' 'objective:changed' 'busy'
 *                'dialogue:start' 'dialogue:update' 'dialogue:end' 'sequence:skipped'
 *                'casebook:timeline'
 *                'evidence:added' 'evidence:status' 'evidence:compared' 'evidence:important'
 *                'casebook:entry' 'casebook:conclusion' 'casebook:accusation' 'casebook:review'
 *                'audio:event' ({ id })   <- jalur logika ke direktur audio
 *                'state:changed'          <- sinyal kasar "gambar ulang"
 *
 * Penjadwal (setTimeout) dan waktu disuntikkan supaya urutan berwaktu bisa diuji tanpa menunggu.
 */
import { createBus } from './eventBus.js';
import { createRng } from './rng.js';
import { check } from './conditions.js';
import { effectKind } from './effects.js';
import { createState } from './state.js';
import * as Ev from './evidence.js';
import * as Cb from './casebook.js';
import { createDialogueRunner } from './dialogue.js';
import { resolveRoom, hotspotAction, enterEffects } from './scene.js';
import { currentObjective, isChapterComplete, chapterLabel, chapterOverview, chapterDef } from './progress.js';
import { createSaveStore } from './save.js';
import { ENDING, ENDING_IDS, KEPUTUSAN_AKHIR, KEPUTUSAN_LABEL, BUKTI_INTI, MIN_BUKTI_INTI, endingFor, hitungBuktiInti } from '../../data/ending.js';
import { buildEpilog } from '../../data/epilog.js';

const LOG_LIMIT = 40;

export function realScheduler() {
  return {
    set: (fn, ms) => setTimeout(fn, ms),
    clear: (id) => clearTimeout(id),
  };
}

export class Game {
  constructor({ content, storage = null, bus = createBus(), rng = createRng(), scheduler = realScheduler(), now = () => Date.now() }) {
    this.content = content;
    this.bus = bus;
    this.rng = rng;
    this.scheduler = scheduler;
    this.registry = Ev.createRegistry(content.evidence);
    this.store = createSaveStore(storage, content, this.registry, now);
    this.state = createState(content);
    this.dialogue = null; // runner dialog yang aktif
    this.sequence = null; // urutan berwaktu yang aktif
    this.busy = false;
    this.started = false;
    this.log = [];
    this.depth = 0;
    this.lastObjectiveId = undefined;
    this.api = {
      flag: (k) => this.state.flags[k],
      has: (id) => Ev.isHeld(this.state.evidence, id),
      status: (id) => this.state.evidence.status[id],
      chapter: () => this.state.chapter,
      visited: (id) => Boolean(this.state.visited[id]),
      seen: (k) => Boolean(this.state.seen[k]),
      important: (id) => Boolean(this.state.evidence.important[id]),
      room: () => this.state.roomId,
      timeline: () => this.checkTimeline(),
    };
  }

  // ---------- Dasar ----------

  check(cond) {
    return check(cond, this.api);
  }

  flag(key) {
    return this.state.flags[key];
  }

  setFlag(key, value = true) {
    this.state.flags[key] = value;
    this.bus.emit('flag:set', { key, value });
  }

  emitAudio(id) {
    this.bus.emit('audio:event', { id });
  }

  toast(text, kind = 'info') {
    this.bus.emit('toast', { text, kind });
  }

  narrate(text, kind = 'aksi') {
    const line = { text, kind };
    this.log.push(line);
    if (this.log.length > LOG_LIMIT) this.log.shift();
    this.bus.emit('narrate', line);
  }

  setTime(time) {
    this.state.time = time;
    this.bus.emit('time:changed', { time });
  }

  // ---------- Efek ----------

  apply(effects) {
    this.depth += 1;
    try {
      for (const e of [].concat(effects || [])) this.applyOne(e);
    } finally {
      this.depth -= 1;
    }
    if (this.depth === 0) this.afterChange();
  }

  applyOne(e) {
    if (e.when !== undefined && !this.check(e.when)) return;
    const kind = effectKind(e);
    switch (kind) {
      case 'set':
        return this.setFlag(e.set, 'to' in e ? e.to : true);
      case 'clear':
        delete this.state.flags[e.clear];
        return this.bus.emit('flag:set', { key: e.clear, value: undefined });
      case 'inc':
        return this.setFlag(e.inc, (Number(this.state.flags[e.inc]) || 0) + (e.by ?? 1));
      case 'evidence':
        return void this.addEvidence(e.evidence);
      case 'note':
        return void this.addNote(e.note);
      case 'goto':
        return this.goTo(e.goto);
      case 'chapter':
        return this.enterChapter(e.chapter);
      case 'audio':
        return this.emitAudio(e.audio);
      case 'say':
        return this.startDialogue(e.say);
      case 'narrate':
        return this.narrate(e.narrate, e.kind);
      case 'time':
        return this.setTime(e.time);
      case 'sequence':
        return this.startSequence(e.sequence);
      case 'decide':
        return this.decide(e.decide);
      case 'ending':
        return this.showEnding();
      default:
        throw new Error('Efek tidak dikenal: ' + JSON.stringify(e));
    }
  }

  // Dipanggil setelah rangkaian efek terluar selesai.
  afterChange() {
    this.checkObjective();
    this.checkChapterComplete();
    this.autosave();
    this.bus.emit('state:changed', {});
  }

  // ---------- Mulai, simpan, muat ----------

  newGame() {
    this.abortTransient();
    this.store.clearRewind();
    this.state = createState(this.content);
    this.log = [];
    this.started = true;
    this.lastObjectiveId = undefined;
    this.bus.emit('game:new', {});
    this.depth += 1;
    try {
      this.apply(this.content.intro);
      this.enterChapter(1);
      this.goTo(this.content.startRoom);
    } finally {
      this.depth -= 1;
    }
    this.afterChange();
  }

  hasSave() {
    return this.store.exists();
  }

  loadGame() {
    const res = this.store.read();
    if (!res.ok) return { ok: false, reason: res.reason };
    this.restore(res.state);
    return { ok: true };
  }

  // Memasang state hasil muat (simpanan atau salinan "sebelum keputusan akhir") dan mengumumkannya ke tampilan.
  restore(state) {
    this.abortTransient();
    this.state = state;
    Ev.refreshStatuses(this.state.evidence, this.registry);
    this.log = [];
    this.started = true;
    this.lastObjectiveId = undefined;
    this.bus.emit('game:loaded', {});
    this.bus.emit('chapter:enter', { chapter: this.state.chapter, label: chapterLabel(this.content, this.state.chapter), restored: true });
    this.bus.emit('room:enter', { roomId: this.state.roomId, from: null, restored: true });
    this.bus.emit('time:changed', { time: this.state.time });
    this.checkObjective();
    this.bus.emit('state:changed', {});
    // Simpanan yang sudah mencapai ending: layar ending ditampilkan lagi (tanpa mencatat ulang).
    if (this.state.flags.ending_tercapai) this.bus.emit('ending:reached', { ...this.endingView(), restored: true });
  }

  autosave() {
    if (!this.started || this.busy || this.dialogue) return false;
    this.store.write(this.state);
    return true;
  }

  deleteSave() {
    this.store.clear();
  }

  // Keluar ke layar judul: hentikan dialog dan urutan tanpa menerapkan sisa efeknya.
  leave() {
    this.abortTransient();
    this.started = false;
    this.bus.emit('game:stop', {});
  }

  abortTransient() {
    if (this.sequence) {
      for (const t of this.sequence.timers) this.scheduler.clear(t);
      this.sequence = null;
    }
    const wasBusy = this.busy;
    this.busy = false;
    if (wasBusy) this.bus.emit('busy', { busy: false });
    if (this.dialogue) {
      this.dialogue = null;
      this.bus.emit('dialogue:end', { id: null, aborted: true });
    }
  }

  // ---------- Ruangan ----------

  roomView() {
    const view = resolveRoom(this.content, this.state.roomId, this.api);
    return { ...view, time: this.state.time, chapter: this.state.chapter, chapterLabel: chapterLabel(this.content, this.state.chapter) };
  }

  goTo(roomId) {
    if (!this.content.rooms[roomId]) throw new Error('Ruangan tidak ada: ' + roomId);
    const from = this.state.roomId;
    this.state.roomId = roomId;
    this.state.visited[roomId] = true;
    this.bus.emit('room:enter', { roomId, from });
    this.apply(enterEffects(this.content, roomId, this.api));
  }

  interact(hotspotId) {
    if (this.busy) return { ok: false, reason: 'sibuk' };
    if (this.dialogue) return { ok: false, reason: 'dialog' };
    const act = hotspotAction(this.content, this.state.roomId, hotspotId, this.api);
    if (!act) return { ok: false, reason: 'tidak_ada' };
    this.apply(act.effects);
    return { ok: true };
  }

  // ---------- Bab dan tujuan ----------

  enterChapter(n) {
    this.state.chapter = n;
    this.bus.emit('chapter:enter', { chapter: n, label: chapterLabel(this.content, n) });
  }

  objective() {
    return currentObjective(this.content, this.state.chapter, this.api);
  }

  checkObjective() {
    const o = this.objective();
    const id = o ? o.id : null;
    if (id !== this.lastObjectiveId) {
      this.lastObjectiveId = id;
      this.bus.emit('objective:changed', { objective: o });
    }
  }

  checkChapterComplete() {
    const n = this.state.chapter;
    const key = `tuntas_bab${n}`;
    if (this.state.flags[key]) return;
    if (isChapterComplete(this.content, n, this.api)) {
      this.state.flags[key] = true;
      const next = chapterDef(this.content, n + 1);
      this.bus.emit('chapter:complete', {
        chapter: n,
        label: chapterLabel(this.content, n),
        endText: (chapterDef(this.content, n) || {}).endText || '',
        part: (chapterDef(this.content, n) || {}).partial || '',
        finale: Boolean((chapterDef(this.content, n) || {}).finale),
        next: next ? { n: next.n, label: next.label, playable: next.playable } : null,
      });
    }
  }

  chapterOverview() {
    return chapterOverview(this.content, this.state.chapter, this.api);
  }

  // Bab berikutnya yang menunggu dimulai: bab sekarang sudah tuntas dan bab berikutnya bisa dimainkan.
  // Bergantung pada flag `tuntas_babN` yang tersimpan, jadi simpanan lama yang sudah melewati akhir bab
  // (termasuk simpanan Bab 1 yang dibuat sebelum Bab 2 ada) tetap menawarkan jalan masuk ke bab berikutnya.
  pendingChapter() {
    const n = this.state.chapter;
    if (!this.state.flags[`tuntas_bab${n}`]) return null;
    const next = chapterDef(this.content, n + 1);
    if (!next || !next.playable) return null;
    return { n: next.n, label: next.label, title: next.title };
  }

  // Memulai bab berikutnya: menjalankan efek `enter` bab itu (masuk bab, jam, pindah ruangan, narasi pembuka).
  beginNextChapter() {
    if (!this.started) return { ok: false, reason: 'belum_mulai' };
    if (this.busy) return { ok: false, reason: 'sibuk' };
    if (this.dialogue) return { ok: false, reason: 'dialog' };
    const next = this.pendingChapter();
    if (!next) return { ok: false, reason: 'belum_tuntas' };
    this.apply(chapterDef(this.content, next.n).enter || [{ chapter: next.n }]);
    return { ok: true, chapter: next.n };
  }

  // ---------- Keputusan akhir dan ending (Bab 6 Tahap B) ----------

  // Keputusan akhir menunggu: bab ini punya `finale`, sudah tuntas, dan keputusan belum diambil.
  pendingFinale() {
    const c = chapterDef(this.content, this.state.chapter);
    if (!c || !c.finale) return null;
    if (!this.state.flags[`tuntas_bab${c.n}`] || this.state.flags.keputusan_akhir) return null;
    return { n: c.n, label: c.label, started: Boolean(this.state.flags.akhir_dimulai) };
  }

  // Memulai (atau melanjutkan) adegan keputusan di lobi: efek `finale` bab itu.
  beginFinale() {
    if (!this.started) return { ok: false, reason: 'belum_mulai' };
    if (this.busy) return { ok: false, reason: 'sibuk' };
    if (this.dialogue) return { ok: false, reason: 'dialog' };
    const f = this.pendingFinale();
    if (!f) return { ok: false, reason: 'belum_tuntas' };
    this.apply(chapterDef(this.content, f.n).finale);
    return { ok: true };
  }

  // Mengambil keputusan akhir. Hanya sekali (idempoten): salinan simpanan diambil tepat sebelum flag dipasang,
  // supaya "Coba keputusan lain" mengembalikan Nara ke lobi dengan semua keputusan masih terbuka.
  decide(keputusan) {
    if (!KEPUTUSAN_AKHIR.includes(keputusan)) throw new Error('Keputusan akhir tidak dikenal: ' + keputusan);
    const f = this.state.flags;
    if (f.keputusan_akhir) return false;
    this.store.writeRewind(this.state);
    const inti = hitungBuktiInti(this.state.evidence.status);
    const ending = endingFor({ keputusan_akhir: keputusan, keputusan_bima: f.keputusan_bima, status: this.state.evidence.status });
    this.setFlag('keputusan_akhir', keputusan);
    this.setFlag('ending', ending);
    this.setFlag('ending_inti', inti);
    if (inti < MIN_BUKTI_INTI) this.setFlag('ending_lemah');
    // "Mengungkap masa lalu" tanpa kelima bukti: Bu Ratna menyangkal dan akhirnya mengikuti jalur menyebar bukti.
    if (keputusan === 'ungkap_masa_lalu' && ending !== ENDING.rahasia.id) this.setFlag('ungkap_gagal');
    return true;
  }

  // Menampilkan layar ending. Dipanggil dari urutan ending, setelah pintu depan. Hanya sekali per ending.
  showEnding() {
    const id = this.state.flags.ending;
    if (!id || !ENDING[id] || this.state.flags.ending_tercapai) return;
    this.setFlag('ending_tercapai');
    this.store.recordEnding(id);
    this.bus.emit('ending:reached', { ...this.endingView(), restored: false });
  }

  // Data layar ending: judul, epilog, ringkasan, daftar ending yang sudah ditemukan, dan apakah "Coba keputusan lain" tersedia.
  endingView() {
    const f = this.state.flags;
    const id = f.ending;
    if (!id || !ENDING[id]) return null;
    const acc = Cb.finalAccusation(this.state.casebook, 'maya');
    const suspectName = acc ? (this.content.characters[acc.suspect] || {}).name || acc.suspect : '';
    const inti = hitungBuktiInti(this.state.evidence.status);
    const epilog = buildEpilog({ ending: id, flags: f, accusation: acc, suspectName, inti, intiTotal: BUKTI_INTI.length });
    const found = this.store.readEndings();
    return {
      id,
      no: ENDING[id].no,
      label: ENDING[id].label,
      keputusan: f.keputusan_akhir,
      keputusanLabel: KEPUTUSAN_LABEL[f.keputusan_akhir] || '',
      paragraphs: epilog.paragraphs,
      summary: epilog.summary,
      endings: ENDING_IDS.map((eid) => ({ id: eid, no: ENDING[eid].no, label: found.includes(eid) ? ENDING[eid].label : '', found: found.includes(eid), current: eid === id })),
      canRewind: this.canRewindDecision(),
    };
  }

  canRewindDecision() {
    return this.store.readRewind().ok;
  }

  // "Coba keputusan lain": kembali ke lobi sebelum keputusan akhir diambil. Simpanan aktif diganti salinan itu.
  rewindDecision() {
    const res = this.store.readRewind();
    if (!res.ok) return { ok: false, reason: res.reason };
    this.restore(res.state);
    this.store.write(this.state);
    return { ok: true };
  }

  // ---------- Dialog ----------

  startDialogue(id) {
    const def = this.content.dialogues[id];
    if (!def) throw new Error('Dialog tidak ada: ' + id);
    if (this.dialogue) return;
    // Selama node pertama dimasuki, jangan simpan otomatis (dialog belum tercatat sebagai aktif).
    let runner;
    this.depth += 1;
    try {
      runner = createDialogueRunner(def, {
        check: (c) => this.check(c),
        apply: (e) => this.apply(e),
        seen: (k) => Boolean(this.state.seen[k]),
        markSeen: (k) => {
          this.state.seen[k] = true;
        },
      });
      this.dialogue = runner;
    } finally {
      this.depth -= 1;
    }
    this.bus.emit('dialogue:start', { id });
    this.afterDialogueStep(runner);
  }

  afterDialogueStep(runner) {
    if (this.dialogue !== runner) return; // dialog lain sudah mengambil alih
    if (runner.isDone()) {
      this.dialogue = null;
      this.bus.emit('dialogue:end', { id: runner.id });
      this.afterChange();
    } else {
      this.bus.emit('dialogue:update', { id: runner.id });
      this.bus.emit('state:changed', {});
    }
  }

  dialogueView() {
    return this.dialogue ? this.dialogue.view() : null;
  }

  advanceDialogue() {
    const r = this.dialogue;
    if (!r) return;
    r.advance();
    this.afterDialogueStep(r);
  }

  chooseOption(index) {
    const r = this.dialogue;
    if (!r) return false;
    const ok = r.choose(index);
    this.afterDialogueStep(r);
    return ok;
  }

  // ---------- Urutan berwaktu ----------

  startSequence(id) {
    const def = this.content.sequences[id];
    if (!def) throw new Error('Urutan tidak ada: ' + id);
    if (this.sequence) return;
    const steps = [...def.steps].sort((a, b) => a.at - b.at);
    const run = { id, steps, next: 0, timers: [] };
    this.sequence = run;
    this.busy = true;
    run.skippable = def.skippable !== false;
    this.bus.emit('busy', { busy: true, skippable: run.skippable, id });
    steps.forEach((step, i) => {
      run.timers.push(this.scheduler.set(() => this.runStep(run, i), step.at));
    });
  }

  runStep(run, i) {
    if (this.sequence !== run) return;
    this.apply(run.steps[i].do);
    run.next = i + 1;
    if (run.next >= run.steps.length) this.finishSequence(run);
  }

  finishSequence(run) {
    if (this.sequence !== run) return;
    for (const t of run.timers) this.scheduler.clear(t);
    this.sequence = null;
    this.busy = false;
    this.bus.emit('busy', { busy: false });
    this.afterChange();
  }

  // Melewati sisa urutan: efek non-audio tetap dijalankan supaya hasil akhirnya sama. Langkah bertanda `keep` (adegan pintu
  // depan di urutan ending: hening total lalu suara Maya) tidak ikut dilewati: yang sebelumnya dirampungkan seketika, lalu
  // langkah bertanda dan sesudahnya berjalan utuh, dan tombol lewati hilang.
  skipSequence() {
    const run = this.sequence;
    if (!run || !run.skippable) return false;
    for (const t of run.timers) this.scheduler.clear(t);
    this.bus.emit('sequence:skipped', { id: run.id });
    let stop = run.steps.findIndex((st, i) => i >= run.next && st.keep);
    if (stop === -1) stop = run.steps.length;
    for (let i = run.next; i < stop; i++) {
      this.apply(run.steps[i].do.filter((e) => effectKind(e) !== 'audio'));
    }
    run.next = stop;
    if (stop >= run.steps.length) {
      this.finishSequence(run);
      return true;
    }
    run.skippable = false;
    run.timers = [];
    const base = run.steps[stop].at;
    for (let i = stop; i < run.steps.length; i++) {
      run.timers.push(this.scheduler.set(() => this.runStep(run, i), run.steps[i].at - base));
    }
    this.bus.emit('busy', { busy: true, skippable: false, id: run.id });
    return true;
  }

  // ---------- Bukti ----------

  addEvidence(id) {
    const es = this.state.evidence;
    const res = Ev.addEvidence(es, this.registry, id);
    if (!res.added) return false;
    const def = this.registry.get(id);
    this.bus.emit('evidence:added', { id, title: def.title });
    this.toast(`Bukti baru: ${def.title}`, 'bukti');
    if (def.entry) {
      const mystery = (def.mysteries || [])[0];
      const added = Cb.addEntry(this.state.casebook, {
        id: `ev:${id}`,
        mystery,
        text: def.entry,
        kind: 'temuan',
        chapter: this.state.chapter,
        ref: id,
      });
      if (added) this.bus.emit('casebook:entry', { id: `ev:${id}`, mystery });
    }
    this.handleStatusChanges(res.changes);
    if (this.depth === 0) this.afterChange();
    return true;
  }

  handleStatusChanges(changes) {
    const real = changes.filter((c) => c.from !== null);
    if (real.length === 0) return;
    const es = this.state.evidence;
    for (const c of real) {
      const def = this.registry.get(c.id);
      const label = Ev.STATUS_LABEL[c.to];
      this.toast(`Status berubah: ${def.title} kini ${label}`, 'status');
      this.bus.emit('evidence:status', { id: c.id, from: c.from, to: c.to });
      Cb.addEntry(this.state.casebook, {
        id: `st:${c.id}:${c.to}`,
        mystery: (def.mysteries || [])[0],
        text: `${def.title} kini berstatus ${label}. ${Ev.explainStatus(es, this.registry, c.id)}`,
        kind: 'perubahan',
        chapter: this.state.chapter,
        ref: c.id,
      });
    }
    const flagged = Cb.flagConclusionsForReview(this.state.casebook, real);
    for (const mystery of flagged) {
      this.toast('Salah satu kesimpulanmu bersandar pada bukti yang berubah. Tinjau lagi di Catatan Kasus.', 'status');
      this.bus.emit('casebook:review', { mystery });
    }
  }

  compareEvidence(a, b) {
    const res = Ev.compare(this.state.evidence, this.registry, a, b);
    if (!res.ok) return res;
    this.handleStatusChanges(res.changes);
    const out = {
      ...res,
      aTitle: this.registry.get(a).title,
      bTitle: this.registry.get(b).title,
      typeLabel: Ev.LINK_LABEL[res.type],
    };
    this.bus.emit('evidence:compared', out);
    this.afterChange();
    return out;
  }

  toggleImportant(id) {
    const on = Ev.toggleImportant(this.state.evidence, id);
    this.bus.emit('evidence:important', { id, important: on });
    this.afterChange();
    return on;
  }

  evidenceList() {
    return Ev.list(this.state.evidence, this.registry);
  }

  evidenceView(id) {
    return Ev.describe(this.state.evidence, this.registry, id);
  }

  // ---------- Catatan kasus ----------

  addNote(id) {
    const def = this.content.notes[id];
    if (!def) throw new Error('Catatan tidak ada: ' + id);
    const added = Cb.addEntry(this.state.casebook, {
      id: `note:${id}`,
      mystery: def.mystery,
      text: def.text,
      kind: def.kind || 'catatan',
      chapter: def.chapter || this.state.chapter,
      ref: id,
    });
    if (added) {
      this.toast('Catatan kasus diperbarui.', 'catatan');
      this.bus.emit('casebook:entry', { id: `note:${id}`, mystery: def.mystery });
    }
    return added;
  }

  mysteryDef(id) {
    return this.content.mysteries.find((m) => m.id === id) || null;
  }

  casebookView() {
    const cb = this.state.casebook;
    const chapter = this.state.chapter;
    return {
      mysteries: this.content.mysteries.map((m) => ({
        id: m.id,
        no: m.no,
        short: m.short,
        question: m.question,
        hypotheses: Cb.visibleHypotheses(m, chapter),
        entries: Cb.entriesFor(cb, m.id),
        conclusion: cb.conclusions[m.id] || null,
        health: Cb.conclusionHealth(cb, this.state.evidence, m.id),
        canAccuse: Cb.canAccuse(m, chapter),
        accusation: Cb.canAccuse(m, chapter) ? this.accusationView(m) : null,
      })),
      chapters: this.chapterOverview(),
    };
  }

  // Data antarmuka tuduhan: tersangka (dengan nama), jumlah bukti minimal, tuduhan terakhir, dan riwayatnya.
  accusationView(m) {
    const cb = this.state.casebook;
    const rule = m.accusation;
    const mine = cb.accusations.filter((a) => a.mystery === m.id);
    return {
      minEvidence: rule.minEvidence,
      suspects: rule.suspects.map((id) => ({ id, name: (this.content.characters[id] || {}).name || id })),
      latest: Cb.finalAccusation(cb, m.id),
      history: mine,
      locked: Boolean(this.state.flags.keputusan_akhir),
    };
  }

  setConclusion(mysteryId, { hypothesis, evidence = [] }) {
    const def = this.mysteryDef(mysteryId);
    if (!def) return { ok: false, reason: 'misteri_tidak_ada' };
    const res = Cb.setConclusion(this.state.casebook, this.state.evidence, def, { hypothesis, evidence }, this.state.chapter);
    if (res.ok) {
      this.bus.emit('casebook:conclusion', { mystery: mysteryId, revision: res.revision, changed: res.changed });
      this.afterChange();
    }
    return res;
  }

  // ---------- Linimasa ----------

  timelineEvents() {
    return Cb.unlockedTimelineEvents(this.state.evidence, this.content.timeline);
  }

  setTimeline(ids) {
    const res = Cb.setTimeline(this.state.casebook, this.state.evidence, this.content.timeline, ids);
    if (res.ok) {
      this.bus.emit('casebook:timeline', { placed: ids.length });
      this.afterChange();
    }
    return res;
  }

  checkTimeline() {
    return Cb.checkTimeline(this.state.casebook, this.state.evidence, this.content.timeline);
  }

  // Tiga gerakan yang dipakai antarmuka linimasa (dan bisa dipakai keyboard): taruh di akhir, geser, lepas.
  placeOnTimeline(id) {
    const cur = this.state.casebook.timeline;
    if (cur.includes(id)) return { ok: false, reason: 'peristiwa_ganda', id };
    return this.setTimeline([...cur, id]);
  }

  moveOnTimeline(id, delta) {
    return this.setTimeline(Cb.moveTimelineItem(this.state.casebook.timeline, id, delta));
  }

  removeFromTimeline(id) {
    return this.setTimeline(this.state.casebook.timeline.filter((x) => x !== id));
  }

  // Model tampilan linimasa: peristiwa yang sudah ditaruh (berurutan), yang belum, dan hasil pemeriksaan.
  // Setiap peristiwa membawa judul dan status bukti sumbernya, termasuk penanda "meragukan".
  timelineView() {
    const es = this.state.evidence;
    const unlocked = this.timelineEvents();
    const byId = new Map(unlocked.map((e) => [e.id, e]));
    const decorate = (e) => {
      const src = this.registry.get(e.source);
      const status = es.status[e.source] || null;
      return {
        id: e.id,
        label: e.label,
        at: e.at,
        source: e.source,
        sourceTitle: src ? src.title : '',
        sourceStatus: status,
        sourceStatusLabel: status ? Ev.STATUS_LABEL[status] : '',
        unreliable: status === Ev.STATUS.FAKE || status === Ev.STATUS.CONTAMINATED,
      };
    };
    const placedIds = this.state.casebook.timeline.filter((id) => byId.has(id));
    const check = this.checkTimeline();
    const label = (id) => (byId.get(id) ? byId.get(id).label : id);
    return {
      placed: placedIds.map((id) => decorate(byId.get(id))),
      available: unlocked.filter((e) => !placedIds.includes(e.id)).map(decorate),
      total: unlocked.length,
      ordered: check.ordered,
      complete: check.complete,
      conflicts: check.misordered.map(([a, b]) => ({ first: a, second: b, firstLabel: label(a), secondLabel: label(b) })),
    };
  }

  accuse(mysteryId, { suspect, evidence }) {
    const def = this.mysteryDef(mysteryId);
    if (!def) return { ok: false, reason: 'misteri_tidak_ada' };
    // Sesudah keputusan akhir, tuduhan terkunci (epilog membacanya).
    if (this.state.flags.keputusan_akhir) return { ok: false, reason: 'terkunci' };
    const res = Cb.accuse(this.state.casebook, this.state.evidence, def, { suspect, evidence }, this.state.chapter);
    if (res.ok) {
      this.state.flags.tuduhan_dibuat = true;
      this.bus.emit('casebook:accusation', { mystery: mysteryId, suspect, strength: res.record.strength });
      this.afterChange();
    }
    return res;
  }
}
