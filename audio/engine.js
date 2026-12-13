/*
 * Mesin audio (Web Audio API). Membangun graf suara, ambience berlapis, suara berarah,
 * dan keheningan mendadak. Tidak tahu apa pun tentang cerita: ia hanya memainkan resep (synth.js)
 * dan lapisan ambience (ambience.js) yang diminta direktur (director.js).
 *
 * Graf:
 *   lapisan ambience -> ambDuck -> ambBus -> master -> kompresor -> keluaran
 *   suara efek -> rantai spasial -> sfxDuck -> sfxBus -> master
 *   rantai spasial -> kirim ke reverb -> sfxDuck
 *
 * AudioContext baru dibuat saat unlock() dipanggil dari gestur pertama pemain (aturan autoplay browser).
 * Bila Web Audio tidak ada, semua metode tetap aman dipanggil dan tidak melakukan apa-apa.
 */
import { RECIPES, burst, noiseBuffer } from './synth.js';

const DIST = {
  dekat: { gain: 1, lp: 14000, send: 0.08 },
  sedang: { gain: 0.75, lp: 6500, send: 0.18 },
  jauh: { gain: 0.5, lp: 2600, send: 0.3 },
};

function makeImpulse(ctx, seconds = 2.4, decay = 2.8) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
  }
  return buf;
}

function biquad(ctx, type, freq, q) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  if (q !== undefined) f.Q.value = q;
  return f;
}

// Rantai suara berarah. Mengembalikan node masukan.
export function makeSpatial(ctx, dest, reverbIn, { dir = 'depan', dist = 'sedang' } = {}) {
  const d = DIST[dist] || DIST.sedang;
  const input = ctx.createGain();
  let node = input;
  const chain = (n) => {
    node.connect(n);
    node = n;
  };
  const stereo = (pan) => {
    if (typeof ctx.createStereoPanner !== 'function') return;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    chain(p);
  };
  const hrtf = (x, y, z) => {
    if (typeof ctx.createPanner !== 'function') return;
    const p = ctx.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = 1;
    p.rolloffFactor = 0;
    p.positionX.value = x;
    p.positionY.value = y;
    p.positionZ.value = z;
    chain(p);
  };

  let lpFreq = d.lp;
  let gain = d.gain;
  let send = d.send;
  const side = Math.random() < 0.5 ? -1 : 1;
  switch (dir) {
    case 'kiri':
      stereo(-0.85);
      break;
    case 'kanan':
      stereo(0.85);
      break;
    case 'dekat_kiri':
      chain(biquad(ctx, 'highpass', 120));
      stereo(-0.55);
      break;
    case 'dekat_kanan':
      chain(biquad(ctx, 'highpass', 120));
      stereo(0.55);
      break;
    case 'belakang':
      lpFreq = Math.min(lpFreq, 3800);
      hrtf(0, 0, 1.6);
      break;
    case 'atas':
      lpFreq = Math.min(lpFreq, 6000);
      hrtf(0, 1.8, -0.2);
      break;
    case 'sebelah':
      lpFreq = Math.min(lpFreq, 650);
      gain *= 0.7;
      send += 0.15;
      stereo(0.6 * side);
      break;
    case 'dinding': {
      lpFreq = Math.min(lpFreq, 900);
      const pk = biquad(ctx, 'peaking', 200, 1.2);
      pk.gain.value = 6;
      chain(pk);
      stereo(0.5 * side);
      break;
    }
    case 'dekat':
    case 'depan':
    default:
      break;
  }
  const lp = biquad(ctx, 'lowpass', lpFreq);
  chain(lp);
  const g = ctx.createGain();
  g.gain.value = gain;
  chain(g);
  node.connect(dest);
  if (reverbIn) {
    const s = ctx.createGain();
    s.gain.value = send;
    node.connect(s);
    s.connect(reverbIn);
  }
  return input;
}

