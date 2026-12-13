/*
 * Sintesis suara dengan Web Audio API. Tidak ada file audio sama sekali: semuanya dibuat dari
 * derau terfilter, osilator, dan formant.
 *
 * Setiap resep: (ctx, out, t, o) -> { dur }   (dur dalam detik)
 *   ctx  AudioContext atau OfflineAudioContext
 *   out  node tujuan
 *   t    waktu mulai (detik, jam ctx)
 *   o    parameter: pitch (pengali nada), count, phrases, rate, dan parameter khusus resep
 *
 * Modul ini tidak menyentuh variabel global browser saat diimpor, jadi aman diimpor di Node
 * (tes hanya memeriksa daftar RECIPES).
 */
import { planSpeech } from './phonemes.js';

const noiseCache = new WeakMap();

export function noiseBuffer(ctx, color = 'white', seconds = 2) {
  let byKey = noiseCache.get(ctx);
  if (!byKey) {
    byKey = new Map();
    noiseCache.set(ctx, byKey);
  }
  const key = `${color}:${seconds}`;
  if (byKey.has(key)) return byKey.get(key);
  const length = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const d = buf.getChannelData(0);
  if (color === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  } else {
    for (let i = 0; i < length; i++) d[i] = Math.random() * 2 - 1;
  }
  byKey.set(key, buf);
  return buf;
}

// Selubung volume: naik cepat, tahan, lalu turun eksponensial.
function env(g, t, { attack = 0.005, peak = 1, hold = 0, decay = 0.1 }) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  if (hold > 0) g.gain.setValueAtTime(peak, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
}

// Letupan derau terfilter (klik, gesekan, napas).
export function burst(ctx, out, t, { dur = 0.05, type = 'bandpass', freq = 1500, freqEnd, q = 1, gain = 0.3, attack = 0.002, color = 'white' } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, color, 1.5);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  const a = Math.min(attack, dur * 0.6);
  env(g, t, { attack: a, peak: gain, decay: dur });
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(t, Math.random() * 0.4);
  src.stop(t + a + dur + 0.05);
}

export function tone(ctx, out, t, { type = 'sine', f = 440, fEnd, dur = 0.3, gain = 0.2, attack = 0.005, hold = 0, vibrato } = {}) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (fEnd) osc.frequency.exponentialRampToValueAtTime(fEnd, t + attack + hold + dur);
  const g = ctx.createGain();
  env(g, t, { attack, peak: gain, hold, decay: dur });
  const end = t + attack + hold + dur + 0.05;
  if (vibrato) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = vibrato.rate;
    const lg = ctx.createGain();
    lg.gain.value = vibrato.depth;
    lfo.connect(lg);
    lg.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(end);
  }
  osc.connect(g);
  g.connect(out);
  osc.start(t);
  osc.stop(end);
}

// Dentuman rendah (ketukan, langkah, gerendel).
function thump(ctx, out, t, { f = 100, dur = 0.2, gain = 0.5 } = {}) {
  tone(ctx, out, t, { f, fEnd: Math.max(30, f * 0.5), dur, gain, attack: 0.003 });
  burst(ctx, out, t, { dur: dur * 0.5, type: 'lowpass', freq: f * 5, gain: gain * 0.5, attack: 0.002 });
}

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Suara bicara (formant) ----------

const FORMANTS = {
  a: [800, 1150, 2900],
  e: [480, 1900, 2600],
  i: [300, 2250, 3000],
  o: [500, 870, 2600],
  u: [330, 760, 2400],
};

/*
 * Bukan mesin bicara. Mengikuti irama kalimat: tiap suku kata diberi formant vokalnya, konsonan
 * jadi letupan derau. Hasilnya bisikan yang nyaris terbaca, dan teksnya ditampilkan sebagai teks suara.
 */
