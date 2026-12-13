/*
 * Gambar ruangan: SVG buatan sendiri (tanpa file gambar, tanpa jaringan). Setiap fungsi menerima
 * `artState` dari data ruangan dan mengembalikan string SVG. Modul ini murni (tanpa DOM) supaya
 * bisa diuji di Node. Animasi memakai kelas CSS (src/styles/main.css) yang mati saat gerakan dikurangi.
 *
 * Koordinat: viewBox 160 x 100. Posisi hotspot di story/bab1/rooms.js dalam persen panggung,
 * jadi x hotspot dikali 1,6 dan y dikali 1 untuk mencocokkannya ke gambar.
 *
 * Catatan CSP: tidak ada atribut `style` di sini (diblokir style-src 'self'). Semua pakai atribut presentasi.
 */
import { clockAngles } from './model.js';
import { PELAT } from '../../data/pelat.js';

export const ART_IDS = ['lobi', 'lorong_3', 'kamar_307', 'ruang_arsip', 'pelat_dinding', 'ruang_rekam'];

const f = (n) => Math.round(n * 100) / 100;

function wrap(id, label, inner) {
  return (
    `<svg class="art art-${id}" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" role="img" ` +
    `aria-label="${label}" focusable="false" preserveAspectRatio="xMidYMid meet">` +
    `<defs><radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#000" stop-opacity="0.62"/></radialGradient>` +
    `<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f2c27a" stop-opacity="0.6"/>` +
    `<stop offset="1" stop-color="#f2c27a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cold" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8fb4d9" stop-opacity="0.45"/>` +
    `<stop offset="1" stop-color="#8fb4d9" stop-opacity="0"/></radialGradient></defs>` +
    inner +
    `<rect width="160" height="100" fill="url(#vig)"/></svg>`
  );
}

function rain(x0, x1, y0, y1, count, seed = 1) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + (((i * 37 + seed * 11) % 100) / 100) * (x1 - x0);
    const len = (y1 - y0) * (0.5 + ((i * 53 + seed) % 40) / 100);
    const top = y0 + (((i * 29 + seed * 7) % 60) / 100) * (y1 - y0) * 0.4;
    out += `<line class="rain-line d${i % 3}" x1="${f(x)}" y1="${f(top)}" x2="${f(x - 1.2)}" y2="${f(top + len)}" stroke="#8fb0cf" stroke-width="0.35" stroke-opacity="0.55" stroke-dasharray="2.6 4.4"/>`;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
