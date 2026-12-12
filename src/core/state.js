/*
 * Bentuk state permainan yang disimpan. Semua yang ada di sini harus bisa di-JSON-kan.
 * State sementara (dialog yang sedang jalan, urutan yang sedang jalan, log narasi) hidup di Game,
 * bukan di sini, dan tidak ikut disimpan.
 */
import { createEvidenceState } from './evidence.js';
import { createCasebookState } from './casebook.js';

export const FIRST_CHAPTER = 1;
export const LAST_CHAPTER = 6;

export function createState(content) {
  return {
    chapter: FIRST_CHAPTER,
    roomId: content.startRoom,
    time: content.startTime,
    flags: {},
    visited: {},
    seen: {},
    evidence: createEvidenceState(),
    casebook: createCasebookState(),
  };
}

export function cloneState(state) {
  return structuredClone(state);
}

// Memeriksa dan merapikan state hasil muat. Mengembalikan { ok, state } atau { ok:false, reason }.
export function normalizeState(raw, content, registry) {
  if (!raw || typeof raw !== 'object') return { ok: false, reason: 'bukan_objek' };
  const base = createState(content);

  const chapter = Number.isInteger(raw.chapter) ? raw.chapter : NaN;
  if (!(chapter >= FIRST_CHAPTER && chapter <= LAST_CHAPTER)) return { ok: false, reason: 'bab_tidak_sah' };
  base.chapter = chapter;

  base.roomId = typeof raw.roomId === 'string' && content.rooms[raw.roomId] ? raw.roomId : content.startRoom;
  base.time = typeof raw.time === 'string' ? raw.time : content.startTime;
  base.flags = raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags) ? { ...raw.flags } : {};
  base.visited = raw.visited && typeof raw.visited === 'object' ? { ...raw.visited } : {};
  base.seen = raw.seen && typeof raw.seen === 'object' ? { ...raw.seen } : {};

  const ev = raw.evidence && typeof raw.evidence === 'object' ? raw.evidence : {};
  base.evidence.found = Array.isArray(ev.found) ? ev.found.filter((id) => registry.has(id)) : [];
  base.evidence.important = ev.important && typeof ev.important === 'object' ? { ...ev.important } : {};
  base.evidence.compared = ev.compared && typeof ev.compared === 'object' ? { ...ev.compared } : {};
  base.evidence.status = {};

  const cb = raw.casebook && typeof raw.casebook === 'object' ? raw.casebook : {};
  base.casebook.entries = Array.isArray(cb.entries) ? cb.entries : [];
  base.casebook.conclusions = cb.conclusions && typeof cb.conclusions === 'object' ? cb.conclusions : {};
  base.casebook.timeline = Array.isArray(cb.timeline) ? cb.timeline : [];
  base.casebook.accusations = Array.isArray(cb.accusations) ? cb.accusations : [];

  return { ok: true, state: base };
}