export function createAudioEngine({ AudioContextClass } = {}) {
  const Ctor = AudioContextClass || globalThis.AudioContext || globalThis.webkitAudioContext || null;
  let ctx = null;
  let n = null; // node-node utama
  let volumes = { master: 0.8, ambience: 0.7, effects: 0.85 };
  let ambience = null; // { id, group, layers, timers }
  let roomMix = {};
  let silenceUntil = 0;
  const live = new Set(); // simpul gain suara efek yang masih berjalan (untuk stopSfx)

  function build() {
    ctx = new Ctor({ latencyHint: 'interactive' });
    const master = ctx.createGain();
    master.gain.value = volumes.master;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 5;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    master.connect(comp);
    comp.connect(ctx.destination);

    const ambBus = ctx.createGain();
    ambBus.gain.value = volumes.ambience;
    ambBus.connect(master);
    const ambDuck = ctx.createGain();
    ambDuck.connect(ambBus);

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = volumes.effects;
    sfxBus.connect(master);
    const sfxDuck = ctx.createGain();
    sfxDuck.connect(sfxBus);

    const reverbIn = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(ctx);
    const reverbOut = ctx.createGain();
    reverbOut.gain.value = 0.6;
    reverbIn.connect(conv);
    conv.connect(reverbOut);
    reverbOut.connect(sfxDuck);

    n = { master, ambBus, ambDuck, sfxBus, sfxDuck, reverbIn };
  }

  // Dipanggil dari gestur pemain (klik atau tombol). Aman dipanggil berulang.
  function unlock() {
    if (!Ctor) return false;
    try {
      if (!ctx) build();
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }

  function ready() {
    return Boolean(ctx) && ctx.state !== 'closed';
  }

  function setVolumes(v) {
    volumes = { ...volumes, ...v };
    if (!ready()) return;
    const t = ctx.currentTime;
    n.master.gain.setTargetAtTime(volumes.master, t, 0.05);
    n.ambBus.gain.setTargetAtTime(volumes.ambience, t, 0.05);
    n.sfxBus.gain.setTargetAtTime(volumes.effects, t, 0.05);
  }

  // ---------- Ambience ----------

  function buildLayer(layer, dest, timers) {
    const mix = ctx.createGain();
    mix.gain.value = roomMix[layer.id] ?? 1;
    mix.connect(dest);
    const stops = [];

    if (layer.kind === 'noise') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx, 'pink', 4);
      src.loop = true;
      let node = src;
      if (layer.hp) {
        const hp = biquad(ctx, 'highpass', layer.hp);
        node.connect(hp);
        node = hp;
      }
      let lp = null;
      if (layer.lp) {
        lp = biquad(ctx, 'lowpass', layer.lp);
        node.connect(lp);
        node = lp;
      }
      const base = ctx.createGain();
      base.gain.value = layer.gain;
      node.connect(base);
      base.connect(mix);
      if (layer.sweep && lp) {
        const mid = (layer.sweep.lo + layer.sweep.hi) / 2;
        lp.frequency.value = mid;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = layer.sweep.rate;
        const depth = ctx.createGain();
        depth.gain.value = (layer.sweep.hi - layer.sweep.lo) / 2;
        lfo.connect(depth);
        depth.connect(lp.frequency);
        lfo.start();
        stops.push(lfo);
      }
      if (layer.mod) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = layer.mod.rate;
        const depth = ctx.createGain();
        depth.gain.value = layer.gain * layer.mod.depth;
        lfo.connect(depth);
        depth.connect(base.gain);
        lfo.start();
        stops.push(lfo);
      }
      src.start();
      stops.push(src);
    } else if (layer.kind === 'hum') {
      const lp = biquad(ctx, 'lowpass', 700);
      const base = ctx.createGain();
      base.gain.value = layer.gain;
      lp.connect(base);
      base.connect(mix);
      layer.partials.forEach((k, i) => {
        for (const detune of [0, layer.beat || 0]) {
          const osc = ctx.createOscillator();
          osc.type = i === 0 ? 'sawtooth' : 'sine';
          osc.frequency.value = layer.f * k + detune;
          const g = ctx.createGain();
          g.gain.value = (1 / k) * 0.5;
          osc.connect(g);
          g.connect(lp);
          osc.start();
          stops.push(osc);
        }
      });
    } else if (layer.kind === 'tick') {
      let flip = false;
      const id = setInterval(() => {
        if (!ready() || ctx.state !== 'running') return;
        flip = !flip;
        burst(ctx, mix, ctx.currentTime + 0.02, { dur: 0.018, type: 'bandpass', freq: flip ? 3100 : 2500, q: 7, gain: layer.gain * 6 });
      }, layer.interval * 1000);
      timers.push(() => clearInterval(id));
    } else if (layer.kind === 'drip') {
      let alive = true;
      const loop = () => {
        if (!alive) return;
        const wait = (1000 / layer.rate) * (0.4 + Math.random() * 1.2);
        const id = setTimeout(() => {
          if (alive && ready() && ctx.state === 'running') RECIPES.tetes_air(ctx, mix, ctx.currentTime + 0.02, { pitch: 0.85 + Math.random() * 0.3 });
          loop();
        }, wait);
        timers.push(() => clearTimeout(id));
      };
      loop();
      timers.push(() => {
        alive = false;
      });
    }
    return { id: layer.id, mix, stops };
  }

  function startAmbience(id, profile) {
    if (!ready()) return;
    if (ambience && ambience.id === id) return;
    stopAmbience(2.0);
    const group = ctx.createGain();
    group.gain.value = 0.0001;
    group.connect(n.ambDuck);
    const timers = [];
    const layers = profile.layers.map((l) => buildLayer(l, group, timers));
    group.gain.setTargetAtTime(1, ctx.currentTime, 0.9);
    ambience = { id, group, layers, timers };
  }

  function stopAmbience(fadeSeconds = 1.2) {
    if (!ambience) return;
    const old = ambience;
    ambience = null;
    old.timers.forEach((stop) => stop());
    if (!ready()) return;
    const t = ctx.currentTime;
    old.group.gain.setTargetAtTime(0.0001, t, fadeSeconds / 4);
    setTimeout(() => {
      for (const l of old.layers) {
        for (const s of l.stops) {
          try {
            s.stop();
          } catch (e) {
            /* sudah berhenti */
          }
        }
      }
      try {
        old.group.disconnect();
      } catch (e) {
        /* sudah lepas */
      }
    }, fadeSeconds * 1000 + 500);
  }

  // Pengali volume per lapisan menurut ruangan; berubah halus.
  function setRoomMix(mix) {
    roomMix = mix || {};
    if (!ready() || !ambience) return;
    const t = ctx.currentTime;
    for (const l of ambience.layers) l.mix.gain.setTargetAtTime(roomMix[l.id] ?? 1, t, 0.6);
  }

  // ---------- Efek ----------

  // Mengembalikan durasi dalam milidetik (perkiraan bila tak ada audio).
  function play(cue, opts = {}) {
    const recipe = RECIPES[cue];
    if (!recipe || !ready() || ctx.state !== 'running') return { durationMs: 0, played: false };
    const t = ctx.currentTime + 0.03;
    const gain = ctx.createGain();
    gain.gain.value = opts.gain ?? 1;
    const input = makeSpatial(ctx, n.sfxDuck, n.reverbIn, { dir: opts.dir, dist: opts.dist });
    gain.connect(input);
    const res = recipe(ctx, gain, t, opts);
    const ms = Math.round(res.dur * 1000);
    live.add(gain);
    setTimeout(() => {
      live.delete(gain);
      try {
        gain.disconnect();
        input.disconnect();
      } catch (e) {
        /* sudah lepas */
      }
    }, ms + 2500);
    return { durationMs: ms, played: true };
  }

  // Memotong semua suara efek yang sedang berjalan (turun cepat lalu dilepas). Ambience tidak tersentuh.
  // Mengembalikan jumlah suara yang dipotong.
  function stopSfx(fadeSeconds = 0.3) {
    if (!ready()) return 0;
    const t = ctx.currentTime;
    const fade = Math.max(0.01, fadeSeconds);
    let count = 0;
    for (const g of live) {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0001, t + fade);
      setTimeout(() => {
        try {
          g.disconnect();
        } catch (e) {
          /* sudah lepas */
        }
      }, fade * 1000 + 100);
      count++;
    }
    live.clear();
    return count;
  }

  // Keheningan mendadak: ambience (dan bila total, semua suara) turun cepat lalu kembali pelan.
  function silence(ms, { total = false } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime;
    const back = t + ms / 1000;
    silenceUntil = back;
    const buses = total ? [n.ambDuck, n.sfxDuck] : [n.ambDuck];
    for (const duck of buses) {
      const p = duck.gain;
      p.cancelScheduledValues(t);
      p.setValueAtTime(p.value, t);
      p.linearRampToValueAtTime(0.0001, t + 0.15);
      p.setValueAtTime(0.0001, back);
      p.linearRampToValueAtTime(1, back + 1.6);
    }
  }

  function isSilent() {
    return ready() && ctx.currentTime < silenceUntil;
  }

  function suspend() {
    if (ready() && ctx.state === 'running') ctx.suspend();
  }

  function resume() {
    if (ready() && ctx.state === 'suspended') ctx.resume();
  }

  function dispose() {
    stopAmbience(0.2);
    if (ready()) setTimeout(() => ctx && ctx.close().catch(() => {}), 800);
  }

  return {
    available: Boolean(Ctor),
    unlock,
    setVolumes,
    startAmbience,
    stopAmbience,
    setRoomMix,
    play,
    stopSfx,
    silence,
    isSilent,
    suspend,
    resume,
    dispose,
    get state() {
      return ctx ? ctx.state : 'belum_dibuat';
    },
    get context() {
      return ctx;
    },
  };
}