function speak(ctx, out, t, plan, { f0 = 190, whisper = false, scale = 1, gain = 0.5, vibrato = 4.5, drift = 0.9 } = {}) {
  const dur = plan.total + 0.5;
  const master = ctx.createGain();
  master.gain.value = 0.0001;
  const src = whisper ? ctx.createBufferSource() : ctx.createOscillator();
  if (whisper) {
    src.buffer = noiseBuffer(ctx, 'white', 2);
    src.loop = true;
  } else {
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(f0, t);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = vibrato;
      const lg = ctx.createGain();
      lg.gain.value = f0 * 0.012;
      lfo.connect(lg);
      lg.connect(src.frequency);
      lfo.start(t);
      lfo.stop(t + dur);
    }
  }
  const bands = [0, 1, 2].map((i) => {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = whisper ? 5 : [7, 9, 11][i];
    const g = ctx.createGain();
    g.gain.value = [1, 0.55, 0.3][i];
    src.connect(f);
    f.connect(g);
    g.connect(master);
    return f;
  });
  const boost = whisper ? 3.2 : 2.6;
  master.connect(out);

  let syllableIndex = 0;
  for (const phrase of plan.phrases) {
    for (const s of phrase.syllables) {
      const at = t + s.at;
      const fm = FORMANTS[s.vowel];
      bands.forEach((b, i) => b.frequency.setTargetAtTime(fm[i] * scale, at, 0.025));
      if (!whisper) {
        // Nada turun pelan di sepanjang kalimat, naik sedikit di awal tiap suku kata.
        const f = f0 * (1 - (1 - drift) * (s.at / Math.max(0.5, plan.total))) * (1 + 0.03 * ((syllableIndex % 3) - 1));
        src.frequency.setTargetAtTime(f, at, 0.03);
      }
      master.gain.setTargetAtTime(gain * boost, at + 0.005, 0.02);
      master.gain.setTargetAtTime(0.0001, at + s.dur * 0.7, 0.035);
      if (s.pre === 'fric') burst(ctx, out, Math.max(t, at - 0.03), { dur: 0.08, type: 'highpass', freq: 4800, gain: gain * 0.22 });
      else if (s.pre === 'plos') burst(ctx, out, Math.max(t, at - 0.012), { dur: 0.03, type: 'bandpass', freq: 1900, q: 1.2, gain: gain * 0.3 });
      syllableIndex++;
    }
  }
  src.start(t);
  src.stop(t + dur);
  return { dur };
}

