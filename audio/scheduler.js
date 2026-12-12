/*
 * Penjadwal suara acak (murni, tanpa Web Audio): memilih suara berikutnya, arahnya, jaraknya,
 * volume dan nadanya, serta berapa lama menunggu sebelum yang berikutnya.
 *
 * Aturan variasi supaya tidak terasa berulang:
 *  - cue yang sama tidak pernah dua kali berturut-turut (bila ada pilihan lain)
 *  - cue yang baru saja terdengar (3 terakhir) bobotnya dikurangi
 *  - arah, jarak, volume, nada, dan jeda diundi tiap kali
 */
export function createRandomScheduler({ pool, rng, minGapMs = 8000, maxGapMs = 20000, recentSize = 3 }) {
  let last = null;
  const recent = [];

  function pickEntry() {
    const candidates = pool.length > 1 ? pool.filter((e) => e.cue !== last) : pool;
    return rng.weighted(candidates, (e) => (e.weight ?? 1) * (recent.includes(e.cue) ? 0.35 : 1));
  }

  function next() {
    const e = pickEntry();
    last = e.cue;
    recent.push(e.cue);
    while (recent.length > recentSize) recent.shift();
    const [gLo, gHi] = e.gain || [0.4, 0.7];
    const [pLo, pHi] = e.pitch || [0.92, 1.08];
    return {
      cue: e.cue,
      dir: rng.pick(e.dirs || ['sebelah']),
      dist: rng.pick(e.dist || ['jauh']),
      gain: rng.between(gLo, gHi),
      pitch: rng.between(pLo, pHi),
      params: e.params || {},
      waitMs: Math.round(rng.between(e.minGap ?? minGapMs, e.maxGap ?? maxGapMs)),
    };
  }

  return { next };
}
