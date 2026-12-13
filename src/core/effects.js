/*
 * Efek cerita sebagai data biasa. Satu efek = satu objek dengan tepat satu kunci utama:
 *
 *   { set: 'flag' }  { set: 'flag', to: nilai }  { clear: 'flag' }  { inc: 'flag', by: 1 }
 *   { evidence: 'ev_id' }       tambahkan bukti
 *   { note: 'note_id' }         tambahkan entri catatan kasus (story notes)
 *   { goto: 'roomId' }          pindah ruangan
 *   { chapter: 2 }              masuk bab
 *   { audio: 'eventId' }        umumkan peristiwa audio (audio/events.js)
 *   { say: 'dialogId' }         mulai dialog
 *   { narrate: 'teks', kind }   tambahkan baris narasi (kind: aksi | suara | pikiran)
 *   { time: '03.09' }           ubah jam di HUD
 *   { sequence: 'id' }          jalankan urutan berwaktu
 *   { decide: 'keputusan' }     keputusan akhir Bab 6 (data/ending.js): simpan salinan "sebelum keputusan", hitung ending,
 *                               pasang flag keputusan_akhir, ending, ending_inti (dan ending_lemah). Hanya sekali.
 *   { ending: 'tampil' }        tampilkan layar ending (hanya bila ending sudah ditetapkan): catat ending ke meta,
 *                               umumkan 'ending:reached', pasang flag ending_tercapai
 *
 * Semua efek boleh punya `when: kondisi`; bila salah, efek dilewati.
 */
import { validateCondition } from './conditions.js';

export const EFFECT_KEYS = Object.freeze([
  'set',
  'clear',
  'inc',
  'evidence',
  'note',
  'goto',
  'chapter',
  'audio',
  'say',
  'narrate',
  'time',
  'sequence',
  'decide',
  'ending',
]);

const MODIFIERS = { set: ['to'], inc: ['by'], narrate: ['kind'] };
const NARRATE_KINDS = ['aksi', 'suara', 'pikiran'];

export function effectKind(effect) {
  const keys = EFFECT_KEYS.filter((k) => k in effect);
  return keys.length === 1 ? keys[0] : null;
}

export function validateEffect(effect, path = 'efek') {
  const errors = [];
  if (!effect || typeof effect !== 'object' || Array.isArray(effect)) return [`${path}: bukan objek`];
  const kind = effectKind(effect);
  if (!kind) return [`${path}: harus punya tepat satu kunci utama (${Object.keys(effect).join(', ')})`];
  const allowed = new Set([kind, 'when', ...(MODIFIERS[kind] || [])]);
  for (const k of Object.keys(effect)) if (!allowed.has(k)) errors.push(`${path}: kunci tidak dikenal "${k}"`);
  if ('when' in effect) errors.push(...validateCondition(effect.when, `${path}.when`));
  if (kind === 'chapter' && !Number.isInteger(effect.chapter)) errors.push(`${path}: chapter harus bilangan bulat`);
  else if (kind !== 'chapter' && typeof effect[kind] !== 'string') errors.push(`${path}.${kind}: harus string`);
  if (kind === 'narrate' && effect.kind && !NARRATE_KINDS.includes(effect.kind)) {
    errors.push(`${path}: kind narasi tidak sah (${effect.kind})`);
  }
  return errors;
}

export function validateEffects(list, path = 'efek') {
  if (list === undefined || list === null) return [];
  if (!Array.isArray(list)) return [`${path}: harus array efek`];
  return list.flatMap((e, i) => validateEffect(e, `${path}[${i}]`));
}