function lobi(s) {
  const dim = Boolean(s.dim);
  const rec = s.receptionist !== false;
  const { hour, minute } = clockAngles(s.clock || '23.40');
  let hooks = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 80 + c * 4.4;
      const y = 19 + r * 5;
      hooks += `<circle cx="${f(x)}" cy="${y}" r="0.7" fill="#c9a24f"/>`;
      const isKey307 = r === 1 && c === 4;
      if (isKey307) {
        if (s.key307) {
          hooks += `<rect x="${f(x - 1.1)}" y="${y + 0.6}" width="2.2" height="3.4" rx="0.4" fill="#e6c25a" stroke="#6a4e12" stroke-width="0.2"/><circle cx="${f(x)}" cy="${f(y + 1.6)}" r="0.45" fill="#6a4e12"/>`;
        }
      } else if ((r * 9 + c) % 3 !== 2) {
        hooks += `<rect x="${f(x - 0.8)}" y="${y + 0.6}" width="1.6" height="2.6" rx="0.3" fill="${(r + c) % 2 ? '#7d6a48' : '#8f8f86'}"/>`;
      }
    }
  }
  let steps = '';
  for (let i = 0; i < 6; i++) {
    steps += `<rect x="${130 + i * 4}" y="${70 - (i + 1) * 5}" width="${26 - i * 4}" height="5" fill="${i % 2 ? '#2a2f3a' : '#323845'}" stroke="#12151b" stroke-width="0.25"/>`;
  }
  let tiles = '';
  for (const x of [-40, 0, 40, 80, 120, 160, 200]) {
    tiles += `<line x1="${f(80 + (x - 80) * 0.2)}" y1="70" x2="${x}" y2="100" stroke="#303847" stroke-width="0.35" stroke-opacity="0.7"/>`;
  }
  for (const y of [76, 84, 94]) tiles += `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#303847" stroke-width="0.3" stroke-opacity="0.6"/>`;

  return wrap(
    'lobi',
    'Lobi Hotel Aruna: meja resepsionis, papan kunci, jam dinding, lift, dan tangga',
    `<defs><linearGradient id="lbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a22"/><stop offset="1" stop-color="#202733"/></linearGradient>` +
      `<linearGradient id="lbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1f29"/><stop offset="1" stop-color="#0e1117"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#lbWall)"/>` +
      `<rect y="56" width="160" height="14" fill="#1b212b"/><rect y="56" width="160" height="0.8" fill="#10141a"/>` +
      `<rect y="70" width="160" height="30" fill="url(#lbFloor)"/>${tiles}` +
      // jendela hujan
      `<rect x="5" y="11" width="30" height="40" fill="#2a303a"/><rect x="6.5" y="12.5" width="27" height="37" fill="#0b1119"/>` +
      `<ellipse cx="20" cy="31" rx="14" ry="19" fill="url(#cold)"/>` +
      rain(7, 33, 13, 49, 14) +
      `<line x1="20" y1="12.5" x2="20" y2="49.5" stroke="#2a303a" stroke-width="1"/><line x1="6.5" y1="31" x2="33.5" y2="31" stroke="#2a303a" stroke-width="1"/>` +
      `<rect x="4" y="50" width="32" height="2" fill="#2a303a"/>` +
      // sofa
      `<rect x="8" y="58" width="32" height="13" rx="2" fill="#3a2229"/><rect x="8" y="55" width="32" height="6" rx="2" fill="#4a2b33"/><rect x="10" y="71" width="2" height="3" fill="#15100f"/><rect x="36" y="71" width="2" height="3" fill="#15100f"/>` +
      // lift
      `<rect x="44" y="24" width="24" height="46" fill="#2a2f3a" stroke="#0c0e12" stroke-width="0.6"/>` +
      `<rect x="46" y="28" width="10" height="40" fill="#586070"/><rect x="56" y="28" width="10" height="40" fill="#4f5766"/>` +
      `<rect x="46" y="28" width="1.4" height="40" fill="#7b8596" fill-opacity="0.5"/><rect x="55.6" y="28" width="0.8" height="40" fill="#14171d"/>` +
      `<rect x="49" y="36" width="14" height="6" fill="#e8e1c8"/><text x="56" y="40.4" font-size="3.4" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#7a1f1f">RUSAK</text>` +
      `<rect x="51" y="25.2" width="10" height="1.8" fill="#2a0e0e"/><circle cx="56" cy="26.1" r="0.8" fill="#c0392b"/>` +
      // papan kunci
      `<rect x="76" y="14" width="41" height="18" fill="#3b2b1f" stroke="#1b120b" stroke-width="0.5"/>${hooks}` +
      // jam dinding
      `<circle cx="135" cy="22" r="9.4" fill="#2b2218"/><circle cx="135" cy="22" r="8.3" fill="#d9d3c0"/>` +
      `<line x1="135" y1="14.6" x2="135" y2="15.8" stroke="#2b2218" stroke-width="0.5"/><line x1="135" y1="28.2" x2="135" y2="29.4" stroke="#2b2218" stroke-width="0.5"/>` +
      `<line x1="127.6" y1="22" x2="128.8" y2="22" stroke="#2b2218" stroke-width="0.5"/><line x1="141.2" y1="22" x2="142.4" y2="22" stroke="#2b2218" stroke-width="0.5"/>` +
      `<line x1="135" y1="22" x2="135" y2="17.6" stroke="#2b2218" stroke-width="0.9" stroke-linecap="round" transform="rotate(${f(hour)} 135 22)"/>` +
      `<line x1="135" y1="22" x2="135" y2="15.6" stroke="#2b2218" stroke-width="0.55" stroke-linecap="round" transform="rotate(${f(minute)} 135 22)"/>` +
      `<circle cx="135" cy="22" r="0.8" fill="#7a1f1f"/>` +
      // tangga
      `<rect x="130" y="30" width="26" height="40" fill="#10131a"/>${steps}` +
      `<line x1="128" y1="68" x2="156" y2="36" stroke="#6b5a3e" stroke-width="0.8"/>` +
      // resepsionis atau kursi kosong
      (rec
        ? `<path d="M86 53 Q87 44 96 43 Q105 44 106 53 Z" fill="#2d3a4a"/><circle cx="96" cy="37" r="4.4" fill="#c79a78"/><path d="M91.4 36.4 Q91.6 31.2 96 31.2 Q100.4 31.2 100.6 36.4 Q96 33.4 91.4 36.4 Z" fill="#15110e"/>`
        : `<rect x="89" y="39" width="14" height="15" rx="3" fill="#252a35"/><rect x="91" y="41" width="10" height="11" rx="2" fill="#1d212a"/>`) +
      // meja
      `<polygon points="72,52 122,52 126,64 68,64" fill="#4d3524"/><rect x="68" y="64" width="58" height="16" fill="#36251a"/><rect x="68" y="78.5" width="58" height="1.5" fill="#1d130c"/>` +
      `<polygon points="99,56 108,54.4 117,56 117,64 108,62.4 99,64" fill="#d8d0b8" stroke="#8a7f62" stroke-width="0.25"/><line x1="108" y1="54.6" x2="108" y2="62.4" stroke="#8a7f62" stroke-width="0.35"/>` +
      `<line x1="101" y1="58" x2="106.4" y2="57.2" stroke="#7a7058" stroke-width="0.25"/><line x1="101" y1="60" x2="106.4" y2="59.2" stroke="#7a7058" stroke-width="0.25"/>` +
      `<line x1="109.6" y1="57.2" x2="115" y2="58" stroke="#7a7058" stroke-width="0.25"/><line x1="109.6" y1="59.2" x2="115" y2="60" stroke="#7a7058" stroke-width="0.25"/>` +
      // Bab 2: laci meja (kunci arsip) dan pintu arsip di dinding sebelah papan kunci
      (s.drawer ? `<rect x="80" y="67.6" width="11" height="5.4" fill="#2a1c12" stroke="#150e08" stroke-width="0.3"/><circle cx="85.5" cy="70.3" r="0.65" fill="#c9a24f"/>` : '') +
      (s.arsipDoor
        ? `<rect x="118" y="33.6" width="10" height="19" fill="#2b2118" stroke="#0c0805" stroke-width="0.4"/><rect x="119.4" y="35" width="7.2" height="16.2" fill="none" stroke="#1b130c" stroke-width="0.3"/>` +
          `<rect x="119.4" y="37" width="7.2" height="2.6" fill="#b79a3c"/><text x="123" y="38.9" font-size="1.7" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">ARSIP</text>` +
          `<circle cx="125.6" cy="44.6" r="0.55" fill="#b79a3c"/>`
        : '') +
      // lampu meja dan cangkir
      `<ellipse cx="79" cy="53" rx="2.8" ry="0.9" fill="#1b1b1b"/><line x1="79" y1="53" x2="79" y2="47" stroke="#1b1b1b" stroke-width="0.7"/>` +
      `<polygon points="74.6,43.5 83.4,43.5 85.4,49 72.6,49" fill="${dim ? '#1f3b30' : '#2f6e55'}"/>` +
      (dim ? '' : `<ellipse class="lamp-glow" cx="79" cy="55" rx="28" ry="14" fill="url(#glow)"/><polygon points="74.6,49 83.4,49 96,56 62,56" fill="#f2c27a" fill-opacity="0.06"/>`) +
      (rec
        ? ''
        : `<ellipse cx="85" cy="58" rx="2.6" ry="0.9" fill="#d9d3c0"/><path d="M82.4 58 L83 61.4 Q85 62.6 87 61.4 L87.6 58 Z" fill="#d9d3c0"/>` +
          `<path class="steam" d="M84 56 Q82.8 54 84.4 52.4 Q86 50.8 84.8 49" fill="none" stroke="#d9d3c0" stroke-width="0.5" stroke-opacity="0.7"/>` +
          `<path class="steam s2" d="M86.4 56 Q85.2 54.2 86.6 52.8" fill="none" stroke="#d9d3c0" stroke-width="0.45" stroke-opacity="0.6"/>`) +
      (dim ? `<rect width="160" height="100" fill="#04060a" fill-opacity="0.4"/>` : ''),
  );
}

// ---------------------------------------------------------------------------------------------
const slope = 38 / 70;
const leftTop = (x) => slope * x;
const rightTop = (x) => slope * (160 - x);

