/*
 * Tokoh dan pembicara. `speaker: true` berarti bisa muncul sebagai nama di kotak dialog.
 * `suspect` dipakai untuk tuduhan (lihat data/mysteries.js).
 */
export const CHARACTERS = {
  nara: { id: 'nara', name: 'Nara', role: 'Detektif', speaker: true },
  bima: { id: 'bima', name: 'Bima', role: 'Adik Nara', speaker: true },
  arya: { id: 'arya', name: 'Pak Arya', role: 'Pemilik lama Hotel Aruna', speaker: true, suspect: true },
  maya: { id: 'maya', name: 'Maya', role: 'Putri Pak Arya', speaker: true },
  ratna: { id: 'ratna', name: 'Bu Ratna', role: 'Manajer hotel', speaker: true, suspect: true },
  dimas: { id: 'dimas', name: 'Dimas', role: 'Resepsionis malam', speaker: true, suspect: true },
  hadi: { id: 'hadi', name: 'Pak Hadi', role: 'Tukang kebun', speaker: true, suspect: true },
  narator: { id: 'narator', name: '', role: 'Narasi', speaker: false },
  suara: { id: 'suara', name: 'Suara', role: 'Suara yang tidak jelas asalnya', speaker: true },
};

export function speakerName(id) {
  const c = CHARACTERS[id];
  return c ? c.name : '';
}
