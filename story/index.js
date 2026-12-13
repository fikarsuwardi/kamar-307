/*
 * Perakit konten: menggabungkan kerangka enam bab, data umum, dan isi bab yang sudah dibuat.
 * Bab baru ditambahkan di sini (story/bab4/ dan seterusnya, polanya sama dengan story/bab1/).
 * Bab 6 baru bagian pertamanya (Tahap A).
 */
import { chapters } from './chapters.js';
import { bab1 } from './bab1/index.js';
import { bab2 } from './bab2/index.js';
import { bab3 } from './bab3/index.js';
import { bab4 } from './bab4/index.js';
import { bab5 } from './bab5/index.js';
import { bab6 } from './bab6/index.js';
import { MYSTERIES } from '../data/mysteries.js';
import { CHARACTERS } from '../data/characters.js';
import { TIMELINE } from '../data/timeline.js';

const babList = [bab1, bab2, bab3, bab4, bab5, bab6];

function merge(key) {
  return Object.assign({}, ...babList.map((b) => b[key] || {}));
}

export const content = {
  title: 'Kamar 307',
  startRoom: 'lobi',
  startTime: '23.40',
  chapters,
  mysteries: MYSTERIES,
  characters: CHARACTERS,
  timeline: TIMELINE,
  rooms: merge('rooms'),
  dialogues: merge('dialogues'),
  notes: merge('notes'),
  sequences: merge('sequences'),
  evidence: babList.flatMap((b) => b.evidence || []),
  intro: babList.flatMap((b) => b.intro || []),
};