function lorong(s) {
  let stripes = '';
  for (let x = 6; x < 70; x += 8) {
    stripes += `<line x1="${x}" y1="${f(leftTop(x))}" x2="${x}" y2="${f(100 - leftTop(x))}" stroke="#3d2a33" stroke-width="0.45"/>`;
  }
  for (let x = 94; x < 160; x += 8) {
    stripes += `<line x1="${x}" y1="${f(rightTop(x))}" x2="${x}" y2="${f(100 - rightTop(x))}" stroke="#382630" stroke-width="0.45"/>`;
  }
  let runner = '';
  for (const x of [-10, 30, 130, 170]) {
    runner += `<line x1="${x}" y1="100" x2="${f(80 + (x - 80) * 0.12)}" y2="62" stroke="#5a1f26" stroke-width="0.5" stroke-opacity="0.8"/>`;
  }
  // Bab 2: lorong bertambah panjang. Pintu-pintu baru dengan nomor menurun, makin kecil ke arah ujung.
  const door = (x0, x1, side, label) => {
    const wallTop = (x) => (side === 'left' ? leftTop(x) : rightTop(x));
    const top = (x) => f(wallTop(x) + 0.13 * (100 - 2 * wallTop(x)));
    const bot = (x) => f(100 - wallTop(x) - 0.015 * (100 - 2 * wallTop(x)));
    const mid = (x0 + x1) / 2;
    return (
      `<polygon points="${x0},${top(x0)} ${x1},${top(x1)} ${x1},${bot(x1)} ${x0},${bot(x0)}" fill="${side === 'left' ? '#33211a' : '#2e1e17'}" stroke="#120a06" stroke-width="0.35"/>` +
      `<rect x="${f(mid - 1.4)}" y="${f(top(mid) + 4)}" width="2.8" height="1.8" fill="#c9a24f"/>` +
      `<text x="${mid}" y="${f(top(mid) + 5.4)}" font-size="1.3" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">${label}</text>`
    );
  };
  const extra = s.longer
    ? door(44, 49, 'left', '305') + door(53, 57, 'left', '303') + door(61, 64.5, 'left', '301') +
      door(103, 108, 'right', '304') + door(96, 100.4, 'right', '302')
    : '';
  // Bab 3: setelah dinding Kamar 307 terbuka, kedipnya tidak teratur (tetap di bawah tiga kedip per detik).
  const flick = s.flickerHard ? ' flick-hard' : s.flicker ? ' flick' : '';
  const sconce = (x, y) =>
    `<ellipse class="sconce-glow${flick}" cx="${x}" cy="${y}" rx="9" ry="12" fill="url(#glow)"/>` +
    `<rect x="${x - 1}" y="${y - 2.4}" width="2" height="4.8" rx="0.8" fill="#f6d9a0"/><rect x="${x - 1.8}" y="${y + 2.4}" width="3.6" height="0.9" fill="#2b2218"/>`;
  const ajarGap = s.door307Ajar
    ? `<polygon points="37.4,26.6 40.5,29 40.5,78 37.4,80.6" fill="#030304"/><polygon points="37,26.4 37.9,26.8 37.9,80.4 37,80.8" fill="#8fb4d9" fill-opacity="0.4"/>`
    : '';
  return wrap(
    'lorong_3',
    s.longer
      ? 'Lorong lantai 3 yang lebih panjang: pintu 307 di kiri, pintu-pintu baru di kedua dinding, pintu utilitas di ujung, lukisan berkabut'
      : 'Lorong lantai 3: pintu 307 di kiri, pintu 306 di kanan, pintu utilitas di ujung, lukisan berkabut',
    `<rect width="160" height="100" fill="#0a0b0f"/>` +
      `<polygon points="0,0 160,0 90,38 70,38" fill="#12151c"/>` +
      `<polygon points="0,0 70,38 70,62 0,100" fill="#2a1f25"/><polygon points="160,0 90,38 90,62 160,100" fill="#251b21"/>` +
      `<polygon points="0,100 160,100 90,62 70,62" fill="#36151a"/>${runner}${stripes}` +
      `<rect x="70" y="38" width="20" height="24" fill="#12141a"/>` +
      // pintu utilitas
      `<rect x="74" y="38" width="12" height="24" fill="#5a606a" stroke="#1a1d23" stroke-width="0.4"/><rect x="75.2" y="39.4" width="9.6" height="21.2" fill="none" stroke="#434852" stroke-width="0.35"/>` +
      `<circle cx="84" cy="51" r="1.1" fill="#b9b05a"/><rect x="82.9" y="51.4" width="2.2" height="2.4" rx="0.3" fill="#a79d47"/>` +
      extra +
      // lampu dinding
      sconce(14, 36) +
      sconce(52, 41) +
      sconce(106, 41) +
      // pintu 307
      `<polygon points="27.7,24 40.5,29 40.5,78 27.7,84" fill="#3b2418" stroke="#120a06" stroke-width="0.5"/>` +
      `<polygon points="30,30 38.4,33.4 38.4,50 30,48.4" fill="none" stroke="#24150d" stroke-width="0.5"/><polygon points="30,53 38.4,54 38.4,72 30,76" fill="none" stroke="#24150d" stroke-width="0.5"/>` +
      `<rect x="31.2" y="39" width="5.6" height="3.4" fill="#c9a24f"/><text x="34" y="41.6" font-size="2.3" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">307</text>` +
      `<circle cx="38.2" cy="58" r="0.8" fill="#c9a24f"/>${ajarGap}` +
      // pintu 306
      `<polygon points="138,21 152,15 152,90 138,85" fill="#33211a" stroke="#120a06" stroke-width="0.5"/>` +
      `<polygon points="140,28 150,24 150,48 140,46" fill="none" stroke="#21140f" stroke-width="0.5"/>` +
      `<rect x="141.4" y="40" width="6" height="3.6" fill="#c9a24f" transform="rotate(-6 144 42)"/><text x="144.4" y="42.6" font-size="2.3" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08" transform="rotate(-6 144 42)">306</text>` +
      `<circle cx="140" cy="60" r="0.8" fill="#c9a24f"/>` +
      // lukisan kabut (miring)
      `<polygon points="117.6,34.8 130.4,31.4 130.4,52 117.6,47.4" fill="#1b1410" stroke="#6b5a3e" stroke-width="0.6"/>` +
      `<polygon points="119.2,36 129,33.4 129,50.6 119.2,46.4" fill="#5a6b78"/>` +
      `<polygon points="119.2,46.4 122.6,40 125,44 127.6,37.4 129,40 129,50.6" fill="#33414d"/>` +
      `<polygon points="119.2,44.6 129,43.6 129,50.6 119.2,46.4" fill="#aab6bf" fill-opacity="0.55"/>` +
      // tangga turun di belakang
      `<polygon points="62,100 98,100 93,90 67,90" fill="#07080a"/><line x1="67" y1="90" x2="93" y2="90" stroke="#6b5a3e" stroke-width="0.7"/>` +
      `<line x1="70" y1="93" x2="90" y2="93" stroke="#1d2027" stroke-width="0.5"/><line x1="66" y1="96.4" x2="94" y2="96.4" stroke="#1d2027" stroke-width="0.5"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
function kamar(s) {
  let bars = '';
  for (let x = 89.5; x <= 135; x += 3) bars += `<line x1="${x}" y1="40" x2="${x}" y2="57" stroke="#1a1a1d" stroke-width="0.8"/>`;
  let planks = '';
  for (const y of [68, 76, 85, 95]) planks += `<line x1="0" y1="${y}" x2="160" y2="${y}" stroke="#1b1411" stroke-width="0.35"/>`;
  let peel = '';
  if (s.wallTorn) {
    peel =
      `<polygon points="122,13 134,13 134,23 128.4,23 124.6,18.4 122,17" fill="#0e0c0a"/>` +
      (s.gapEmpty
        ? ''
        : `<polygon points="126,17.4 131.6,16.6 132.2,21.2 126.6,21.8" fill="#d8bf6a" stroke="#8a7437" stroke-width="0.2"/><line x1="127.4" y1="18.6" x2="130.6" y2="18.2" stroke="#8a7437" stroke-width="0.25"/>`) +
      `<polygon points="122,13 128.4,13 125.4,19.6 122,17.2" fill="#4a6055" stroke="#26332c" stroke-width="0.25"/>`;
  }
  // Bab 3: pelat kuningan di balik kertas dinding yang sobek, lalu lubang ke ruang rekam setelah dinding bergeser.
  let wall = '';
  if (s.wallOpen) {
    let foam = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) foam += `<rect x="${91.4 + c * 5.9}" y="${6.4 + r * 7.6}" width="5.4" height="7" fill="${(r + c) % 2 ? '#4a3d22' : '#3a2f1a'}"/>`;
    wall =
      `<defs><linearGradient id="kmOpen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0b25f" stop-opacity="0.5"/><stop offset="1" stop-color="#e0b25f" stop-opacity="0.1"/></linearGradient></defs>` +
      `<rect x="88.6" y="4" width="33.4" height="34" fill="#0a0806"/>${foam}` +
      `<rect x="90" y="5.4" width="30.6" height="31.4" fill="url(#kmOpen)"/>` +
      `<ellipse class="lamp-glow" cx="104" cy="14" rx="16" ry="12" fill="url(#glow)"/>` +
      `<rect x="88.6" y="4" width="1.4" height="34" fill="#050403"/><rect x="122" y="2" width="9" height="36" fill="#000" fill-opacity="0.35"/><rect x="121.4" y="2" width="1.2" height="36" fill="#050403"/>`;
  } else if (s.plateFound) {
    const dots = [[101.2, 14.5], [104.4, 14.5], [107.6, 14.5], [110.8, 14.5], [102.8, 18.6], [106, 18.6], [109.2, 18.6]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.85" fill="#7d5f22" stroke="#3a2a0d" stroke-width="0.25"/>`)
      .join('');
    wall =
      `<polygon points="96,9.4 115,8.4 117.4,16 114.6,25 98,24 95.4,16.4" fill="#0e0c0a"/>` +
      `<polygon points="96,9.4 102,9 98.6,14.6 95.6,15" fill="#4a6055" stroke="#26332c" stroke-width="0.25"/>` +
      `<polygon points="115,8.4 117.4,16 113.4,12.6" fill="#4a6055" stroke="#26332c" stroke-width="0.25"/>` +
      `<rect x="99" y="11.2" width="14" height="10.6" rx="0.6" fill="#b48c3c" stroke="#5a431a" stroke-width="0.3"/>` +
      `<rect x="99.6" y="11.8" width="12.8" height="1.4" fill="#d6b266" fill-opacity="0.5"/>${dots}`;
  }
  return wrap(
    'kamar_307',
    s.wallOpen
      ? 'Kamar 307: dinding di belakang ranjang terbuka, lubang gelap berbingkai cahaya kuning, lemari, jendela berhujan, meja telepon, dan pintu ke lorong'
      : s.plateFound
        ? 'Kamar 307: pelat kuningan kecil dengan tujuh paku di balik kertas dinding yang sobek, ranjang besi, lemari, jendela berhujan, dan pintu ke lorong'
        : 'Kamar 307: ranjang besi, lemari, jendela berhujan, meja telepon, dan pintu ke lorong',
    `<defs><pattern id="kmPaper" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#26332e"/>` +
      `<circle cx="2" cy="2" r="0.9" fill="#34463e"/><circle cx="6" cy="6" r="0.9" fill="#34463e"/><circle cx="6" cy="2" r="0.35" fill="#3f554b"/><circle cx="2" cy="6" r="0.35" fill="#3f554b"/></pattern>` +
      `<linearGradient id="kmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d14"/><stop offset="1" stop-color="#120c08"/></linearGradient>` +
      `<linearGradient id="kmGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a28"/><stop offset="1" stop-color="#1b2a3b"/></linearGradient></defs>` +
      `<rect width="160" height="62" fill="url(#kmPaper)"/><rect y="58" width="160" height="3.4" fill="#1b1b1a"/>` +
      `<rect y="61.4" width="160" height="38.6" fill="url(#kmFloor)"/>${planks}` +
      // dinding sisi kiri dan pintu
      `<rect x="0" y="0" width="18" height="100" fill="#181f1c"/><rect x="17.4" y="0" width="0.8" height="100" fill="#0a0e0c"/>` +
      `<rect x="1.6" y="33.6" width="14.8" height="58.8" fill="#1d1712" stroke="#0a0705" stroke-width="0.5"/><rect x="2.8" y="35" width="12.4" height="56" fill="#33231a"/>` +
      `<rect x="4.4" y="38" width="9.2" height="21" fill="none" stroke="#22150f" stroke-width="0.5"/><rect x="4.4" y="63" width="9.2" height="24" fill="none" stroke="#22150f" stroke-width="0.5"/>` +
      `<circle cx="13.4" cy="64" r="1" fill="#c9a24f"/><line x1="11.4" y1="55" x2="14.4" y2="55" stroke="#9a9a98" stroke-width="0.5"/><circle cx="11.2" cy="55" r="0.55" fill="#9a9a98"/>` +
      // jendela
      `<rect x="21" y="11" width="32.4" height="32" fill="#1b1f24"/><rect x="22.6" y="12.6" width="29.2" height="28.8" fill="url(#kmGlass)"/>` +
      `<ellipse cx="37.2" cy="27" rx="14" ry="14" fill="url(#cold)"/>` +
      rain(23, 51, 13, 40, 12, 3) +
      `<line x1="37.2" y1="12.6" x2="37.2" y2="41.4" stroke="#1b1f24" stroke-width="0.9"/><line x1="22.6" y1="27" x2="51.8" y2="27" stroke="#1b1f24" stroke-width="0.9"/>` +
      `<rect x="20" y="43" width="34.4" height="1.8" fill="#1b1f24"/>` +
      `<path class="sway" d="M21 9 H31.4 Q29.4 22 31.6 32 Q29.6 40 31 46 H21 Z" fill="#4a2a30"/><path d="M26 9 Q24.6 24 26.4 46" fill="none" stroke="#2f1a1e" stroke-width="0.5"/>` +
      `<path d="M43.4 9 H54 V46 H43 Q44.4 30 43.4 9 Z" fill="#432529"/>` +
      // lemari
      `<rect x="55" y="18.4" width="18" height="2" fill="#2a1d14"/><rect x="56" y="20.4" width="16" height="43.6" fill="#3a2a1e" stroke="#150e08" stroke-width="0.4"/>` +
      `<line x1="64" y1="21" x2="64" y2="64" stroke="#150e08" stroke-width="0.5"/><rect x="58" y="23" width="5" height="17" fill="none" stroke="#24180f" stroke-width="0.35"/><rect x="65" y="23" width="5" height="17" fill="none" stroke="#24180f" stroke-width="0.35"/>` +
      `<circle cx="62.6" cy="46" r="0.6" fill="#c9a24f"/><circle cx="65.4" cy="46" r="0.6" fill="#c9a24f"/>` +
      // meja samping dan lampu
      `<rect x="74" y="56" width="10" height="12" fill="#3b2a1d" stroke="#150e08" stroke-width="0.35"/><line x1="74" y1="61" x2="84" y2="61" stroke="#150e08" stroke-width="0.4"/><circle cx="79" cy="58.6" r="0.5" fill="#c9a24f"/>` +
      `<ellipse cx="79" cy="56" rx="2.4" ry="0.8" fill="#1b1b1b"/><line x1="79" y1="56" x2="79" y2="50" stroke="#1b1b1b" stroke-width="0.7"/>` +
      `<polygon points="75,46 83,46 85,52 73,52" fill="#c99a45"/><ellipse class="lamp-glow" cx="79" cy="52" rx="20" ry="16" fill="url(#glow)"/>` +
      // ranjang besi
      `<rect x="87" y="38.6" width="50" height="1.4" fill="#1a1a1d"/>${bars}<rect x="87" y="56" width="1.4" height="14" fill="#1a1a1d"/><rect x="135.6" y="56" width="1.4" height="14" fill="#1a1a1d"/>` +
      `<rect x="86.4" y="56" width="51.2" height="12" rx="1.5" fill="#cfcab9"/><rect x="90" y="52.4" width="15" height="5" rx="2" fill="#e2dece"/>` +
      `<rect x="107" y="57.6" width="30.6" height="10.4" rx="1" fill="#b9b29a"/><rect x="86.4" y="66.4" width="51.2" height="2" fill="#8d8670"/>` +
      `<rect x="89" y="70" width="46" height="12" fill="#06070a" fill-opacity="0.75"/>` +
      // celah di dinding
      peel +
      wall +
      // meja telepon
      `<rect x="141" y="62" width="18" height="2.6" fill="#3b2a1d"/><line x1="142.6" y1="64.6" x2="142.6" y2="82" stroke="#2a1d14" stroke-width="1"/><line x1="157.4" y1="64.6" x2="157.4" y2="82" stroke="#2a1d14" stroke-width="1"/>` +
      `<polygon points="144,58 156,58 158,62 142,62" fill="#0f1012"/><circle cx="150" cy="59.8" r="2.2" fill="none" stroke="#8a8a8a" stroke-width="0.4"/><circle cx="150" cy="59.8" r="0.5" fill="#8a8a8a"/>` +
      `<rect x="143" y="54.6" width="14" height="3.2" rx="1.4" fill="#141517"/><path d="M143 56 Q139 62 142.6 63.6" fill="none" stroke="#141517" stroke-width="0.5"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
function arsip(s) {
  let boxes = '';
  const shelfYs = [27, 40, 53, 66];
  shelfYs.forEach((y, r) => {
    boxes += `<rect x="10" y="${y}" width="46" height="1.4" fill="#2a1d14"/>`;
    for (let c = 0; c < 7; c++) {
      const x = 12 + c * 6.2;
      const h = 8 + ((r * 7 + c * 3) % 4);
      boxes += `<rect x="${f(x)}" y="${y - h}" width="5.2" height="${h}" fill="${(r + c) % 2 ? '#8b7d5e' : '#a2946f'}" stroke="#3a3122" stroke-width="0.2"/>`;
      boxes += `<rect x="${f(x + 0.9)}" y="${f(y - h + 1.2)}" width="3.4" height="1.3" fill="#d9cfae"/>`;
    }
  });
  // satu kotak berlabel 2004 kosong (tersisa celahnya) dan laci bawah dengan map kuning
  const folder = s.folderTaken
    ? ''
    : `<rect x="20" y="71.2" width="14" height="2.6" fill="#d8bf6a" stroke="#8a7437" stroke-width="0.2"/><line x1="22" y1="72.5" x2="30" y2="72.5" stroke="#8a7437" stroke-width="0.25"/>`;
  const strand = s.tapeRan
    ? `<path d="M111 60 Q113 64 109.5 66.4 Q108 68 110 69.4" fill="none" stroke="#2a1d14" stroke-width="0.45"/>`
    : '';
  return wrap(
    'ruang_arsip',
    'Ruang arsip: rak arsip sampai langit-langit, buku tamu terbuka di meja, pemutar kaset, dan pintu ke lobi',
    `<defs><linearGradient id="arWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14170f"/><stop offset="1" stop-color="#1f2218"/></linearGradient>` +
      `<linearGradient id="arFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a130d"/><stop offset="1" stop-color="#0b0806"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#arWall)"/><rect y="64" width="160" height="36" fill="url(#arFloor)"/>` +
      `<rect y="63.4" width="160" height="0.8" fill="#0a0806"/>` +
      // rak arsip
      `<rect x="8" y="14" width="50" height="62" fill="#251a11" stroke="#0e0905" stroke-width="0.5"/>${boxes}` +
      `<rect x="10" y="69" width="46" height="6" fill="#2f2216" stroke="#0e0905" stroke-width="0.3"/>${folder}` +
      // pintu ke lobi
      `<rect x="133" y="27" width="20" height="60" fill="#241a11" stroke="#0a0705" stroke-width="0.5"/>` +
      `<rect x="135" y="29" width="16" height="56" fill="#33231a"/><rect x="136.6" y="31.4" width="12.8" height="22" fill="none" stroke="#21150e" stroke-width="0.4"/>` +
      `<rect x="136.6" y="57" width="12.8" height="24" fill="none" stroke="#21150e" stroke-width="0.4"/><circle cx="137.8" cy="57" r="0.9" fill="#c9a24f"/>` +
      `<rect x="135" y="84" width="16" height="0.9" fill="#d9c98a" fill-opacity="0.35"/>` +
      // meja
      `<polygon points="68,62 134,62 138,70 64,70" fill="#4a3322"/><rect x="64" y="70" width="74" height="20" fill="#33231a"/><rect x="64" y="88.5" width="74" height="1.5" fill="#1a110a"/>` +
      `<rect x="72" y="73" width="20" height="9" fill="none" stroke="#1d140d" stroke-width="0.4"/><circle cx="82" cy="77.6" r="0.6" fill="#c9a24f"/>` +
      // buku tamu terbuka
      `<polygon points="76,57 96,57 98,63 74,63" fill="#d8d0b4" stroke="#7a6f52" stroke-width="0.25"/><line x1="86" y1="57" x2="86" y2="63" stroke="#7a6f52" stroke-width="0.35"/>` +
      `<polygon points="73.4,63 98.6,63 98,64.4 74,64.4" fill="#5a3a20"/>` +
      `<line x1="77.4" y1="58.6" x2="84.4" y2="58.6" stroke="#8c8168" stroke-width="0.25"/><line x1="77.4" y1="60.2" x2="84.4" y2="60.2" stroke="#8c8168" stroke-width="0.25"/>` +
      `<line x1="87.6" y1="58.6" x2="94.6" y2="58.6" stroke="#8c8168" stroke-width="0.25"/><line x1="87.6" y1="60.2" x2="94.6" y2="60.2" stroke="#8c8168" stroke-width="0.25"/>` +
      `<ellipse cx="90.6" cy="61.2" rx="1.3" ry="0.7" fill="none" stroke="#a02a2a" stroke-width="0.3"/>` +
      // pemutar kaset
      `<rect x="101" y="48" width="20" height="13" rx="1" fill="#1c1d20" stroke="#08090a" stroke-width="0.4"/>` +
      `<rect x="103.4" y="49.8" width="11" height="6.2" fill="#0d0f12"/><circle cx="106.6" cy="52.9" r="1.6" fill="#3d3f44"/><circle cx="111.2" cy="52.9" r="1.6" fill="#3d3f44"/>` +
      `<circle cx="106.6" cy="52.9" r="0.5" fill="#0d0f12"/><circle cx="111.2" cy="52.9" r="0.5" fill="#0d0f12"/>` +
      `<rect x="116" y="50" width="3.2" height="2.2" fill="#8b1f1f"/><rect x="116" y="53" width="3.2" height="2.2" fill="#c8c8c0"/>` +
      `<rect x="103" y="57.4" width="14" height="1.6" fill="#2d2f34"/>${strand}` +
      // lampu meja dan sinarnya
      `<ellipse cx="70.6" cy="62" rx="2.8" ry="0.8" fill="#161616"/><line x1="70.6" y1="62" x2="70.6" y2="55" stroke="#161616" stroke-width="0.7"/>` +
      `<polygon points="66.2,50 75,50 77,56 64.2,56" fill="#2f6e55"/><ellipse class="lamp-glow" cx="84" cy="58" rx="30" ry="18" fill="url(#glow)"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 3: pelat tujuh nama (tampak dekat). Posisi paku dan nama dari data/pelat.js, sama dengan hotspot.
function pelat(s) {
  const pressed = s.pressed || 0;
  let studs = '';
  for (const p of PELAT) {
    const cx = f(p.x * 1.6);
    const cy = p.y;
    const down = p.urut <= pressed;
    studs +=
      `<circle cx="${cx}" cy="${cy}" r="${down ? 3.3 : 3.9}" fill="${down ? '#3a2a0d' : '#6a4f1c'}" stroke="#2a1d08" stroke-width="0.5"/>` +
      `<circle cx="${down ? cx : f(cx - 0.7)}" cy="${down ? cy : f(cy - 0.8)}" r="${down ? 1.6 : 2.1}" fill="${down ? '#6b5320' : '#c9a24f'}"/>` +
      (down ? `<circle class="lamp-glow" cx="${cx}" cy="${cy}" r="6" fill="url(#glow)"/>` : '') +
      `<text x="${cx}" y="${cy + 9.6}" font-size="4.6" font-family="serif" text-anchor="middle" fill="${down ? '#e6c98a' : '#2d1f08'}">${p.nama}</text>` +
      `<line x1="${f(cx - 7.2)}" y1="${cy + 11.2}" x2="${f(cx + 7.2)}" y2="${cy + 11.2}" stroke="${down ? '#e6c98a' : '#2d1f08'}" stroke-opacity="0.45" stroke-width="0.25"/>`;
  }
  return wrap(
    'pelat_dinding',
    'Pelat kuningan di dinding dengan tujuh paku tekan, masing-masing di samping satu nama: ' + PELAT.map((p) => p.nama).join(', '),
    `<defs><pattern id="plPaper" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#26332e"/>` +
      `<circle cx="2" cy="2" r="0.9" fill="#34463e"/><circle cx="6" cy="6" r="0.9" fill="#34463e"/></pattern>` +
      `<linearGradient id="plBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9a24f"/><stop offset="0.5" stop-color="#a98436"/><stop offset="1" stop-color="#7d6224"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#plPaper)"/>` +
      // kertas dinding sobek dan plester gelap di sekeliling pelat
      `<polygon points="10,14 42,8 80,12 120,6 152,14 150,48 154,86 118,92 80,88 44,94 8,88 12,52" fill="#0e0c0a"/>` +
      `<polygon points="10,14 30,12 18,30" fill="#4a6055" stroke="#26332c" stroke-width="0.3"/><polygon points="152,14 134,10 148,30" fill="#4a6055" stroke="#26332c" stroke-width="0.3"/>` +
      `<polygon points="8,88 28,90 12,74" fill="#4a6055" stroke="#26332c" stroke-width="0.3"/><polygon points="154,86 138,88 150,70" fill="#4a6055" stroke="#26332c" stroke-width="0.3"/>` +
      // pelat
      `<rect x="20" y="18" width="120" height="64" rx="1.6" fill="url(#plBrass)" stroke="#4a3714" stroke-width="0.8"/>` +
      `<rect x="22" y="20" width="116" height="60" rx="1" fill="none" stroke="#e6c98a" stroke-opacity="0.35" stroke-width="0.35"/>` +
      `<circle cx="25" cy="23" r="1" fill="#4a3714"/><circle cx="135" cy="23" r="1" fill="#4a3714"/><circle cx="25" cy="77" r="1" fill="#4a3714"/><circle cx="135" cy="77" r="1" fill="#4a3714"/>` +
      `<line x1="40" y1="52" x2="120" y2="52" stroke="#4a3714" stroke-opacity="0.3" stroke-width="0.3"/>` +
      studs +
      `<ellipse class="lamp-glow" cx="80" cy="50" rx="62" ry="38" fill="url(#glow)" fill-opacity="0.35"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 3: ruang rekam di balik dinding Kamar 307. Posisi benda mengikuti hotspot di story/bab3/rooms.js.
function rekam(s) {
  const empty = Boolean(s.rackEmpty);
  // rak kaset: lima baris, baris pertama berisi M.W. 1 sampai M.W. 5 (tulisan tangan)
  let rack = '';
  [27, 38.4, 49.8, 61].forEach((y, r) => {
    rack += `<rect x="23" y="${y}" width="31" height="1.1" fill="#3a2a1b"/>`;
    if (empty) return;
    const n = r === 0 ? 5 : 3 - (r % 2);
    for (let c = 0; c < n; c++) {
      const x = 24.4 + c * 5.7;
      rack += `<rect x="${f(x)}" y="${y - 7.2}" width="4.7" height="7.2" fill="${(r + c) % 2 ? '#2b2b30' : '#3a352c'}" stroke="#0c0b0a" stroke-width="0.2"/>`;
      rack += `<rect x="${f(x + 0.7)}" y="${y - 6.2}" width="3.3" height="2" fill="#d9cfae"/>`;
      if (r === 0 && c === 0) rack += `<rect x="${f(x + 0.7)}" y="${y - 3.4}" width="3.3" height="0.9" fill="#a02a2a"/>`;
    }
    if (r > 0) rack += `<rect x="46" y="${y - 6.6}" width="7" height="6.6" fill="none" stroke="#150e08" stroke-opacity="0.4" stroke-width="0.2"/>`;
  });
  // kaset yang digantung terpisah di paku, selotip putih di labelnya
  const hanging = empty
    ? ''
    : `<circle cx="51.4" cy="18.4" r="0.6" fill="#8a8a8a"/><rect x="48.2" y="19" width="6.4" height="4.2" rx="0.4" fill="#2b2b30" stroke="#0c0b0a" stroke-width="0.2"/><rect x="49.2" y="19.6" width="4.4" height="1.9" fill="#f1efe6"/><line x1="49.6" y1="20.55" x2="53.2" y2="20.55" stroke="#222" stroke-width="0.3"/>`;
  // papan foto: satu foto yang masih menempel, bekas foto lain, peniti kosong
  let pins = '';
  for (const [x, y] of [[117, 14], [145, 15], [117, 33], [145, 34], [140, 24]]) pins += `<circle cx="${x}" cy="${y}" r="0.7" fill="#a02a2a"/>`;
  const board =
    `<rect x="113.4" y="10.4" width="35.6" height="27.2" fill="#2a1d14" stroke="#150e08" stroke-width="0.5"/>` +
    `<rect x="114.8" y="11.8" width="32.8" height="24.4" fill="#6b4c2a"/>` +
    `<rect x="132" y="14" width="10" height="8" fill="none" stroke="#4a3320" stroke-width="0.3" stroke-dasharray="1 1"/><rect x="118" y="27" width="9" height="7" fill="none" stroke="#4a3320" stroke-width="0.3" stroke-dasharray="1 1"/>` +
    `<g transform="rotate(-4 124 21)"><rect x="118" y="14.6" width="12.4" height="12" fill="#efe9d6" stroke="#a89f84" stroke-width="0.25"/><rect x="119" y="15.6" width="10.4" height="8.4" fill="#7a6e55"/>` +
    `<circle cx="123" cy="19" r="1.5" fill="#d9b890"/><rect x="121.2" y="20.4" width="3.6" height="3.6" fill="#3d3a46"/>` +
    `<circle cx="127" cy="20.8" r="1.1" fill="#d9b890"/><rect x="125.6" y="21.8" width="2.8" height="2.2" fill="#8a4b4b"/><line x1="126" y1="19.6" x2="125.4" y2="22.6" stroke="#2a1d14" stroke-width="0.35"/><line x1="128" y1="19.6" x2="128.6" y2="22.6" stroke="#2a1d14" stroke-width="0.35"/></g>` +
    pins;
  return wrap(
    'ruang_rekam',
    empty
      ? 'Ruang rekam di balik dinding: rak kaset yang kosong, mikrofon di lubang dinding, meja kerja dengan dek dan penyambung pita, buku catatan, papan foto, lemari berkas, dan lubang kembali ke Kamar 307'
      : 'Ruang rekam di balik dinding: mikrofon di lubang dinding, rak kaset, meja kerja dengan dek dan penyambung pita, buku catatan, papan foto, lemari berkas, dan lubang kembali ke Kamar 307',
    `<defs><pattern id="rkFoam" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#2e2819"/>` +
      `<polygon points="0,0 5,5 0,10" fill="#241f13"/><polygon points="10,0 5,5 10,10" fill="#38301d"/><polygon points="0,0 10,0 5,5" fill="#3a321f"/></pattern>` +
      `<linearGradient id="rkFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1710"/><stop offset="1" stop-color="#0b0806"/></linearGradient></defs>` +
      `<rect width="160" height="62" fill="url(#rkFoam)"/><rect y="62" width="160" height="38" fill="url(#rkFloor)"/><rect y="61.4" width="160" height="1" fill="#0a0806"/>` +
      // bola lampu menggantung
      `<line x1="98" y1="0" x2="98" y2="7" stroke="#121110" stroke-width="0.5"/><circle cx="98" cy="8.6" r="1.8" fill="#f6d9a0"/>` +
      `<ellipse class="lamp-glow" cx="98" cy="20" rx="52" ry="34" fill="url(#glow)"/>` +
      // lubang dinding dan mikrofon
      `<rect x="68" y="10" width="24" height="26" fill="#050403" stroke="#1a140c" stroke-width="0.8"/><rect x="69.6" y="11.6" width="20.8" height="22.8" fill="#14100a"/>` +
      `<rect x="78.2" y="14.6" width="3.8" height="11" rx="1.6" fill="#7a7e84" stroke="#2a2c30" stroke-width="0.3"/>` +
      `<line x1="78.6" y1="17" x2="81.6" y2="17" stroke="#2a2c30" stroke-width="0.25"/><line x1="78.6" y1="19" x2="81.6" y2="19" stroke="#2a2c30" stroke-width="0.25"/><line x1="78.6" y1="21" x2="81.6" y2="21" stroke="#2a2c30" stroke-width="0.25"/>` +
      `<line x1="80" y1="25.6" x2="80" y2="30" stroke="#2a2c30" stroke-width="0.6"/><path d="M80 30 Q84 44 74 52 Q70 55 72 58" fill="none" stroke="#0c0b0a" stroke-width="0.7"/>` +
      // rak kaset
      `<rect x="21.4" y="15.6" width="34.6" height="49" fill="#251a11" stroke="#0e0905" stroke-width="0.5"/>${rack}${hanging}` +
      // papan foto
      board +
      // meja kerja panjang
      `<polygon points="52,61.4 130,61.4 133,65.6 50,65.6" fill="#4a3322"/><rect x="50" y="65.6" width="83" height="2.4" fill="#33231a"/>` +
      `<rect x="53" y="68" width="3" height="21" fill="#2a1d14"/><rect x="127" y="68" width="3" height="21" fill="#2a1d14"/>` +
      // dek dua kaset
      `<rect x="62" y="51" width="22" height="10.4" rx="0.8" fill="#1c1d20" stroke="#08090a" stroke-width="0.4"/>` +
      `<rect x="63.8" y="52.6" width="7.8" height="4.6" fill="#0d0f12"/><rect x="74.4" y="52.6" width="7.8" height="4.6" fill="#0d0f12"/>` +
      `<circle cx="66" cy="54.9" r="1.1" fill="#3d3f44"/><circle cx="69.4" cy="54.9" r="1.1" fill="#3d3f44"/><circle cx="76.6" cy="54.9" r="1.1" fill="#3d3f44"/><circle cx="80" cy="54.9" r="1.1" fill="#3d3f44"/>` +
      `<rect x="64" y="58" width="3" height="1.6" fill="#8b1f1f"/><rect x="68" y="58" width="3" height="1.6" fill="#c8c8c0"/><rect x="75" y="58" width="3" height="1.6" fill="#c8c8c0"/>` +
      // penyambung pita dan potongan pita
      `<rect x="88" y="58.4" width="12" height="3" rx="0.4" fill="#8a8d92" stroke="#3a3c40" stroke-width="0.3"/><line x1="90" y1="58.4" x2="90" y2="61.4" stroke="#3a3c40" stroke-width="0.3"/>` +
      `<rect x="91.6" y="59.4" width="7" height="0.9" fill="#4a3320"/><rect x="94" y="58" width="1.6" height="1.6" fill="#e9e4cf"/>` +
      // buku catatan biru dan pensil
      `<g transform="rotate(-6 112 61)"><rect x="106" y="56.4" width="12.6" height="9" rx="0.5" fill="#2b4a7a" stroke="#0e1c33" stroke-width="0.3"/><rect x="107" y="57.4" width="3" height="7" fill="#e8e1c8" fill-opacity="0.85"/></g>` +
      `<line x1="119" y1="62" x2="124" y2="60.4" stroke="#c9a24f" stroke-width="0.7"/>` +
      // lemari berkas
      `<rect x="127.4" y="56" width="24.6" height="30" fill="#3a4046" stroke="#0e1114" stroke-width="0.5"/>` +
      `<rect x="129" y="58" width="21.4" height="12.6" fill="none" stroke="#252a2e" stroke-width="0.4"/><rect x="129" y="72" width="21.4" height="12.6" fill="none" stroke="#252a2e" stroke-width="0.4"/>` +
      `<rect x="136" y="62.6" width="7.4" height="1.2" fill="#8a8d92"/><rect x="136" y="76.6" width="7.4" height="1.2" fill="#8a8d92"/>` +
      `<rect x="131" y="59.4" width="5" height="2.4" fill="#d9cfae" fill-opacity="0.7"/>` +
      // lubang kembali ke Kamar 307 (kiri bawah), berbingkai cahaya hangat
      `<rect x="0" y="59" width="20" height="40" fill="#050403"/><rect x="1.4" y="60.6" width="16" height="36.6" fill="#2a2018"/>` +
      `<rect x="1.4" y="60.6" width="16" height="36.6" fill="#e0b25f" fill-opacity="0.22"/>` +
      `<polygon points="4,63 15,63 15,92 4,95" fill="#3a2a1d" fill-opacity="0.7"/><rect x="16.6" y="60" width="1.4" height="38" fill="#0a0806"/>`,
  );
}

