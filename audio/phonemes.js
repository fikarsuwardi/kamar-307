/*
 * Dari teks ke rencana ucapan (murni, tanpa Web Audio). Suara hantu Maya dan anak kecil disintesis
 * dengan formant dari rencana ini, jadi iramanya mengikuti kalimat aslinya. Direktur audio memakai
 * rencana yang sama untuk menampilkan teks suara tepat waktu, bahkan saat audio dimatikan.
 *
 * Bukan mesin bicara: ia hanya memetakan vokal ke formant dan konsonan ke letupan, hasilnya
 * sengaja berupa bisikan yang nyaris terbaca.
 */

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

// Kelas konsonan yang mendahului vokal.
const CONSONANT_CLASS = {
  s: 'fric', f: 'fric', h: 'fric', z: 'fric', x: 'fric', v: 'fric',
  p: 'plos', t: 'plos', k: 'plos', b: 'plos', d: 'plos', g: 'plos', c: 'plos', j: 'plos', q: 'plos',
  m: 'soft', n: 'soft', l: 'soft', r: 'soft', w: 'soft', y: 'soft',
};

const RANK = { soft: 1, fric: 2, plos: 3 };

// Mengubah teks menjadi token: { type: 'syl', vowel, pre } atau { type: 'pause', ms }.
export function syllabify(text) {
  const out = [];
  let pre = null;
  for (const ch of String(text).toLowerCase()) {
    if (VOWELS.has(ch)) {
      out.push({ type: 'syl', vowel: ch, pre });
      pre = null;
    } else if (CONSONANT_CLASS[ch]) {
      const c = CONSONANT_CLASS[ch];
      if (pre === null || RANK[c] > RANK[pre]) pre = c;
    } else if (ch === ' ') {
      out.push({ type: 'pause', ms: 70 });
      pre = null;
    } else if (ch === ',') {
      out.push({ type: 'pause', ms: 260 });
      pre = null;
    } else if (ch === '.' || ch === '!' || ch === '?') {
      out.push({ type: 'pause', ms: 450 });
      pre = null;
    }
  }
  return out;
}

// phrases: string atau array string. Mengembalikan { total (detik), phrases: [{ text, start, end, syllables }] }.
export function planSpeech(phrases, { rate = 1, syllableMs = 150, gapMs = 650 } = {}) {
  const list = [].concat(phrases);
  const out = [];
  let t = 0;
  list.forEach((text, i) => {
    const start = t;
    const syllables = [];
    for (const tok of syllabify(text)) {
      if (tok.type === 'pause') {
        t += tok.ms / rate / 1000;
      } else {
        const dur = syllableMs / rate / 1000;
        syllables.push({ at: t, dur, vowel: tok.vowel, pre: tok.pre });
        t += dur;
      }
    }
    out.push({ text, start, end: t, syllables });
    if (i < list.length - 1) t += gapMs / rate / 1000;
  });
  return { total: t, phrases: out };
}
