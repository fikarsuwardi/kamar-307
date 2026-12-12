/*
 * Pengacak yang bisa diberi seed (mulberry32), supaya variasi suara dan tes bisa diulang.
 */
export function createRng(seed = (Math.random() * 4294967296) >>> 0) {
  let a = seed >>> 0;

  function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function between(min, max) {
    return min + next() * (max - min);
  }

  // Bilangan bulat dari min sampai max, keduanya termasuk.
  function int(min, max) {
    return Math.floor(between(min, max + 1));
  }

  function chance(p) {
    return next() < p;
  }

  function pick(list) {
    return list[Math.floor(next() * list.length)];
  }

  // items: array; weightOf(item) -> bobot >= 0.
  function weighted(items, weightOf) {
    let total = 0;
    const weights = items.map((item) => {
      const w = Math.max(0, weightOf(item));
      total += w;
      return w;
    });
    if (total <= 0) return items[Math.floor(next() * items.length)];
    let r = next() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r < 0) return items[i];
    }
    return items[items.length - 1];
  }

  return { seed: a, next, between, int, chance, pick, weighted };
}