// Suara bicara: teks bawaan dan karakter suara per resep. Direktur audio memakai speechPlan()
// agar teks suara tampil mengikuti irama yang sama dengan bunyinya.
const VOICES = {
  bisik_maya: { text: ['Jangan percaya resepsionis.'], voice: { whisper: true, scale: 1.12, gain: 0.5, rate: 0.85 } },
  suara_maya: { text: ['Sekarang kamu tahu.'], voice: { whisper: false, f0: 205, scale: 1.12, gain: 0.5, vibrato: 4.2, rate: 0.8, drift: 0.88 } },
  suara_anak: { text: ['Kamu yang membuka pintu.'], voice: { whisper: false, f0: 340, scale: 1.28, gain: 0.5, vibrato: 5.5, rate: 0.85, drift: 0.9 } },
  suara_perempuan_membaca: { text: ['Nama.'], voice: { whisper: false, f0: 178, scale: 1.1, gain: 0.45, vibrato: 3.5, rate: 1, drift: 0.97 } },
  // Tiga suara di dalam rekaman kaset (Bab 2). `tape` = disaring sempit seperti suara dari pita tua.
  suara_arya_rekaman: { text: ['Maya.'], voice: { whisper: false, f0: 108, scale: 0.88, gain: 0.5, vibrato: 3.2, rate: 0.9, drift: 0.94, tape: true } },
  suara_maya_rekaman: { text: ['Ayah.'], voice: { whisper: false, f0: 208, scale: 1.12, gain: 0.5, vibrato: 4.2, rate: 0.92, drift: 0.92, tape: true } },
  suara_nara_rekaman: { text: ['Aku.'], voice: { whisper: false, f0: 168, scale: 1.02, gain: 0.5, vibrato: 3.8, rate: 0.9, drift: 0.93, tape: true } },
  // Bab 4: perempuan muda di pita perekam jalur telepon (2004), terengah dan disaring seperti suara dari saluran telepon tua.
  suara_ratna_rekaman: { text: ['Halo.'], voice: { whisper: false, f0: 236, scale: 1.16, gain: 0.5, vibrato: 4.6, rate: 0.95, drift: 0.9, tape: true } },
  // Bab 6, Tahap A. Pak Hadi di rekaman terakhir (laki-laki, rendah, berbisik tegang di lorong) dan Bu Ratna yang sekarang
  // di kaset sapaan malam. Suara Bu Ratna sengaja hampir sama dengan suara Maya di pita: nada dan irama mirip, bukan sama.
  suara_hadi_rekaman: { text: ['Nona.'], voice: { whisper: false, f0: 120, scale: 0.9, gain: 0.5, vibrato: 3, rate: 0.9, drift: 0.94, tape: true } },
  suara_ratna_sekarang: { text: ['Selamat malam.'], voice: { whisper: false, f0: 200, scale: 1.11, gain: 0.5, vibrato: 4.1, rate: 0.92, drift: 0.92, tape: true } },
  // Bab 6, Tahap B, Ending Rahasia: suara Bu Ratna yang sama dengan kaset sapaan malam, tetapi langsung di depan Nara
  // (tanpa saringan pita) dan sedikit lebih lambat. Dipakai hanya di sana.
  suara_maya_hidup: { text: ['Sekarang kamu tahu.'], voice: { whisper: false, f0: 202, scale: 1.11, gain: 0.5, vibrato: 4.1, rate: 0.82, drift: 0.9 } },
};

export function isSpeechCue(cue) {
  return Object.prototype.hasOwnProperty.call(VOICES, cue);
}

// Rencana ucapan untuk satu cue bicara; null bila cue bukan suara bicara.
export function speechPlan(cue, phrases) {
  const v = VOICES[cue];
  if (!v) return null;
  const list = phrases && phrases.length ? phrases : v.text;
  return planSpeech(list, { rate: v.voice.rate ?? 1 });
}

// Saringan pita tua: pita sempit (260 sampai 3300 Hz), membuang bass dan desis atas.
function tapeFilter(ctx, out) {
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 260;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3300;
  hp.connect(lp);
  lp.connect(out);
  return hp;
}

function speechRecipe(cue) {
  const { voice } = VOICES[cue];
  return (ctx, out, t, o = {}) => {
    const plan = speechPlan(cue, o.phrases);
    const dest = voice.tape ? tapeFilter(ctx, out) : out;
    return speak(ctx, dest, t, plan, { ...voice, f0: (voice.f0 || 190) * (o.pitch ?? 1), gain: voice.gain ?? 0.5 });
  };
}

// ---------- Bunyi benda ----------

function ring(ctx, out, t, gain = 0.3) {
  // Satu dering telepon lama: dua semburan nada ganda yang bergetar 22 kali per detik.
  for (const start of [0, 0.62]) {
    for (const f of [1400, 1750]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = gain * 0.5;
      const lfo = ctx.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = 22;
      const lg = ctx.createGain();
      lg.gain.value = gain * 0.5;
      lfo.connect(lg);
      lg.connect(g.gain);
      const env2 = ctx.createGain();
      env(env2, t + start, { attack: 0.01, peak: 1, hold: 0.42, decay: 0.05 });
      osc.connect(g);
      g.connect(env2);
      env2.connect(out);
      osc.start(t + start);
      osc.stop(t + start + 0.55);
      lfo.start(t + start);
      lfo.stop(t + start + 0.55);
    }
  }
  return 1.3;
}

