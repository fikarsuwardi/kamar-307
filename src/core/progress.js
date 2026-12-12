/*
 * Progres cerita: bab 1 sampai 6, tujuan saat ini, dan penyelesaian bab (murni, tanpa DOM).
 *
 * Definisi bab (story/chapters.js):
 * { n, title, label: 'Bab 1: Check-in', playable, mystery: [..], discovery, audioEvent, decision,
 *   hotelChange, completeWhen?: kondisi, objectives?: [{ id, text, done: kondisi }] }
 */
import { check } from './conditions.js';

export function chapterDef(content, n) {
  return content.chapters.find((c) => c.n === n) || null;
}

export function chapterLabel(content, n) {
  const c = chapterDef(content, n);
  return c ? c.label : `Bab ${n}`;
}

// Tujuan pertama yang belum selesai pada bab itu. null bila semua selesai atau bab belum bisa dimainkan.
export function currentObjective(content, n, api) {
  const c = chapterDef(content, n);
  if (!c || !c.playable) return null;
  for (const o of c.objectives || []) {
    if (!check(o.done, api)) return { id: o.id, text: o.text };
  }
  return null;
}

export function isChapterComplete(content, n, api) {
  const c = chapterDef(content, n);
  if (!c || !c.playable || !c.completeWhen) return false;
  return check(c.completeWhen, api);
}

// Ringkasan semua bab untuk panel progres.
export function chapterOverview(content, currentChapter, api) {
  return content.chapters.map((c) => {
    let state;
    if (!c.playable) state = c.n < currentChapter ? 'selesai' : 'belum_tersedia';
    else if (c.n < currentChapter || isChapterComplete(content, c.n, api)) state = 'selesai';
    else if (c.n === currentChapter) state = 'berjalan';
    else state = 'terkunci';
    return { n: c.n, label: c.label, playable: c.playable, state };
  });
}
