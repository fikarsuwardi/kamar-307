import { bab1Rooms } from './rooms.js';
import { bab1Dialogues } from './dialogues.js';
import { bab1Evidence } from './evidence.js';
import { bab1Notes } from './notes.js';
import { bab1Sequences } from './sequences.js';

export const bab1 = {
  rooms: bab1Rooms,
  dialogues: bab1Dialogues,
  evidence: bab1Evidence,
  notes: bab1Notes,
  sequences: bab1Sequences,
  // Efek yang dijalankan sekali saat permainan baru dimulai, sebelum masuk ruangan pertama.
  intro: [{ evidence: 'ev_berkas_polisi' }],
};
