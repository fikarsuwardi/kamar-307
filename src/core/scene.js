/*
 * Sistem scene (murni, tanpa DOM): ruangan, hotspot, dan perubahan ruangan menurut flag progres.
 *
 * Data ruangan:
 * {
 *   id, title, art: 'id gambar',
 *   variants?: [{ when, state: {...} }]          semua yang cocok digabung jadi artState
 *   description?: [{ when?, text }]              teks suasana yang cocok dengan flag
 *   onEnter?: [{ when?, do: [efek] }]            dijalankan setiap kali masuk (pakai when untuk sekali)
 *   hotspots: [{
 *     id, label | labels:[{when,text}], x, y, w, h  (persen dari panggung, x dan y = titik tengah),
 *     when?,                                      hotspot hanya tampil bila benar
 *     on: [{ when?, do: [efek] }]                 cabang pertama yang cocok yang dijalankan
 *   }]
 * }
 */
import { check } from './conditions.js';

export function pickText(spec, api) {
  if (typeof spec === 'string') return spec;
  if (Array.isArray(spec)) {
    const hit = spec.find((s) => check(s.when, api));
    return hit ? hit.text : '';
  }
  return '';
}

export function resolveRoom(content, roomId, api) {
  const room = content.rooms[roomId];
  if (!room) throw new Error('Ruangan tidak ada: ' + roomId);
  const artState = {};
  for (const v of room.variants || []) {
    if (check(v.when, api)) Object.assign(artState, v.state || {});
  }
  const description = (room.description || []).filter((d) => check(d.when, api)).map((d) => d.text);
  const hotspots = (room.hotspots || [])
    .filter((h) => check(h.when, api))
    .map((h) => ({
      id: h.id,
      label: pickText(h.labels || h.label, api),
      x: h.x,
      y: h.y,
      w: h.w,
      h: h.h,
    }));
  return {
    id: room.id,
    title: room.title,
    art: room.art,
    artState,
    description,
    hotspots,
  };
}

// Cabang hotspot yang berlaku sekarang: { hotspot, effects } atau null.
export function hotspotAction(content, roomId, hotspotId, api) {
  const room = content.rooms[roomId];
  if (!room) return null;
  const hotspot = (room.hotspots || []).find((h) => h.id === hotspotId);
  if (!hotspot || !check(hotspot.when, api)) return null;
  const branch = (hotspot.on || []).find((b) => check(b.when, api));
  return { hotspot, effects: branch ? branch.do : [] };
}

// Cabang onEnter ruangan yang berlaku sekarang.
export function enterEffects(content, roomId, api) {
  const room = content.rooms[roomId];
  if (!room) return [];
  const out = [];
  for (const b of room.onEnter || []) {
    if (check(b.when, api)) out.push(...b.do);
  }
  return out;
}
