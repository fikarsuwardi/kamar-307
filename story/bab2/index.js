import { bab2Rooms } from './rooms.js';
import { bab2Dialogues } from './dialogues.js';
import { bab2Evidence } from './evidence.js';
import { bab2Notes } from './notes.js';
import { bab2Sequences } from './sequences.js';

// Bab 2 menambah ruang arsip, dan mengubah lobi serta lorong lantai 3 lewat cabang `chapter >= 2`
// yang ditulis langsung di story/bab1/rooms.js (satu ruangan, satu berkas).
export const bab2 = {
  rooms: bab2Rooms,
  dialogues: bab2Dialogues,
  evidence: bab2Evidence,
  notes: bab2Notes,
  sequences: bab2Sequences,
};