export const RECIPES = {
  // Kunci diputar perlahan di lubang: masuk, gesekan, pegas pin satu per satu, gerendel bergeser.
  kunci_berputar(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    burst(ctx, out, t, { dur: 0.05, type: 'highpass', freq: 2800 * p, gain: 0.22 });
    tone(ctx, out, t, { type: 'triangle', f: 2300 * p, fEnd: 1700 * p, dur: 0.12, gain: 0.05, attack: 0.001 });
    burst(ctx, out, t + 0.35, { dur: 1.25, type: 'bandpass', freq: 900 * p, freqEnd: 1500 * p, q: 3, gain: 0.08, attack: 0.45 });
    [0, 0.16, 0.31, 0.5, 0.74, 1.04].forEach((g, i) => {
      burst(ctx, out, t + 0.55 + g, { dur: 0.045, type: 'bandpass', freq: (2100 + i * 160) * p, q: 6, gain: 0.17 });
    });
    thump(ctx, out, t + 1.75, { f: 110 * p, dur: 0.22, gain: 0.55 });
    burst(ctx, out, t + 1.75, { dur: 0.06, type: 'bandpass', freq: 1200, q: 2, gain: 0.25 });
    burst(ctx, out, t + 2.05, { dur: 0.3, type: 'lowpass', freq: 500, gain: 0.09, attack: 0.1 });
    return { dur: 2.5 };
  },

  halaman_dibalik(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    burst(ctx, out, t, { dur: 0.24, type: 'bandpass', freq: 2600 * p, freqEnd: 1500 * p, q: 0.9, gain: 0.35, attack: 0.04 });
    burst(ctx, out, t + 0.14, { dur: 0.16, type: 'highpass', freq: 3500, gain: 0.18, attack: 0.03 });
    burst(ctx, out, t + 0.33, { dur: 0.05, type: 'bandpass', freq: 900, q: 2, gain: 0.12 });
    return { dur: 0.6 };
  },

  mesin_ketik(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const count = o.count ?? 18;
    let at = t;
    for (let i = 0; i < count; i++) {
      burst(ctx, out, at, { dur: 0.022, type: 'bandpass', freq: 2300 * p, q: 3, gain: 0.26 });
      thump(ctx, out, at, { f: 150 * p, dur: 0.05, gain: 0.22 });
      at += i % 6 === 5 ? rand(0.3, 0.5) : rand(0.07, 0.19);
    }
    burst(ctx, out, at, { dur: 0.35, type: 'lowpass', freq: 1800, gain: 0.12, attack: 0.08 });
    tone(ctx, out, at + 0.25, { f: 2300 * p, dur: 0.8, gain: 0.07, attack: 0.002 });
    return { dur: at - t + 1.2 };
  },

  bisik_maya: speechRecipe('bisik_maya'),
  suara_maya: speechRecipe('suara_maya'),
  suara_anak: speechRecipe('suara_anak'),
  suara_perempuan_membaca: speechRecipe('suara_perempuan_membaca'),
  suara_arya_rekaman: speechRecipe('suara_arya_rekaman'),
  suara_maya_rekaman: speechRecipe('suara_maya_rekaman'),
  suara_nara_rekaman: speechRecipe('suara_nara_rekaman'),
  suara_ratna_rekaman: speechRecipe('suara_ratna_rekaman'),
  suara_hadi_rekaman: speechRecipe('suara_hadi_rekaman'),
  suara_ratna_sekarang: speechRecipe('suara_ratna_sekarang'),
  suara_maya_hidup: speechRecipe('suara_maya_hidup'),

  // Rantai pintu depan jatuh ke ubin teras: mata rantai berdenting satu demi satu, makin rapat, lalu dentuman terakhir.
  // `potong`: didahului gigitan gunting baja (retakan tajam dan satu nada logam yang patah).
  rantai_jatuh(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    let at = t;
    if (o.potong) {
      burst(ctx, out, at, { dur: 0.04, type: 'highpass', freq: 3600, gain: 0.5 });
      tone(ctx, out, at, { type: 'triangle', f: 1500 * p, fEnd: 420 * p, dur: 0.16, gain: 0.18, attack: 0.001 });
      thump(ctx, out, at + 0.04, { f: 140 * p, dur: 0.12, gain: 0.4 });
      at += 0.34;
    }
    const gaps = [0, 0.06, 0.11, 0.15, 0.22, 0.27, 0.37, 0.46, 0.62, 0.8, 1.05];
    gaps.forEach((g, i) => {
      const f = (3000 + ((i * 617) % 2400)) * p;
      burst(ctx, out, at + g, { dur: 0.07, type: 'bandpass', freq: f, q: 9, gain: 0.3 * (1 - i * 0.05) });
      tone(ctx, out, at + g, { type: 'triangle', f: f * 0.5, fEnd: f * 0.35, dur: 0.1, gain: 0.04, attack: 0.001 });
    });
    thump(ctx, out, at + 1.2, { f: 90 * p, dur: 0.3, gain: 0.55 });
    burst(ctx, out, at + 1.2, { dur: 0.25, type: 'lowpass', freq: 700, gain: 0.12, attack: 0.02 });
    return { dur: at - t + 1.8 };
  },

  // Sirene polisi dari jauh: dua kali naik turun yang makin keras, lalu berhenti melambat. Tanpa gambar, tanpa kejutan.
  sirene_jauh(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    osc.frequency.setValueAtTime(620 * p, t);
    let at = t;
    for (let i = 0; i < 2; i++) {
      osc.frequency.linearRampToValueAtTime(900 * p, at + 1.1);
      osc.frequency.linearRampToValueAtTime(620 * p, at + 2.2);
      g.gain.linearRampToValueAtTime(0.03 + i * 0.05, at + 1.1);
      g.gain.linearRampToValueAtTime(0.045 + i * 0.05, at + 2.2);
      at += 2.2;
    }
    osc.frequency.linearRampToValueAtTime(540 * p, at + 1.2);
    g.gain.linearRampToValueAtTime(0.0001, at + 1.2);
    osc.connect(lp);
    lp.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(at + 1.3);
    return { dur: at - t + 1.3 };
  },

  // Modem tua menyambung lewat saluran telepon: nada sambung, lalu lengkingan dua nada yang berganti cepat dan desis.
  nada_modem(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    tone(ctx, out, t, { type: 'sine', f: 425 * p, dur: 0.5, gain: 0.12, attack: 0.02, hold: 0.4 });
    let at = t + 1;
    tone(ctx, out, at, { type: 'sine', f: 2100 * p, dur: 0.3, gain: 0.12, attack: 0.01, hold: 0.7 });
    at += 1.1;
    const seq = [1200, 2400, 1200, 980, 1800, 2400, 1650, 1200, 2250, 1500, 2400, 1200];
    seq.forEach((f, i) => {
      tone(ctx, out, at + i * 0.13, { type: 'square', f: f * p, dur: 0.1, gain: 0.05, attack: 0.002 });
    });
    burst(ctx, out, at, { dur: 1.7, type: 'bandpass', freq: 2200, q: 0.7, gain: 0.07, attack: 0.3 });
    at += 1.7;
    tone(ctx, out, at, { type: 'sine', f: 425 * p, dur: 0.7, gain: 0.1, attack: 0.05, hold: 0.5 });
    return { dur: at - t + 1.3 };
  },

  // Jam dinding yang berdetak lagi: klik kering tiap detik, berhenti di detik terakhir sedikit lebih lambat.
  jam_tik(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const count = o.count ?? 5;
    for (let i = 0; i < count; i++) {
      const at = t + i * 1.0 + (i === count - 1 ? 0.06 : 0);
      burst(ctx, out, at, { dur: 0.014, type: 'bandpass', freq: 3100 * p, q: 7, gain: 0.34 });
      thump(ctx, out, at, { f: 210 * p, dur: 0.05, gain: 0.16 });
    }
    return { dur: count + 0.4 };
  },

  napas_berat(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    [0, 3.2].forEach((s) => {
      burst(ctx, out, t + s, { dur: 1.0, type: 'bandpass', freq: 700 * p, freqEnd: 1000 * p, q: 0.8, gain: 0.32, attack: 0.5 });
      burst(ctx, out, t + s + 1.35, { dur: 1.3, type: 'bandpass', freq: 900 * p, freqEnd: 450 * p, q: 0.8, gain: 0.32, attack: 0.25 });
    });
    return { dur: 6.2 };
  },

  telepon_sekali(ctx, out, t) {
    return { dur: ring(ctx, out, t, 0.32) };
  },

  telepon_jauh(ctx, out, t) {
    ring(ctx, out, t, 0.3);
    ring(ctx, out, t + 2.2, 0.3);
    return { dur: 3.6 };
  },

  ketukan_dinding(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const count = o.count ?? 3;
    const gap = o.slow ? 0.85 : 0.6;
    for (let i = 0; i < count; i++) {
      const at = t + i * (gap + rand(-0.04, 0.06));
      thump(ctx, out, at, { f: 135 * p, dur: 0.18, gain: 0.62 });
      tone(ctx, out, at, { type: 'triangle', f: 220 * p, dur: 0.45, gain: 0.07, attack: 0.002 });
    }
    return { dur: count * gap + 0.7 };
  },

  ketukan_pintu(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const n = o.count ?? 3;
    let at = t;
    for (let i = 0; i < n; i++) {
      burst(ctx, out, at, { dur: 0.05, type: 'bandpass', freq: 900 * p, q: 3, gain: 0.35 });
      thump(ctx, out, at, { f: 180 * p, dur: 0.1, gain: 0.4 });
      at += rand(0.16, 0.26);
    }
    return { dur: at - t + 0.4 };
  },

  langkah_jauh(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const count = o.count ?? Math.floor(rand(4, 8));
    const light = o.light === true;
    let at = t;
    for (let i = 0; i < count; i++) {
      thump(ctx, out, at, { f: (light ? 170 : 88) * p * rand(0.92, 1.08), dur: 0.1, gain: light ? 0.3 : 0.45 });
      burst(ctx, out, at, { dur: 0.05, type: 'lowpass', freq: 520, gain: 0.18 });
      at += light ? rand(0.28, 0.4) : rand(0.5, 0.76);
    }
    return { dur: at - t + 0.3 };
  },

  kayu_berderit(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const dur = rand(0.6, 1.3);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75 * p, t);
    for (let x = 0.04; x < dur; x += 0.04) osc.frequency.setValueAtTime(75 * p * rand(0.8, 1.35), t + x);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 8;
    f.frequency.setValueAtTime(350 * p, t);
    f.frequency.linearRampToValueAtTime(820 * p, t + dur);
    const g = ctx.createGain();
    env(g, t, { attack: dur * 0.3, peak: 1.3, hold: dur * 0.2, decay: dur * 0.5 });
    osc.connect(f);
    f.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + dur * 1.05 + 0.1);
    return { dur: dur + 0.2 };
  },

  gesekan_kursi(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    burst(ctx, out, t, { dur: 0.55, type: 'bandpass', freq: 650 * p, freqEnd: 300 * p, q: 2, gain: 0.32, attack: 0.1 });
    burst(ctx, out, t + 0.15, { dur: 0.2, type: 'bandpass', freq: 1100 * p, q: 3, gain: 0.12 });
    thump(ctx, out, t + 0.62, { f: 90 * p, dur: 0.12, gain: 0.3 });
    return { dur: 0.9 };
  },

  bisikan_tak_jelas(ctx, out, t, o = {}) {
    const syl = ['sa', 'ka', 'ha', 'ta', 'ra', 'na', 'mi', 'ti', 'su', 'ho'];
    const words = Array.from({ length: 3 }, () => Array.from({ length: Math.floor(rand(2, 4)) }, () => syl[Math.floor(Math.random() * syl.length)]).join(''));
    const plan = planSpeech(words.join(' '), { rate: 1.1 });
    return speak(ctx, out, t, plan, { whisper: true, scale: rand(0.95, 1.15) * (o.pitch ?? 1), gain: 0.35 });
  },

  tangis_anak(ctx, out, t, o = {}) {
    const plan = planSpeech('hu u hu hu u hu', { rate: 0.55 });
    return speak(ctx, out, t, plan, { whisper: false, f0: 400 * (o.pitch ?? 1), scale: 1.3, gain: 0.4, vibrato: 7, drift: 0.8 });
  },

  lift_jauh(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const dur = 3.2;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52 * p, t);
    osc.frequency.linearRampToValueAtTime(68 * p, t + dur * 0.5);
    osc.frequency.linearRampToValueAtTime(48 * p, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    const g = ctx.createGain();
    env(g, t, { attack: 1.2, peak: 0.35, hold: 0.8, decay: 1.2 });
    osc.connect(lp);
    lp.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + dur + 1.5);
    burst(ctx, out, t, { dur: dur, type: 'bandpass', freq: 320, q: 1, gain: 0.07, attack: 1.0 });
    thump(ctx, out, t + dur + 0.1, { f: 70 * p, dur: 0.3, gain: 0.35 });
    if (o.ding) tone(ctx, out, t + dur + 0.5, { f: 1046 * p, dur: 1.4, gain: 0.08, attack: 0.003 });
    return { dur: dur + (o.ding ? 2.2 : 0.8) };
  },

  tetes_air(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    tone(ctx, out, t, { f: 1250 * p, fEnd: 520 * p, dur: 0.07, gain: 0.22, attack: 0.001 });
    burst(ctx, out, t, { dur: 0.04, type: 'highpass', freq: 3500, gain: 0.07 });
    tone(ctx, out, t + 0.09, { f: 900 * p, fEnd: 480 * p, dur: 0.05, gain: 0.07, attack: 0.001 });
    return { dur: 0.4 };
  },

  pita_mundur(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const dur = 2.4;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1300 * p, t);
    osc.frequency.exponentialRampToValueAtTime(260 * p, t + dur);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const lg = ctx.createGain();
    lg.gain.value = 40;
    lfo.connect(lg);
    lg.connect(osc.frequency);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1000;
    bp.Q.value = 2;
    const g = ctx.createGain();
    env(g, t, { attack: 0.3, peak: 0.3, hold: dur * 0.5, decay: dur * 0.4 });
    osc.connect(bp);
    bp.connect(g);
    g.connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.2);
    lfo.start(t);
    lfo.stop(t + dur + 0.2);
    burst(ctx, out, t, { dur, type: 'highpass', freq: 4000, gain: 0.05, attack: 0.2 });
    return { dur: dur + 0.3 };
  },

  // Tombol PLAY pemutar kaset ditekan: klik logam, motor naik, lalu desis pita sepanjang `bed` detik
  // (bawaan 8 detik; cerita memakai bed lebih panjang agar desisnya menyambung sampai keputusan pemain).
  pita_putar(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const bed = o.bed ?? 8;
    thump(ctx, out, t, { f: 120 * p, dur: 0.12, gain: 0.45 });
    burst(ctx, out, t, { dur: 0.05, type: 'bandpass', freq: 2200, q: 3, gain: 0.25 });
    tone(ctx, out, t + 0.1, { type: 'sawtooth', f: 70 * p, fEnd: 130 * p, dur: 0.45, gain: 0.04, attack: 0.1 });

    const start = t + 0.2;
    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuffer(ctx, 'white', 2);
    hiss.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 5200;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    env(g, start, { attack: 0.5, peak: 0.05, hold: Math.max(0.1, bed - 0.9), decay: 0.4 });
    const wow = ctx.createOscillator();
    wow.frequency.value = 0.9;
    const wg = ctx.createGain();
    wg.gain.value = 0.012;
    wow.connect(wg);
    wg.connect(g.gain);
    hiss.connect(bp);
    bp.connect(g);
    g.connect(out);
    const end = start + bed + 0.1;
    hiss.start(start);
    hiss.stop(end);
    wow.start(start);
    wow.stop(end);

    const motor = ctx.createOscillator();
    motor.type = 'sine';
    motor.frequency.value = 58 * p;
    const mg = ctx.createGain();
    env(mg, start, { attack: 0.5, peak: 0.03, hold: Math.max(0.1, bed - 0.9), decay: 0.4 });
    motor.connect(mg);
    mg.connect(out);
    motor.start(start);
    motor.stop(end);
    return { dur: bed + 0.8 };
  },

  // Tombol STOP (klik berat dan roda melambat), atau (potong: true) pita terputus: satu klik tajam.
  pita_stop(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    if (o.potong) {
      burst(ctx, out, t, { dur: 0.03, type: 'bandpass', freq: 3200, q: 4, gain: 0.34 });
      burst(ctx, out, t + 0.01, { dur: 0.05, type: 'highpass', freq: 5200, gain: 0.12 });
      return { dur: 0.6 };
    }
    thump(ctx, out, t, { f: 110 * p, dur: 0.2, gain: 0.55 });
    burst(ctx, out, t, { dur: 0.05, type: 'bandpass', freq: 1400, q: 2, gain: 0.3 });
    tone(ctx, out, t + 0.05, { type: 'sawtooth', f: 140 * p, fEnd: 38 * p, dur: 0.5, gain: 0.05, attack: 0.01 });
    burst(ctx, out, t + 0.1, { dur: 0.3, type: 'lowpass', freq: 600, gain: 0.08, attack: 0.05 });
    return { dur: 1.1 };
  },

  nada_putus(ctx, out, t) {
    for (let i = 0; i < 3; i++) tone(ctx, out, t + i * 0.5, { f: 425, dur: 0.05, hold: 0.22, gain: 0.14, attack: 0.004 });
    return { dur: 1.6 };
  },

  // Dinding tebal bergeser di rel berkarat (Bab 3): geraman rendah yang naik pelan, gesekan kasar, lalu
  // dentuman berat saat berhenti. Sekitar 3,6 detik.
  dinding_bergeser(ctx, out, t, o = {}) {
    const p = o.pitch ?? 1;
    const dur = 3.1;
    const rumble = ctx.createOscillator();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(34 * p, t);
    rumble.frequency.linearRampToValueAtTime(52 * p, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 170;
    const rg = ctx.createGain();
    env(rg, t, { attack: 0.8, peak: 0.28, hold: dur - 1.6, decay: 0.8 });
    rumble.connect(lp);
    lp.connect(rg);
    rg.connect(out);
    rumble.start(t);
    rumble.stop(t + dur + 0.1);
    burst(ctx, out, t + 0.2, { dur: dur - 0.4, type: 'bandpass', freq: 420 * p, freqEnd: 260 * p, q: 1.2, gain: 0.16, attack: 0.6 });
    for (let x = 0.5; x < dur - 0.5; x += rand(0.25, 0.5)) {
      burst(ctx, out, t + x, { dur: 0.09, type: 'bandpass', freq: rand(700, 1700) * p, q: 4, gain: 0.07 });
    }
    thump(ctx, out, t + dur, { f: 62 * p, dur: 0.4, gain: 0.7 });
    burst(ctx, out, t + dur, { dur: 0.35, type: 'lowpass', freq: 300, gain: 0.25 });
    return { dur: dur + 0.6 };
  },
};

export const RECIPE_IDS = Object.freeze(Object.keys(RECIPES));
