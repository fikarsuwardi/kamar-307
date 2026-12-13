/*
 * Pemeriksa integritas konten cerita (murni). Dipakai tes dan bisa dijalankan manual dari console
 * saat menulis bab baru. Mengembalikan daftar pesan kesalahan; kosong berarti sah.
 *
 * Yang diperiksa: struktur enam bab, rujukan antar data (ruangan, dialog, bukti, catatan, urutan,
 * peristiwa audio), kondisi dan efek yang sah, node dialog yang terjangkau, dan karakter terlarang
 * (tanda pisah panjang dan pendek).
 */
import { validateCondition, referencedEvidence } from './conditions.js';
import { validateEffects, effectKind } from './effects.js';
import { createRegistry } from './evidence.js';
import { KEPUTUSAN_AKHIR } from '../../data/ending.js';

const FORBIDDEN_DASHES = /[\u2013\u2014]/;

function collectStrings(value, path, out) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collectStrings(v, `${path}.${k}`, out);
  }
}

export function validateContent(content, { audioEventIds = [] } = {}) {
  const errors = [];
  const err = (m) => errors.push(m);
  const audioIds = new Set(audioEventIds);
  const registry = createRegistry(content.evidence);
  const mysteryIds = new Set(content.mysteries.map((m) => m.id));

  // ----- Bab -----
  if (content.chapters.length !== 6) err(`harus ada 6 bab, ada ${content.chapters.length}`);
  content.chapters.forEach((c, i) => {
    if (c.n !== i + 1) err(`bab urutan ${i + 1}: n salah (${c.n})`);
    if (c.label !== `Bab ${c.n}: ${c.title}`) err(`bab ${c.n}: label harus "Bab ${c.n}: ${c.title}", ditemukan "${c.label}"`);
    if (!/^Bab \d: \S/.test(c.label)) err(`bab ${c.n}: judul harus memakai titik dua`);
    for (const f of ['summary', 'discovery', 'decision', 'hotelChange']) if (!c[f]) err(`bab ${c.n}: ${f} kosong`);
    if (!c.mystery || c.mystery.length === 0) err(`bab ${c.n}: tidak mengarah ke misteri mana pun`);
    for (const m of c.mystery || []) if (!mysteryIds.has(m)) err(`bab ${c.n}: misteri tidak ada (${m})`);
    if (audioIds.size && !audioIds.has(c.audioEvent)) err(`bab ${c.n}: audioEvent tidak ada (${c.audioEvent})`);
    if (c.playable) {
      if (!c.objectives || c.objectives.length === 0) err(`bab ${c.n}: bisa dimainkan tetapi tanpa tujuan`);
      if (!c.completeWhen) err(`bab ${c.n}: bisa dimainkan tetapi tanpa completeWhen`);
      for (const o of c.objectives || []) {
        validateCondition(o.done, `bab ${c.n}.objective ${o.id}`).forEach(err);
        for (const id of referencedEvidence(o.done)) if (!registry.has(id)) err(`bab ${c.n}.${o.id}: bukti tidak ada (${id})`);
      }
      validateCondition(c.completeWhen, `bab ${c.n}.completeWhen`).forEach(err);
    }
  });

  // ----- Bukti -----
  registry.validate().forEach(err);
  for (const d of content.evidence) {
    for (const m of d.mysteries || []) if (!mysteryIds.has(m)) err(`${d.id}: misteri tidak ada (${m})`);
    if ((d.mysteries || []).length === 0) err(`${d.id}: tidak mengarah ke misteri mana pun`);
  }

  // ----- Pemeriksa efek umum -----
  function checkEffects(list, path) {
    validateEffects(list, path).forEach(err);
    for (const [i, e] of (list || []).entries()) {
      const p = `${path}[${i}]`;
      if (e.when) for (const id of referencedEvidence(e.when)) if (!registry.has(id)) err(`${p}: bukti tidak ada di kondisi (${id})`);
      switch (effectKind(e)) {
        case 'goto':
          if (!content.rooms[e.goto]) err(`${p}: ruangan tidak ada (${e.goto})`);
          break;
        case 'say':
          if (!content.dialogues[e.say]) err(`${p}: dialog tidak ada (${e.say})`);
          break;
        case 'sequence':
          if (!content.sequences[e.sequence]) err(`${p}: urutan tidak ada (${e.sequence})`);
          break;
        case 'evidence':
          if (!registry.has(e.evidence)) err(`${p}: bukti tidak ada (${e.evidence})`);
          break;
        case 'note':
          if (!content.notes[e.note]) err(`${p}: catatan tidak ada (${e.note})`);
          break;
        case 'audio':
          if (audioIds.size && !audioIds.has(e.audio)) err(`${p}: peristiwa audio tidak ada (${e.audio})`);
          break;
        case 'decide':
          if (!KEPUTUSAN_AKHIR.includes(e.decide)) err(`${p}: keputusan akhir tidak dikenal (${e.decide})`);
          break;
        case 'ending':
          if (e.ending !== 'tampil') err(`${p}: efek ending hanya mengenal "tampil" (${e.ending})`);
          break;
        default:
      }
    }
  }

  function checkCond(cond, path) {
    validateCondition(cond, path).forEach(err);
    for (const id of referencedEvidence(cond)) if (!registry.has(id)) err(`${path}: bukti tidak ada (${id})`);
  }

  checkEffects(content.intro, 'intro');
  for (const c of content.chapters) {
    if (c.enter) checkEffects(c.enter, `bab ${c.n}.enter`);
    if (c.finale) checkEffects(c.finale, `bab ${c.n}.finale`);
    if (c.playable && c.n > 1 && (!c.enter || c.enter.length === 0)) err(`bab ${c.n}: bisa dimainkan tetapi tanpa efek enter`);
  }

  // ----- Ruangan -----
  if (!content.rooms[content.startRoom]) err(`startRoom tidak ada (${content.startRoom})`);
  for (const room of Object.values(content.rooms)) {
    if (!room.title || !room.art) err(`ruangan ${room.id}: judul atau art kosong`);
    (room.variants || []).forEach((v, i) => checkCond(v.when, `${room.id}.variants[${i}].when`));
    (room.description || []).forEach((d, i) => checkCond(d.when, `${room.id}.description[${i}].when`));
    (room.onEnter || []).forEach((b, i) => {
      checkCond(b.when, `${room.id}.onEnter[${i}].when`);
      checkEffects(b.do, `${room.id}.onEnter[${i}].do`);
    });
    const hotspotIds = new Set();
    for (const h of room.hotspots || []) {
      if (hotspotIds.has(h.id)) err(`${room.id}: hotspot ganda (${h.id})`);
      hotspotIds.add(h.id);
      for (const k of ['x', 'y', 'w', 'h']) {
        if (typeof h[k] !== 'number' || h[k] < 0 || h[k] > 100) err(`${room.id}.${h.id}: ${k} harus 0 sampai 100`);
      }
      if (!h.label && !h.labels) err(`${room.id}.${h.id}: tanpa label`);
      checkCond(h.when, `${room.id}.${h.id}.when`);
      (h.on || []).forEach((b, i) => {
        checkCond(b.when, `${room.id}.${h.id}.on[${i}].when`);
        checkEffects(b.do, `${room.id}.${h.id}.on[${i}].do`);
      });
      if (!h.on || h.on.length === 0) err(`${room.id}.${h.id}: tanpa aksi`);
    }
  }

  // ----- Dialog -----
  for (const d of Object.values(content.dialogues)) {
    if (!d.nodes[d.start]) err(`dialog ${d.id}: node awal tidak ada (${d.start})`);
    checkEffects(d.onEnd, `dialog ${d.id}.onEnd`);
    const reachable = new Set();
    const queue = [d.start];
    while (queue.length) {
      const id = queue.pop();
      if (reachable.has(id) || !d.nodes[id]) continue;
      reachable.add(id);
      const node = d.nodes[id];
      if (node.next) queue.push(node.next);
      for (const o of node.options || []) if (o.goto) queue.push(o.goto);
    }
    for (const [id, node] of Object.entries(d.nodes)) {
      if (!reachable.has(id)) err(`dialog ${d.id}: node tidak terjangkau (${id})`);
      if (node.next && !d.nodes[node.next]) err(`dialog ${d.id}.${id}: next tidak ada (${node.next})`);
      checkEffects(node.effects, `dialog ${d.id}.${id}.effects`);
      for (const [i, l] of (node.lines || []).entries()) {
        if (!content.characters[l.who]) err(`dialog ${d.id}.${id}.lines[${i}]: pembicara tidak dikenal (${l.who})`);
        if (!l.text) err(`dialog ${d.id}.${id}.lines[${i}]: teks kosong`);
        checkCond(l.when, `dialog ${d.id}.${id}.lines[${i}].when`);
      }
      const optIds = new Set();
      for (const [i, o] of (node.options || []).entries()) {
        const p = `dialog ${d.id}.${id}.options[${i}]`;
        if (!o.text) err(`${p}: teks kosong`);
        if (o.goto && !d.nodes[o.goto]) err(`${p}: goto tidak ada (${o.goto})`);
        if (o.id) {
          if (optIds.has(o.id)) err(`${p}: id opsi ganda (${o.id})`);
          optIds.add(o.id);
        }
        if (o.once && !o.id) err(`${p}: opsi once harus punya id`);
        checkCond(o.when, `${p}.when`);
        checkEffects(o.effects, `${p}.effects`);
      }
    }
  }

  // ----- Urutan, catatan, linimasa -----
  for (const s of Object.values(content.sequences)) {
    s.steps.forEach((step, i) => {
      if (typeof step.at !== 'number' || step.at < 0) err(`urutan ${s.id}.steps[${i}]: at tidak sah`);
      checkEffects(step.do, `urutan ${s.id}.steps[${i}].do`);
    });
  }
  for (const [id, note] of Object.entries(content.notes)) {
    if (!mysteryIds.has(note.mystery)) err(`catatan ${id}: misteri tidak ada (${note.mystery})`);
    if (!note.text) err(`catatan ${id}: teks kosong`);
  }
  for (const t of content.timeline) {
    for (const id of t.requires || []) if (!registry.has(id)) err(`linimasa ${t.id}: bukti tidak ada (${id})`);
    if (!registry.has(t.source)) err(`linimasa ${t.id}: source tidak ada (${t.source})`);
  }
  for (const m of content.mysteries) {
    if (m.accusation) for (const s of m.accusation.suspects) if (!content.characters[s]) err(`misteri ${m.id}: tersangka tidak dikenal (${s})`);
    for (const h of m.hypotheses) if (!h.id || !h.text) err(`misteri ${m.id}: hipotesis tidak lengkap`);
  }

  // ----- Karakter terlarang di semua teks -----
  const strings = [];
  collectStrings(content, 'konten', strings);
  for (const [path, s] of strings) {
    if (FORBIDDEN_DASHES.test(s)) err(`${path}: berisi em dash atau en dash`);
  }

  return errors;
}