const BUILDERS = { lobi, lorong_3: lorong, kamar_307: kamar, ruang_arsip: arsip, pelat_dinding: pelat, ruang_rekam: rekam };

export function renderArt(artId, artState = {}) {
  const build = BUILDERS[artId];
  if (!build) throw new Error('Gambar tidak ada: ' + artId);
  return build(artState);
}

// Gambar layar judul: satu pintu di ujung lorong dengan cahaya tipis dari celah bawahnya.
// Pintunya di bagian atas gambar karena kartu judul menutupi bagian bawah layar.
export function renderTitleArt() {
  return (
    `<svg class="art art-judul" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">` +
    `<defs><linearGradient id="tiBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07080b"/><stop offset="1" stop-color="#171219"/></linearGradient>` +
    `<radialGradient id="tiGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f2c27a" stop-opacity="0.5"/><stop offset="1" stop-color="#f2c27a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tiVig" cx="0.5" cy="0.4" r="0.8"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.8"/></radialGradient></defs>` +
    `<rect width="160" height="100" fill="url(#tiBg)"/>` +
    `<polygon points="0,-10 58,2 58,64 0,100" fill="#16121a"/><polygon points="160,-10 102,2 102,64 160,100" fill="#130f17"/>` +
    `<polygon points="0,100 160,100 102,64 58,64" fill="#24101a"/>` +
    `<rect x="58" y="2" width="44" height="62" fill="#0d0b10"/>` +
    `<rect x="66" y="6" width="28" height="58" fill="#33201a" stroke="#0a0604" stroke-width="0.6"/>` +
    `<rect x="69" y="10" width="22" height="22" fill="none" stroke="#21130f" stroke-width="0.6"/><rect x="69" y="36" width="22" height="24" fill="none" stroke="#21130f" stroke-width="0.6"/>` +
    `<rect x="74" y="16" width="12" height="7" fill="#c9a24f"/><text x="80" y="21.6" font-size="5" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">307</text>` +
    `<circle cx="90" cy="42" r="1.2" fill="#c9a24f"/>` +
    `<rect class="door-light" x="66" y="63.2" width="28" height="0.9" fill="#f2c27a"/>` +
    `<ellipse cx="80" cy="66" rx="22" ry="6" fill="url(#tiGlow)"/>` +
    `<rect width="160" height="100" fill="url(#tiVig)"/></svg>`
  );
}
