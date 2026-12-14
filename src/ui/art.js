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
import { PELAT_SEL } from '../../data/pelat_sel.js';

export const ART_IDS = [
  'lobi',
  'lorong_3',
  'kamar_307',
  'ruang_arsip',
  'pelat_dinding',
  'ruang_rekam',
  'tangga_servis',
  'kantor_ratna',
  'gembok_utilitas',
  'ruang_utilitas',
  'pintu_bawah',
  'lorong_bawah',
  'pintu_sel',
  'sel_bima',
  'arsip_bawah',
];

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

// Bab 6 Tahap B: pintu kaca depan terbuka sesudah keputusan akhir. Cahaya pagi di luar mengikuti ending: hangat untuk Kebenaran
// Terbuka dan Ending Rahasia, pucat untuk Hotel Menang, dingin untuk Keadilan Pahit. Rantai tergeletak di ambang.
const CAHAYA_PINTU = { kebenaran_terbuka: '#f1e2b4', keadilan_pahit: '#a9bfd2', hotel_menang: '#dcd2b0', rahasia: '#ecd9ab' };

function pintuTerbuka(s) {
  const warna = CAHAYA_PINTU[s.ending] || CAHAYA_PINTU.hotel_menang;
  const dingin = s.ending === 'keadilan_pahit';
  return (
    `<rect x="4" y="9.6" width="32" height="2.4" fill="#3a3f48"/><rect x="4" y="9.6" width="2.4" height="43" fill="#3a3f48"/><rect x="33.6" y="9.6" width="2.4" height="43" fill="#3a3f48"/>` +
    `<rect x="6.4" y="12" width="27.2" height="40" fill="${warna}" fill-opacity="${dingin ? 0.78 : 0.88}"/>` +
    `<ellipse cx="20" cy="34" rx="13" ry="18" fill="#ffffff" fill-opacity="0.22"/>` +
    // daun pintu terbuka ke dalam, tampak sebagai sisi sempit di kiri
    `<polygon points="6.4,12 10.6,14.2 10.6,50 6.4,52" fill="#4b5058" stroke="#1f2329" stroke-width="0.3"/>` +
    `<rect x="7.2" y="16" width="2.6" height="14" fill="${warna}" fill-opacity="0.5"/>` +
    // rantai tergeletak di ambang
    `<path d="M12 51.2 q1.6 1.5 3.2 0 t3.2 0 t3.2 0 t3.2 0" fill="none" stroke="#9aa0a6" stroke-width="0.9" stroke-dasharray="1.2 0.7"/>` +
    // cahaya jatuh ke lantai lobi
    `<polygon points="4,52 36,52 46,70 -2,70" fill="${warna}" fill-opacity="${dingin ? 0.1 : 0.16}"/>`
  );
}

// ---------------------------------------------------------------------------------------------
function lobi(s) {
  const dim = Boolean(s.dim) || Boolean(s.dark);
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

  const jendela =
    `<rect x="5" y="11" width="30" height="40" fill="#2a303a"/><rect x="6.5" y="12.5" width="27" height="37" fill="#0b1119"/>` +
    `<ellipse cx="20" cy="31" rx="14" ry="19" fill="url(#cold)"/>` +
    rain(7, 33, 13, 49, 14) +
    `<line x1="20" y1="12.5" x2="20" y2="49.5" stroke="#2a303a" stroke-width="1"/><line x1="6.5" y1="31" x2="33.5" y2="31" stroke="#2a303a" stroke-width="1"/>` +
    `<rect x="4" y="50" width="32" height="2" fill="#2a303a"/>`;

  return wrap(
    'lobi',
    'Lobi Hotel Aruna: meja resepsionis, papan kunci, jam dinding, lift, dan tangga',
    `<defs><linearGradient id="lbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a22"/><stop offset="1" stop-color="#202733"/></linearGradient>` +
      `<linearGradient id="lbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1f29"/><stop offset="1" stop-color="#0e1117"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#lbWall)"/>` +
      `<rect y="56" width="160" height="14" fill="#1b212b"/><rect y="56" width="160" height="0.8" fill="#10141a"/>` +
      `<rect y="70" width="160" height="30" fill="url(#lbFloor)"/>${tiles}` +
      // jendela hujan, atau pintu depan yang sudah terbuka (Bab 6 Tahap B)
      (s.doorOpen ? pintuTerbuka(s) : jendela) +
      // Bab 5: pintu kaca depan, dirantai dari luar
      (s.frontDoor
        ? `<rect x="4" y="9.6" width="32" height="2.4" fill="#3a3f48"/><rect x="4" y="9.6" width="2.4" height="43" fill="#3a3f48"/><rect x="33.6" y="9.6" width="2.4" height="43" fill="#3a3f48"/>` +
          `<rect x="17.4" y="26" width="5.2" height="14" rx="1" fill="#8a8f95" fill-opacity="0.8"/>` +
          `<path d="M6 30 Q20 38 34 30" fill="none" stroke="#9aa0a6" stroke-width="1" stroke-dasharray="1.6 1"/>` +
          `<rect x="17" y="34" width="6" height="5" rx="0.8" fill="#c9c9bd" stroke="#4a4a40" stroke-width="0.25"/><path d="M18.4 34 Q20 30.6 21.6 34" fill="none" stroke="#c9c9bd" stroke-width="0.8"/>`
        : '') +
      // sofa
      `<rect x="8" y="58" width="32" height="13" rx="2" fill="#3a2229"/><rect x="8" y="55" width="32" height="6" rx="2" fill="#4a2b33"/><rect x="10" y="71" width="2" height="3" fill="#15100f"/><rect x="36" y="71" width="2" height="3" fill="#15100f"/>` +
      // Bab 5, jalur bawa_naik: Bima duduk di sofa dengan jaket Dimas di bahunya
      (s.bimaSofa
        ? `<path d="M16.5 66 Q15 54 22.5 49.5 Q29 49.5 31.5 55 Q33.5 60 32.5 66 Z" fill="#4a3a2c"/>` +
          `<path d="M18.5 64 Q19 57 21.5 54" fill="none" stroke="#c79a78" stroke-width="1.8" stroke-linecap="round"/><path d="M30 64 Q29.6 58 27.6 55" fill="none" stroke="#c79a78" stroke-width="1.8" stroke-linecap="round"/>` +
          `<circle cx="24" cy="44.6" r="4" fill="#c79a78"/><path d="M20 43.8 Q20.2 39.6 24 39.6 Q27.8 39.6 28 43.8 Q24 42 20 43.8 Z" fill="#15110e"/>`
        : '') +
      // Bab 6 Tahap B, sesudah pintu terbuka: pita polisi (Keadilan Pahit), tamu baru dengan koper (Hotel Menang), dan Bu Ratna
      // yang berdiri di dekat pintu dengan garis bekas luka di pelipis sampai rahang (Ending Rahasia).
      (s.doorOpen && s.ending === 'keadilan_pahit'
        ? `<line x1="3" y1="27" x2="37" y2="33" stroke="#e6c25a" stroke-width="1.3"/><line x1="3" y1="27" x2="37" y2="33" stroke="#1b1b1b" stroke-width="1.3" stroke-dasharray="2.2 2.2"/>`
        : '') +
      (s.doorOpen && s.ending === 'hotel_menang'
        ? `<path d="M15 52 Q15 40 20 37.6 Q25 40 25 52 Z" fill="#3c4a5c"/><circle cx="20" cy="34" r="3.2" fill="#c79a78"/><path d="M16.8 33.4 Q17 30 20 30 Q23 30 23.2 33.4 Q20 32 16.8 33.4 Z" fill="#15110e"/>` +
          `<rect x="26.5" y="45" width="6" height="7" rx="0.8" fill="#5a3a2a" stroke="#2a1a10" stroke-width="0.3"/><line x1="29.5" y1="42.4" x2="29.5" y2="45" stroke="#2a1a10" stroke-width="0.5"/>`
        : '') +
      (s.doorOpen && s.ending === 'rahasia'
        ? `<path d="M18 71 Q18.4 52 25 49.4 Q31.6 52 32 71 Z" fill="#6b6f78"/><circle cx="25" cy="44" r="4.4" fill="#c79a78"/><path d="M20.4 43.2 Q20.6 37.8 25 37.8 Q29.4 37.8 29.6 43.2 Q25 41 20.4 43.2 Z" fill="#15110e"/>` +
          `<path d="M21.6 42.4 L24.4 47.6" fill="none" stroke="#ecd0bd" stroke-width="0.55" stroke-linecap="round"/><circle cx="29.4" cy="62" r="1.5" fill="none" stroke="#c9a24f" stroke-width="0.45"/>`
        : '') +
      // lift
      `<rect x="44" y="24" width="24" height="46" fill="#2a2f3a" stroke="#0c0e12" stroke-width="0.6"/>` +
      `<rect x="46" y="28" width="10" height="40" fill="#586070"/><rect x="56" y="28" width="10" height="40" fill="#4f5766"/>` +
      `<rect x="46" y="28" width="1.4" height="40" fill="#7b8596" fill-opacity="0.5"/><rect x="55.6" y="28" width="0.8" height="40" fill="#14171d"/>` +
      `<rect x="49" y="36" width="14" height="6" fill="#e8e1c8"/><text x="56" y="40.4" font-size="3.4" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#7a1f1f">RUSAK</text>` +
      `<rect x="51" y="25.2" width="10" height="1.8" fill="#2a0e0e"/><circle cx="56" cy="26.1" r="0.8" fill="${s.liftDead ? '#3a1a18' : '#c0392b'}"/>` +
      // papan kunci
      `<rect x="76" y="14" width="41" height="18" fill="#3b2b1f" stroke="#1b120b" stroke-width="0.5"/>${hooks}` +
      // jam dinding
      `<circle cx="135" cy="22" r="9.4" fill="#2b2218"/><circle cx="135" cy="22" r="8.3" fill="#d9d3c0"/>` +
      `<line x1="135" y1="14.6" x2="135" y2="15.8" stroke="#2b2218" stroke-width="0.5"/><line x1="135" y1="28.2" x2="135" y2="29.4" stroke="#2b2218" stroke-width="0.5"/>` +
      `<line x1="127.6" y1="22" x2="128.8" y2="22" stroke="#2b2218" stroke-width="0.5"/><line x1="141.2" y1="22" x2="142.4" y2="22" stroke="#2b2218" stroke-width="0.5"/>` +
      `<line x1="135" y1="22" x2="135" y2="17.6" stroke="#2b2218" stroke-width="0.9" stroke-linecap="round" transform="rotate(${f(hour)} 135 22)"/>` +
      `<line x1="135" y1="22" x2="135" y2="15.6" stroke="#2b2218" stroke-width="0.55" stroke-linecap="round" transform="rotate(${f(minute)} 135 22)"/>` +
      // Bab 6: jarum detik berputar sesudah rekaman terakhir didengar (animasi CSS, diam bila gerak dikurangi)
      (s.clockSweep ? `<line class="clock-sweep" x1="135" y1="23.4" x2="135" y2="14.8" stroke="#a02a2a" stroke-width="0.3" stroke-linecap="round"/>` : '') +
      `<circle cx="135" cy="22" r="0.8" fill="#7a1f1f"/>` +
      // tangga
      `<rect x="130" y="30" width="26" height="40" fill="#10131a"/>${steps}` +
      `<line x1="128" y1="68" x2="156" y2="36" stroke="#6b5a3e" stroke-width="0.8"/>` +
      // Bab 4: tangga utama gelap bersama lift (satu aliran), pita pembatas, dan sebilah cahaya dari pintu servis
      (s.stairsDark
        ? `<rect x="129" y="29" width="28" height="42" fill="#020305" fill-opacity="0.8"/>` +
          `<line x1="128" y1="46" x2="157" y2="46" stroke="#c9a24f" stroke-width="0.7" stroke-dasharray="2.2 1.4"/>` +
          `<rect x="134" y="38" width="17" height="5" fill="#d9d3c0"/><text x="142.5" y="41.6" font-size="2.6" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#7a1f1f">DITUTUP</text>` +
          `<rect x="156.4" y="34" width="2.8" height="38" fill="#f2c27a" fill-opacity="0.6"/>`
        : '') +
      // resepsionis, Bu Ratna berdiri dengan kunci induk (keputusan akhir), atau kursi kosong
      (s.finale
        ? `<path d="M85 56 Q85.5 42 96 40.5 Q106.5 42 107 56 Z" fill="#6b6f78"/><circle cx="96" cy="34.6" r="4.4" fill="#c79a78"/><path d="M91.4 34 Q91.6 28.6 96 28.6 Q100.4 28.6 100.6 34 Q96 31.6 91.4 34 Z" fill="#15110e"/>` +
          `<circle cx="104.6" cy="55.6" r="1.7" fill="none" stroke="#c9a24f" stroke-width="0.5"/><path d="M104.2 57 l-0.6 2.8 M105.2 57 l0.4 3 M103.8 56.4 l-1.5 2.4" stroke="#c9a24f" stroke-width="0.45" stroke-linecap="round"/>`
        : rec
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
      (dim ? `<rect width="160" height="100" fill="#04060a" fill-opacity="0.4"/>` : '') +
      (s.dark ? `<rect width="160" height="100" fill="#02030a" fill-opacity="0.38"/>` : ''),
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
      `<polygon points="75,46 83,46 85,52 73,52" fill="${s.cold ? '#4a4538' : '#c99a45'}"/>` +
      (s.cold ? '' : `<ellipse class="lamp-glow" cx="79" cy="52" rx="20" ry="16" fill="url(#glow)"/>`) +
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
      `<rect x="143" y="54.6" width="14" height="3.2" rx="1.4" fill="#141517"/><path d="M143 56 Q139 62 142.6 63.6" fill="none" stroke="#141517" stroke-width="0.5"/>` +
      // Bab 5: kamar kosong dan dingin
      (s.cold ? `<rect width="160" height="100" fill="#0a1220" fill-opacity="0.34"/><rect width="160" height="100" fill="url(#cold)" fill-opacity="0.18"/>` : ''),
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
  // Bab 6, jalur cari_rekaman: palka besi di lantai, digembok dari atas, dengan celah cahaya hangat di tepinya
  const hatch = s.hatch
    ? `<rect x="24" y="82" width="24" height="13" rx="0.8" fill="#3a3f46" stroke="#101316" stroke-width="0.5"/>` +
      `<rect x="25.4" y="83.4" width="21.2" height="10.2" fill="none" stroke="#252a30" stroke-width="0.35"/>` +
      `<circle cx="26.2" cy="84.2" r="0.5" fill="#6b7078"/><circle cx="45.8" cy="84.2" r="0.5" fill="#6b7078"/><circle cx="26.2" cy="93" r="0.5" fill="#6b7078"/><circle cx="45.8" cy="93" r="0.5" fill="#6b7078"/>` +
      `<rect x="24" y="88.2" width="24" height="0.7" fill="#e0b25f" fill-opacity="0.35"/>` +
      `<rect x="33" y="86.2" width="6" height="3.4" rx="0.5" fill="#6b7078" stroke="#15181b" stroke-width="0.25"/>` +
      `<path d="M34.4 86.2 Q36 82.8 37.6 86.2" fill="none" stroke="#a9adb3" stroke-width="0.7"/><rect x="33.6" y="86.2" width="4.8" height="3.6" rx="0.6" fill="#b8962f" stroke="#5a4510" stroke-width="0.25"/>`
    : '';
  return wrap(
    'ruang_rekam',
    (empty
      ? 'Ruang rekam di balik dinding: rak kaset yang kosong, mikrofon di lubang dinding, meja kerja dengan dek dan penyambung pita, buku catatan, papan foto, lemari berkas, dan lubang kembali ke Kamar 307'
      : 'Ruang rekam di balik dinding: mikrofon di lubang dinding, rak kaset, meja kerja dengan dek dan penyambung pita, buku catatan, papan foto, lemari berkas, dan lubang kembali ke Kamar 307') +
      (s.hatch ? ', serta palka besi bergembok di lantai' : ''),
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
      hatch +
      // lubang kembali ke Kamar 307 (kiri bawah), berbingkai cahaya hangat
      `<rect x="0" y="59" width="20" height="40" fill="#050403"/><rect x="1.4" y="60.6" width="16" height="36.6" fill="#2a2018"/>` +
      `<rect x="1.4" y="60.6" width="16" height="36.6" fill="#e0b25f" fill-opacity="0.22"/>` +
      `<polygon points="4,63 15,63 15,92 4,95" fill="#3a2a1d" fill-opacity="0.7"/><rect x="16.6" y="60" width="1.4" height="38" fill="#0a0806"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 4: tangga servis. Posisi benda mengikuti hotspot di story/bab4/rooms.js.
function tanggaServis(s) {
  let steps = '';
  for (let i = 0; i < 9; i++) {
    const x = 96 + i * 6.2;
    const y = 74 - i * 4.6;
    steps += `<rect x="${f(x)}" y="${f(y)}" width="${f(160 - x)}" height="4.6" fill="${i % 2 ? '#3a3f3c' : '#444a46'}" stroke="#171a18" stroke-width="0.25"/>`;
  }
  const hadi = s.hadi
    ? `<ellipse cx="83" cy="80" rx="7" ry="1.4" fill="#000" fill-opacity="0.35"/>` +
      `<path d="M77 78 Q76 62 83 60 Q90 62 89 78 Z" fill="#4a5a52"/>` +
      `<circle cx="83" cy="55" r="4" fill="#b98c6a"/><path d="M79.2 54 Q79.6 50 83 50 Q86.4 50 86.8 54 Q83 52.4 79.2 54 Z" fill="#cfcfc8"/>` +
      `<rect x="77.2" y="68.4" width="11.6" height="1.4" fill="#2b2118"/>` +
      `<circle cx="80.2" cy="70.6" r="0.9" fill="#a9a064"/><circle cx="83" cy="70.9" r="0.9" fill="#8f8a6b"/><circle cx="85.8" cy="70.6" r="0.9" fill="#a9a064"/>` +
      `<line x1="83" y1="71.4" x2="83" y2="74.4" stroke="#b33b3b" stroke-width="0.5"/>` +
      `<line x1="90" y1="58" x2="94" y2="80" stroke="#6b5a3e" stroke-width="0.8"/><path d="M92 77 L97 80 L90.6 80.4 Z" fill="#a5894f"/>`
    : '';
  return wrap(
    'tangga_servis',
    'Tangga servis dari beton: pintu besi bergembok ke bawah di kiri, pintu kantor pengelola di tengah, tangga naik ke lantai 3 di kanan, satu bohlam telanjang',
    `<defs><linearGradient id="tsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c211f"/><stop offset="1" stop-color="#2a2f2c"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#tsWall)"/><rect y="74" width="160" height="26" fill="#161917"/><rect y="73.4" width="160" height="0.8" fill="#0c0e0d"/>` +
      `<line x1="0" y1="40" x2="96" y2="40" stroke="#222725" stroke-width="0.4"/><line x1="0" y1="58" x2="96" y2="58" stroke="#222725" stroke-width="0.4"/>` +
      // bohlam telanjang
      `<line x1="70" y1="0" x2="70" y2="11" stroke="#0c0e0d" stroke-width="0.5"/><circle cx="70" cy="12.4" r="1.7" fill="#f6d9a0"/>` +
      `<ellipse class="lamp-glow" cx="70" cy="30" rx="56" ry="40" fill="url(#glow)"/>` +
      // pintu besi ke bawah, rantai dan gembok
      `<rect x="11" y="37" width="25" height="45" fill="#4a4f55" stroke="#14171a" stroke-width="0.5"/><rect x="13" y="39" width="21" height="41" fill="none" stroke="#33373c" stroke-width="0.4"/>` +
      `<rect x="14" y="44" width="19" height="4.4" fill="#d9d3c0"/><text x="23.5" y="47.4" font-size="3" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a2a2a">GUDANG</text>` +
      `<path d="M11 60 Q23 66 36 60" fill="none" stroke="#9aa0a6" stroke-width="0.9" stroke-dasharray="1.4 0.9"/>` +
      `<rect x="20" y="62" width="7" height="6" rx="1" fill="#c9c9bd" stroke="#4a4a40" stroke-width="0.3"/><path d="M21.6 62 Q23.5 57.6 25.4 62" fill="none" stroke="#c9c9bd" stroke-width="0.9"/>` +
      // Bab 5: pintu besi terbuka, daun pintu menyamping, rantai di lantai, tangga turun ke gelap
      (s.doorOpen
        ? `<rect x="11" y="37" width="25" height="45" fill="#030405"/><polygon points="11,37 19,40 19,80 11,82" fill="#4a4f55" stroke="#14171a" stroke-width="0.4"/>` +
          `<rect x="22" y="70" width="13" height="2.2" fill="#14171a"/><rect x="24" y="74" width="11" height="2.2" fill="#0d0f11"/><rect x="26" y="78" width="9" height="2.2" fill="#08090a"/>` +
          `<path d="M12 80 Q18 83 26 81" fill="none" stroke="#9aa0a6" stroke-width="0.8" stroke-dasharray="1.4 0.9"/>`
        : '') +
      // pintu kantor pengelola
      `<rect x="52" y="35" width="17" height="46" fill="#3a271b" stroke="#120b07" stroke-width="0.5"/><rect x="54" y="38" width="13" height="18" fill="none" stroke="#24160e" stroke-width="0.4"/><rect x="54" y="59" width="13" height="19" fill="none" stroke="#24160e" stroke-width="0.4"/>` +
      `<rect x="54.2" y="28" width="12.6" height="4.4" fill="#b79a3c"/><text x="60.5" y="31.2" font-size="2.2" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">PENGELOLA</text>` +
      `<circle cx="65.4" cy="58" r="0.8" fill="#c9a24f"/>` +
      steps +
      // pegangan tangga
      `<line x1="94" y1="68" x2="160" y2="30" stroke="#6b6a58" stroke-width="0.8"/><line x1="100" y1="72" x2="100" y2="68" stroke="#6b6a58" stroke-width="0.6"/><line x1="124" y1="58" x2="124" y2="51" stroke="#6b6a58" stroke-width="0.6"/><line x1="148" y1="44" x2="148" y2="37" stroke="#6b6a58" stroke-width="0.6"/>` +
      hadi +
      // pintu ke lobi di sisi dekat
      `<rect x="68" y="90" width="24" height="10" fill="#0a0c0b"/><rect x="70" y="91.6" width="20" height="8.4" fill="#f2c27a" fill-opacity="0.12"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 4: kantor Bu Ratna.
function kantor(s) {
  const ratna = s.ratna !== false;
  const maps = ['#5c3a2c', '#2e4a5e', '#4a5e3a', '#5e4a2e', '#3a3a5e'];
  let berkas = '';
  [20.5, 29].forEach((y, r) => {
    berkas += `<rect x="66" y="${y + 6}" width="30" height="1" fill="#3a2a1b"/>`;
    for (let c = 0; c < 5; c++) {
      berkas += `<rect x="${f(67 + c * 5.4)}" y="${y}" width="4.6" height="6" fill="${maps[(c + r) % 5]}" stroke="#0c0b0a" stroke-width="0.2"/>`;
    }
  });
  berkas += `<rect x="92" y="20.5" width="4.6" height="6" fill="#8b1f1f" stroke="#0c0b0a" stroke-width="0.2"/><rect x="92.6" y="22.2" width="3.4" height="1.4" fill="#e8e1c8"/>`;
  const figure = ratna
    ? `<ellipse cx="40" cy="82" rx="9" ry="1.6" fill="#000" fill-opacity="0.35"/>` +
      `<path d="M31 80 Q30 58 40 54 Q50 58 49 80 Z" fill="#6f7279"/><path d="M36 54 L40 66 L44 54 Z" fill="#8a8d92"/>` +
      `<circle cx="40" cy="47" r="4.6" fill="${s.turned ? '#2a2018' : '#c79a78'}"/>` +
      (s.turned
        ? `<circle cx="40" cy="49" r="3.4" fill="#2a2018"/><circle cx="40" cy="43" r="2.6" fill="#2a2018"/>`
        : `<path d="M35.4 46 Q36 41 40 41 Q44 41 44.6 46 Q40 43.8 35.4 46 Z" fill="#1d1612"/><circle cx="40" cy="42.2" r="2.4" fill="#1d1612"/>` +
          `<line x1="36.2" y1="47.4" x2="38.2" y2="51.4" stroke="#a67a62" stroke-width="0.35"/>`) +
      `<rect x="32" y="72" width="16" height="1.4" fill="#2b2118"/><circle cx="35" cy="74.2" r="1" fill="#a9a064"/><circle cx="38.4" cy="74.6" r="1" fill="#8f8a6b"/><circle cx="42" cy="74.4" r="1" fill="#a9a064"/>`
    : '';
  return wrap(
    'kantor_ratna',
    'Kantor pengelola hotel: jendela berhujan, rak berkas dengan satu map merah, meja dengan bloknot, lemari arsip besi, brankas hijau, dan Bu Ratna berkardigan abu-abu',
    `<defs><linearGradient id="ktWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241d19"/><stop offset="1" stop-color="#31271f"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#ktWall)"/><rect y="78" width="160" height="22" fill="#1a130e"/><rect y="77.4" width="160" height="0.8" fill="#0d0907"/>` +
      // jendela hujan
      `<rect x="6" y="14" width="26" height="38" fill="#2a303a"/><rect x="7.5" y="15.5" width="23" height="35" fill="#0b1119"/><ellipse cx="19" cy="33" rx="12" ry="17" fill="url(#cold)"/>` +
      rain(8, 30, 16, 49, 10, 3) +
      `<line x1="19" y1="15.5" x2="19" y2="50.5" stroke="#2a303a" stroke-width="0.9"/><rect x="5" y="50" width="28" height="1.8" fill="#2a303a"/>` +
      // rak berkas
      `<rect x="64" y="17" width="34" height="23" fill="#2a1d14" stroke="#150e08" stroke-width="0.4"/>${berkas}` +
      // lemari arsip besi
      `<rect x="100" y="28" width="17" height="48" fill="#4a5056" stroke="#14171a" stroke-width="0.5"/>` +
      [0, 1, 2, 3].map((i) => `<rect x="101.4" y="${f(29.4 + i * 11.6)}" width="14.2" height="10.4" fill="#3f454b" stroke="#252a2e" stroke-width="0.3"/><rect x="106.2" y="${f(33.4 + i * 11.6)}" width="4.6" height="1.2" fill="#9aa0a6"/>`).join('') +
      (s.drawerOpen ? `<polygon points="101.4,41 115.6,41 118,47 99,47" fill="#5a6168" stroke="#252a2e" stroke-width="0.3"/><rect x="103" y="42" width="11" height="3.2" fill="#e8e1c8" fill-opacity="0.9"/>` : '') +
      // brankas hijau
      `<rect x="129" y="44" width="22" height="36" fill="#2f4a3a" stroke="#0e1a13" stroke-width="0.6"/><rect x="131" y="46" width="18" height="32" fill="none" stroke="#1f3328" stroke-width="0.4"/>` +
      `<circle cx="140" cy="60" r="5" fill="#3d5a48" stroke="#0e1a13" stroke-width="0.4"/><circle cx="140" cy="60" r="2.2" fill="#b79a3c"/><line x1="140" y1="55.6" x2="140" y2="57.2" stroke="#e8e1c8" stroke-width="0.4"/>` +
      `<rect x="145.6" y="58" width="2.2" height="7" rx="0.6" fill="#b79a3c"/>` +
      // meja
      `<polygon points="52,66 100,66 104,74 48,74" fill="#4d3524"/><rect x="48" y="74" width="56" height="6" fill="#36251a"/>` +
      `<g transform="rotate(-4 90 68)"><rect x="84" y="62.4" width="11" height="7.6" fill="#e8e1c8" stroke="#9a8f70" stroke-width="0.25"/><line x1="85.6" y1="64.6" x2="93" y2="64.4" stroke="#7a7058" stroke-width="0.25"/><line x1="85.6" y1="66.4" x2="93" y2="66.2" stroke="#7a7058" stroke-width="0.25"/></g>` +
      `<ellipse cx="58" cy="66.4" rx="2.6" ry="0.9" fill="#1b1b1b"/><line x1="58" y1="66.4" x2="58" y2="58" stroke="#1b1b1b" stroke-width="0.7"/><polygon points="53.6,54 62.4,54 64.4,59.6 51.6,59.6" fill="#2f6e55"/>` +
      `<ellipse class="lamp-glow" cx="60" cy="68" rx="30" ry="14" fill="url(#glow)"/>` +
      `<rect x="68" y="61.4" width="10" height="5" rx="1" fill="#15171a"/><circle cx="72" cy="63.2" r="1.4" fill="#2a2d31"/>` +
      figure,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 4: gembok sandi pintu utilitas, tampak dekat. Tombol 0, 1, dan 3 mengilap (petunjuk teka-teki).
const GEMBOK_TOMBOL = [
  { d: 1, x: 28.8, y: 47 },
  { d: 2, x: 54.4, y: 47 },
  { d: 3, x: 80, y: 47 },
  { d: 4, x: 105.6, y: 47 },
  { d: 5, x: 131.2, y: 47 },
  { d: 6, x: 28.8, y: 68 },
  { d: 7, x: 54.4, y: 68 },
  { d: 8, x: 80, y: 68 },
  { d: 9, x: 105.6, y: 68 },
  { d: 0, x: 131.2, y: 68 },
];

function gembok(s) {
  const entered = Math.max(0, Math.min(4, Number(s.entered) || 0));
  let keys = '';
  for (const k of GEMBOK_TOMBOL) {
    const shiny = k.d === 0 || k.d === 1 || k.d === 3;
    keys +=
      `<rect x="${f(k.x - 8)}" y="${f(k.y - 7)}" width="16" height="14" rx="1.6" fill="${shiny ? '#cfd2d6' : '#55585d'}" stroke="#0e0f11" stroke-width="0.5"/>` +
      (shiny ? `<rect x="${f(k.x - 7)}" y="${f(k.y - 6)}" width="14" height="3" rx="1" fill="#ffffff" fill-opacity="0.35"/>` : `<rect x="${f(k.x - 7)}" y="${f(k.y + 3)}" width="14" height="3" rx="1" fill="#3a3c3f" fill-opacity="0.6"/>`) +
      `<text x="${k.x}" y="${f(k.y + 3.4)}" font-size="9" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="${shiny ? '#1c1d20' : '#9a9da2'}">${k.d}</text>`;
  }
  let slots = '';
  for (let i = 0; i < 4; i++) {
    const x = 43 + i * 19;
    slots += `<rect x="${x}" y="14" width="15" height="14" rx="1.4" fill="#0b0c0e" stroke="#2a2c30" stroke-width="0.5"/>`;
    if (i < entered) slots += `<circle cx="${f(x + 7.5)}" cy="21" r="3.2" fill="${s.open ? '#7fb069' : '#e6c25a'}"/>`;
  }
  return wrap(
    'gembok_utilitas',
    'Gembok sandi di pintu besi tanpa nomor: sepuluh tombol dalam dua baris, tiga di antaranya mengilap, dan empat lubang tampilan di atasnya',
    `<defs><linearGradient id="gmDoor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40454b"/><stop offset="1" stop-color="#2c3035"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#gmDoor)"/>` +
      `<line x1="12" y1="0" x2="12" y2="100" stroke="#23262a" stroke-width="0.5"/><line x1="148" y1="0" x2="148" y2="100" stroke="#23262a" stroke-width="0.5"/>` +
      `<path d="M22 0 Q24 20 21 40 Q23 70 20 100" fill="none" stroke="#6b4a35" stroke-width="0.6" stroke-opacity="0.45"/><path d="M138 0 Q135 30 139 55 Q136 80 138 100" fill="none" stroke="#6b4a35" stroke-width="0.6" stroke-opacity="0.45"/>` +
      // pelat gembok baru di atas karat lama
      `<rect x="14" y="6" width="132" height="76" rx="3" fill="#2a2d31" stroke="#0e0f11" stroke-width="0.7"/><rect x="16" y="8" width="128" height="72" rx="2" fill="none" stroke="#4d5157" stroke-width="0.4"/>` +
      slots +
      keys +
      // lampu kecil di atas pintu
      `<ellipse class="lamp-glow" cx="80" cy="40" rx="70" ry="38" fill="url(#glow)" fill-opacity="0.2"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 4: ruang utilitas (PABX, dek perekam, papan klip, kotak sekering).
function utilitas(s) {
  let jacks = '';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 9; c++) {
      jacks += `<circle cx="${f(26 + c * 4.6)}" cy="${f(23 + r * 5.6)}" r="1" fill="#0b0c0e" stroke="#6b6f75" stroke-width="0.25"/>`;
    }
    jacks += `<rect x="63.4" y="${f(21.6 + r * 5.6)}" width="3.6" height="2.4" fill="#d9d3c0"/>`;
  }
  const cables =
    `<path d="M30 25 Q28 40 34 52" fill="none" stroke="#c4651e" stroke-width="0.8"/><path d="M39 25 Q44 38 40 52" fill="none" stroke="#2a6e9a" stroke-width="0.8"/>` +
    `<path d="M48 31 Q54 44 49 52" fill="none" stroke="#c4651e" stroke-width="0.8"/><path d="M57 37 Q61 46 56 52" fill="none" stroke="#7a8a3a" stroke-width="0.8"/>`;
  const deck =
    `<rect x="78" y="52" width="30" height="16" rx="1" fill="#1c1d20" stroke="#08090a" stroke-width="0.4"/>` +
    `<rect x="80" y="54" width="14" height="8" fill="#0d0f12"/>` +
    `<circle cx="84" cy="58" r="1.6" fill="#3d3f44"/><circle cx="90" cy="58" r="1.6" fill="#3d3f44"/>` +
    (s.deckEmpty ? '' : `<rect x="80.6" y="54.6" width="12.8" height="6.8" fill="#2b2b30"/><rect x="82" y="55.6" width="9.6" height="2.4" fill="#e8e1c8"/>`) +
    `<rect x="97" y="55" width="8" height="2.4" fill="#8b1f1f"/><rect x="97" y="59" width="8" height="2.4" fill="#c8c8c0"/><rect x="97" y="63" width="8" height="2.4" fill="#c8c8c0"/>`;
  const board =
    `<line x1="120" y1="18" x2="120" y2="24" stroke="#6b5a3e" stroke-width="0.5"/>` +
    `<rect x="113" y="24" width="14" height="22" fill="#5a4a30" stroke="#2a2012" stroke-width="0.4"/>` +
    (s.logTaken
      ? ''
      : `<rect x="114.6" y="26" width="10.8" height="17.6" fill="#e8e1c8" stroke="#8a7f62" stroke-width="0.25"/>` +
        `<line x1="116" y1="29" x2="124" y2="29" stroke="#7a7058" stroke-width="0.3"/><line x1="116" y1="32" x2="124" y2="32" stroke="#7a7058" stroke-width="0.3"/><line x1="116" y1="35" x2="124" y2="35" stroke="#7a7058" stroke-width="0.3"/>` +
        `<line x1="115.4" y1="38.6" x2="124.6" y2="38.6" stroke="#b33b3b" stroke-width="0.6"/>`) +
    `<rect x="117" y="22.6" width="6" height="2.4" fill="#8a8d92"/>`;
  const box =
    `<rect x="133" y="20" width="18" height="28" fill="#3d4247" stroke="#0e1114" stroke-width="0.5"/>` +
    (s.boxOpen
      ? `<polygon points="133,20 126,23 126,45 133,48" fill="#4a5056" stroke="#0e1114" stroke-width="0.4"/>`
      : `<rect x="135" y="22" width="14" height="24" fill="none" stroke="#252a2e" stroke-width="0.4"/>`) +
    [0, 1, 2].map((i) => `<rect x="${f(136 + i * 4.2)}" y="26" width="3" height="8" rx="0.6" fill="${i === 1 ? '#0e1114' : '#c9a24f'}"/>`).join('') +
    `<rect x="136" y="38" width="12" height="2" fill="#d9d3c0" fill-opacity="0.7"/>`;
  return wrap(
    'ruang_utilitas',
    'Ruang utilitas yang sempit: papan PABX dengan ratusan lubang dan kabel jingga, dek perekam kaset, papan klip berisi cetakan, dan kotak sekering abu-abu',
    `<defs><linearGradient id="utWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171a"/><stop offset="1" stop-color="#22262a"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#utWall)"/><rect y="76" width="160" height="24" fill="#0e1012"/><rect y="75.4" width="160" height="0.8" fill="#08090a"/>` +
      // kabel tebal dari langit-langit ke jalur 2 papan PABX
      `<path d="M16 0 Q18 12 30 22" fill="none" stroke="#0b0c0e" stroke-width="2.4"/><path d="M16 0 Q18 12 30 22" fill="none" stroke="#2a2c30" stroke-width="0.5"/>` +
      // papan PABX
      `<rect x="22" y="16" width="48" height="38" fill="#2c3036" stroke="#0e1114" stroke-width="0.6"/>${jacks}${cables}` +
      // meja kecil dan dek
      `<rect x="72" y="68" width="42" height="3" fill="#33231a"/><rect x="74" y="71" width="3" height="14" fill="#2a1d14"/><rect x="109" y="71" width="3" height="14" fill="#2a1d14"/>` +
      deck +
      board +
      box +
      `<ellipse class="lamp-glow" cx="90" cy="30" rx="70" ry="40" fill="url(#glow)" fill-opacity="0.28"/>` +
      // pintu keluar di sisi dekat
      `<rect x="62" y="90" width="36" height="10" fill="#0a0b0c"/><rect x="64" y="91.6" width="32" height="8.4" fill="#f2c27a" fill-opacity="0.1"/>`,
  );
}

// ---------------------------------------------------------------------------------------------
// Bab 5: pintu besi GUDANG dari dekat (dua gembok), lorong bawah, pintu sel dengan tujuh pelat, sel Bima, ruang arsip bawah.
function pintuBawah(s) {
  let rivets = '';
  for (let i = 0; i < 9; i++) {
    rivets += `<circle cx="${f(30 + i * 9.6)}" cy="12" r="0.7" fill="#2c3035"/><circle cx="${f(30 + i * 9.6)}" cy="88" r="0.7" fill="#2c3035"/>`;
  }
  const bukaan = s.doorOpen
    ? `<rect x="24" y="8" width="88" height="84" fill="#020304"/>` +
      `<polygon points="24,8 40,14 40,86 24,92" fill="#4a4f55" stroke="#14171a" stroke-width="0.5"/>` +
      `<rect x="44" y="64" width="64" height="5" fill="#1a1d20"/><rect x="48" y="72" width="56" height="5" fill="#121417"/><rect x="52" y="80" width="48" height="5" fill="#0c0d10"/>` +
      `<ellipse cx="76" cy="90" rx="30" ry="5" fill="#f2c27a" fill-opacity="0.08"/>`
    : `<rect x="24" y="8" width="88" height="84" fill="#4a4f55" stroke="#14171a" stroke-width="0.7"/>` +
      `<rect x="28" y="12" width="80" height="76" fill="none" stroke="#33373c" stroke-width="0.5"/>${rivets}` +
      `<rect x="48" y="15" width="40" height="8" fill="#d9d3c0"/><text x="68" y="21.2" font-size="5.2" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a2a2a">GUDANG</text>` +
      `<rect x="100" y="26" width="8" height="8" rx="1" fill="#2a2d31"/><rect x="96" y="29" width="14" height="2.6" rx="1" fill="#8a8f95"/>`;
  // gembok tua di badan pintu: terbuka bila kuncinya sudah dipakai
  const tua = s.doorOpen
    ? ''
    : `<rect x="36" y="42" width="18" height="16" rx="1.5" fill="#2b2a28" stroke="#0e0d0c" stroke-width="0.4"/>` +
      (s.oldOpen
        ? `<rect x="38" y="52" width="8" height="7" rx="1" fill="#6b4a2a" stroke="#2a1c10" stroke-width="0.3" transform="rotate(-14 42 55)"/><path d="M39.6 52.4 Q42 47.6 44.4 51" fill="none" stroke="#8a8f95" stroke-width="1" transform="rotate(-14 42 55)"/>`
        : `<rect x="41" y="49" width="8" height="7" rx="1" fill="#6b4a2a" stroke="#2a1c10" stroke-width="0.3"/><path d="M42.6 49 Q45 43.6 47.4 49" fill="none" stroke="#8a8f95" stroke-width="1"/><circle cx="45" cy="52" r="0.9" fill="#0e0d0c"/>`);
  // gembok baru berantai: rantai melintang pintu, gembok mengilap
  const baru = s.doorOpen
    ? `<path d="M26 60 Q40 78 54 86" fill="none" stroke="#9aa0a6" stroke-width="0.9" stroke-dasharray="1.4 0.9"/>`
    : s.newOpen
      ? `<path d="M24 52 Q40 58 74 54" fill="none" stroke="#9aa0a6" stroke-width="0.9" stroke-dasharray="1.4 0.9"/>` +
        `<path d="M74 54 Q80 70 78 84" fill="none" stroke="#9aa0a6" stroke-width="0.9" stroke-dasharray="1.4 0.9"/>` +
        `<rect x="76" y="82" width="9" height="7" rx="1.2" fill="#cfd2d6" stroke="#4a4a40" stroke-width="0.3"/><path d="M77 82 Q80.5 77 84 81" fill="none" stroke="#cfd2d6" stroke-width="1"/>`
      : `<path d="M24 52 Q68 64 112 52" fill="none" stroke="#9aa0a6" stroke-width="1" stroke-dasharray="1.6 1"/>` +
        `<rect x="78.6" y="56" width="9" height="8" rx="1.2" fill="#d6d9dd" stroke="#4a4a40" stroke-width="0.3"/><rect x="79.4" y="56.6" width="7.4" height="2" fill="#ffffff" fill-opacity="0.45"/><path d="M80 56 Q83 50.6 86 56" fill="none" stroke="#d6d9dd" stroke-width="1.1"/>`;
  const ratna = s.ratna
    ? `<ellipse cx="132" cy="90" rx="9" ry="1.8" fill="#000" fill-opacity="0.4"/>` +
      `<path d="M122 90 Q120 62 132 58 Q144 62 142 90 Z" fill="#5a5e63"/>` +
      `<circle cx="132" cy="50" r="5" fill="#b98c6a"/><path d="M127 49 Q127 44 132 44 Q137 44 137 49 Q132 47 127 49 Z" fill="#2b221d"/><circle cx="132" cy="43.4" r="2.2" fill="#2b221d"/>` +
      `<rect x="124" y="72" width="16" height="1.6" fill="#2b2118"/>` +
      `<circle cx="127" cy="75" r="1" fill="#c9a24f"/><circle cx="131" cy="75.6" r="1" fill="#a9a064"/><circle cx="135" cy="75" r="1" fill="#c9a24f"/><circle cx="138" cy="75.6" r="1" fill="#8f8a6b"/>`
    : '';
  return wrap(
    'pintu_bawah',
    'Pintu besi GUDANG dari dekat: dua gembok, yang tua di badan pintu dan yang baru berantai, di dasar tangga servis yang dingin',
    `<defs><linearGradient id="pbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15181a"/><stop offset="1" stop-color="#1f2326"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#pbWall)"/><rect y="90" width="160" height="10" fill="#0e1012"/><rect y="89.4" width="160" height="0.8" fill="#08090a"/>` +
      `<line x1="0" y1="30" x2="22" y2="30" stroke="#22272a" stroke-width="0.4"/><line x1="0" y1="60" x2="22" y2="60" stroke="#22272a" stroke-width="0.4"/>` +
      `<line x1="14" y1="0" x2="14" y2="8" stroke="#0c0e0d" stroke-width="0.5"/><circle cx="14" cy="9.4" r="1.7" fill="#f6d9a0"/>` +
      `<ellipse class="lamp-glow" cx="30" cy="30" rx="50" ry="34" fill="url(#glow)" fill-opacity="0.4"/>` +
      bukaan +
      tua +
      baru +
      ratna,
  );
}

// Perspektif lorong: dinding kiri (0,0)-(40,10)-(40,82)-(0,100), dinding kanan simetris, dinding ujung (40,10)-(120,82).
const lorongSisiY = (x, a, b) => {
  const top = x * 0.25;
  const bot = 100 - x * 0.45;
  return [f(top + (bot - top) * a), f(top + (bot - top) * b)];
};

function lorongBawah(s) {
  let ceruk = '';
  for (const [xa, xb] of [[4, 12], [15, 22], [25, 31]]) {
    const [ya1, ya2] = lorongSisiY(xa, 0.32, 0.68);
    const [yb1, yb2] = lorongSisiY(xb, 0.32, 0.68);
    ceruk += `<polygon points="${xa},${ya1} ${xb},${yb1} ${xb},${yb2} ${xa},${ya2}" fill="#07080a" stroke="#2c3135" stroke-width="0.4"/>`;
    ceruk += `<polygon points="${f(xa + 0.8)},${f(ya2 - 3)} ${f(xb - 0.8)},${f(yb2 - 2.2)} ${f(xb - 0.8)},${f(yb2 - 0.4)} ${f(xa + 0.8)},${f(ya2 - 0.6)}" fill="#3a2f22"/>`;
    const mx = 160 - xb;
    const mxb = 160 - xa;
    ceruk += `<polygon points="${mx},${yb1} ${mxb},${ya1} ${mxb},${ya2} ${mx},${yb2}" fill="#07080a" stroke="#2c3135" stroke-width="0.4"/>`;
    ceruk += `<polygon points="${f(mx + 0.8)},${f(yb2 - 2.2)} ${f(mxb - 0.8)},${f(ya2 - 3)} ${f(mxb - 0.8)},${f(ya2 - 0.6)} ${f(mx + 0.8)},${f(yb2 - 0.4)}" fill="#3a2f22"/>`;
  }
  let papan = `<rect x="58" y="12" width="44" height="18" fill="#4a3826" stroke="#1b120b" stroke-width="0.5"/>`;
  for (let i = 0; i < 7; i++) {
    const y = 14 + i * 2.2;
    papan += `<line x1="60.4" y1="${f(y + 1)}" x2="${f(81 + (i % 3) * 3)}" y2="${f(y + 1)}" stroke="#d9d3c0" stroke-width="0.5"/>`;
    if (i < 6) papan += `<rect x="86" y="${f(y - 0.1)}" width="13" height="1.6" fill="#a62f2f"/>`;
  }
  const pintuSel = s.selOpen
    ? `<rect x="53" y="36" width="22" height="46" fill="#05060a"/><rect x="55" y="38" width="18" height="42" fill="#f2c27a" fill-opacity="0.45"/><polygon points="53,36 60,39 60,80 53,82" fill="#4a4f55" stroke="#14171a" stroke-width="0.4"/>`
    : `<rect x="53" y="36" width="22" height="46" fill="#3c4046" stroke="#0e1114" stroke-width="0.5"/><rect x="55.4" y="39" width="17.2" height="40" fill="none" stroke="#2a2e32" stroke-width="0.4"/>` +
      `<rect x="58" y="48" width="12" height="3" fill="#b79a3c"/><rect x="58" y="54" width="12" height="3" fill="#b79a3c"/><rect x="58" y="60" width="12" height="3" fill="#b79a3c"/>`;
  const pintuArsip =
    `<rect x="85" y="36" width="22" height="46" fill="#2b2118" stroke="#0c0805" stroke-width="0.5"/><rect x="87.4" y="39" width="17.2" height="40" fill="none" stroke="#1b130c" stroke-width="0.4"/>` +
    `<rect x="89" y="43" width="14" height="4" fill="#b79a3c"/><text x="96" y="46.2" font-size="2.6" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">ARSIP</text><circle cx="102" cy="62" r="0.9" fill="#b79a3c"/>`;
  const ratna = s.ratna
    ? `<ellipse cx="128" cy="94" rx="9" ry="1.8" fill="#000" fill-opacity="0.4"/>` +
      `<path d="M118 94 Q116 70 128 66 Q140 70 138 94 Z" fill="#5a5e63"/>` +
      `<circle cx="128" cy="59" r="4.6" fill="#b98c6a"/><path d="M123.6 58 Q123.6 53.4 128 53.4 Q132.4 53.4 132.4 58 Q128 56.2 123.6 58 Z" fill="#2b221d"/><circle cx="128" cy="52.8" r="2" fill="#2b221d"/>` +
      `<circle cx="123" cy="80" r="1" fill="#c9a24f"/><circle cx="127" cy="80.6" r="1" fill="#a9a064"/><circle cx="131" cy="80" r="1" fill="#c9a24f"/>`
    : '';
  let tangga = '';
  for (let i = 0; i < 5; i++) tangga += `<rect x="${f(30 + i * 1.5)}" y="${f(82 + i * 3.6)}" width="${f(36 - i * 3)}" height="3.2" fill="${i % 2 ? '#2b3036' : '#343a41'}" stroke="#0e1114" stroke-width="0.25"/>`;
  return wrap(
    'lorong_bawah',
    'Lorong beton di bawah tangga servis: enam ceruk berisi kotak di kedua dinding, papan nama bercap merah di ujung, pintu sel dan pintu arsip, dan satu bohlam',
    `<defs><linearGradient id="lbbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171a"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="#0c0e10"/>` +
      `<polygon points="0,0 40,10 40,82 0,100" fill="#1d2226"/><polygon points="160,0 120,10 120,82 160,100" fill="#1a1f22"/>` +
      `<polygon points="0,0 160,0 120,10 40,10" fill="#121517"/><polygon points="0,100 160,100 120,82 40,82" fill="url(#lbbFloor)"/>` +
      `<rect x="40" y="10" width="80" height="72" fill="#252a2e"/>` +
      `<line x1="0" y1="3" x2="40" y2="12" stroke="#2c3135" stroke-width="1.2"/><line x1="160" y1="3" x2="120" y2="12" stroke="#2c3135" stroke-width="1.2"/><line x1="0" y1="7" x2="40" y2="15" stroke="#2c3135" stroke-width="0.8"/>` +
      ceruk +
      papan +
      pintuSel +
      pintuArsip +
      `<ellipse cx="80" cy="90" rx="22" ry="3" fill="#1a2a3a" fill-opacity="0.5"/>` +
      `<line x1="80" y1="0" x2="80" y2="5" stroke="#0c0e0d" stroke-width="0.5"/><circle cx="80" cy="6.4" r="1.7" fill="#f6d9a0"/>` +
      `<ellipse class="lamp-glow" cx="80" cy="30" rx="60" ry="30" fill="url(#glow)" fill-opacity="0.35"/>` +
      tangga +
      ratna,
  );
}

function pintuSelArt(s) {
  let plates = '';
  for (const p of PELAT_SEL) {
    const x = f(p.x * 1.6);
    const nama = p.lengkap.split(' ')[0].toUpperCase();
    plates += s.open
      ? `<rect x="${f(p.x * 1.6 - 14)}" y="${p.y - 8}" width="28" height="16" rx="1.4" fill="#1e1a14" stroke="#0b0a08" stroke-width="0.4"/>`
      : `<rect x="${f(p.x * 1.6 - 14)}" y="${p.y - 8}" width="28" height="16" rx="1.4" fill="#b79a3c" stroke="#5a431a" stroke-width="0.5"/>` +
        `<rect x="${f(p.x * 1.6 - 13)}" y="${p.y - 7}" width="26" height="2.6" rx="1" fill="#e6d08a" fill-opacity="0.5"/>` +
        `<text x="${x}" y="${f(p.y - 0.4)}" font-size="3.4" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a1a08">${nama}</text>` +
        `<text x="${x}" y="${f(p.y + 4.4)}" font-size="3" font-family="sans-serif" text-anchor="middle" fill="#3a2a10">${p.tahun}</text>`;
  }
  const buka = s.open
    ? `<rect x="118" y="6" width="34" height="90" fill="#f2c27a" fill-opacity="0.35"/><polygon points="152,6 130,12 130,90 152,96" fill="#4a4f55" stroke="#14171a" stroke-width="0.5"/>`
    : '';
  return wrap(
    'pintu_sel',
    'Pintu besi sel ketujuh dari dekat: tujuh pelat nama kuningan dalam dua baris yang tidak berurutan, tanpa lubang kunci',
    `<defs><linearGradient id="psDoor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43484e"/><stop offset="1" stop-color="#2f3338"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="#0c0e10"/>` +
      `<rect x="8" y="6" width="144" height="90" fill="url(#psDoor)" stroke="#0e1114" stroke-width="0.7"/><rect x="12" y="10" width="136" height="82" fill="none" stroke="#585d63" stroke-width="0.4"/>` +
      `<rect x="6" y="18" width="4" height="10" fill="#23262a"/><rect x="6" y="70" width="4" height="10" fill="#23262a"/>` +
      `<rect x="14" y="14" width="132" height="58" rx="2" fill="#2a2d31" stroke="#0e0f11" stroke-width="0.5"/>` +
      plates +
      `<rect x="60" y="78" width="40" height="3.6" rx="1.4" fill="${s.open ? '#e6c25a' : '#8a8f95'}"/>` +
      buka +
      `<ellipse class="lamp-glow" cx="80" cy="40" rx="70" ry="38" fill="url(#glow)" fill-opacity="0.18"/>`,
  );
}

function selBima(s) {
  const bima = s.bima !== false;
  const figur = bima
    ? `<ellipse cx="99" cy="76" rx="16" ry="2" fill="#000" fill-opacity="0.35"/>` +
      `<path d="M89 74 Q86 54 96 48 Q104 48 108 56 Q112 66 110 74 Z" fill="#5d6b78"/>` +
      `<circle cx="99" cy="40" r="5.6" fill="#c79a78"/><path d="M93.4 39 Q93.6 33 99 33 Q104.4 33 104.6 39 Q99 36.4 93.4 39 Z" fill="#15110e"/>` +
      `<path d="M94 56 Q92 66 96 72" fill="none" stroke="#c79a78" stroke-width="2.6" stroke-linecap="round"/><path d="M106 58 Q108 66 104 72" fill="none" stroke="#c79a78" stroke-width="2.6" stroke-linecap="round"/>`
    : '';
  const belakang = s.backDoorAjar
    ? `<rect x="124" y="20" width="22" height="28" fill="#020304"/><polygon points="124,20 130,22 130,46 124,48" fill="#4a4f55" stroke="#14171a" stroke-width="0.4"/><rect x="132" y="24" width="12" height="2" fill="#1a1d20"/><rect x="132" y="30" width="12" height="2" fill="#15171a"/>`
    : `<rect x="124" y="20" width="22" height="28" fill="#3c4046" stroke="#0e1114" stroke-width="0.5"/><rect x="126.4" y="22.4" width="17.2" height="23.2" fill="none" stroke="#2a2e32" stroke-width="0.4"/><circle cx="141" cy="34" r="0.9" fill="#1a1d20"/>`;
  let goresan = '';
  for (let g = 0; g < 5; g++) {
    for (let i = 0; i < 4; i++) goresan += `<line x1="${f(22 + g * 5.2 + i * 0.9)}" y1="${f(24 + (g % 2) * 8)}" x2="${f(22 + g * 5.2 + i * 0.9)}" y2="${f(30 + (g % 2) * 8)}" stroke="#0b0c0e" stroke-width="0.4"/>`;
    goresan += `<line x1="${f(21 + g * 5.2)}" y1="${f(28 + (g % 2) * 8)}" x2="${f(26 + g * 5.2)}" y2="${f(26 + (g % 2) * 8)}" stroke="#0b0c0e" stroke-width="0.4"/>`;
  }
  return wrap(
    'sel_bima',
    'Sel beton sempit: ranjang lipat, satu bohlam, goresan hitungan hari di dinding, rak kecil dengan nampan, dan pintu logam kecil di dinding belakang',
    `<defs><linearGradient id="sbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2022"/><stop offset="1" stop-color="#262b2e"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#sbWall)"/><rect y="78" width="160" height="22" fill="#111315"/><rect y="77.4" width="160" height="0.8" fill="#08090a"/>` +
      `<line x1="0" y1="40" x2="160" y2="40" stroke="#22272a" stroke-width="0.35"/><line x1="0" y1="60" x2="160" y2="60" stroke="#22272a" stroke-width="0.35"/>` +
      goresan +
      belakang +
      // ranjang lipat
      `<rect x="72" y="62" width="62" height="5" rx="1" fill="#4a3d2a"/><rect x="74" y="67" width="2" height="11" fill="#1a1d20"/><rect x="130" y="67" width="2" height="11" fill="#1a1d20"/>` +
      `<rect x="76" y="58" width="18" height="5" rx="2" fill="#8d8670"/>` +
      figur +
      // rak dan nampan
      `<rect x="22" y="72" width="30" height="2" fill="#33231a"/><rect x="24" y="74" width="2" height="12" fill="#2a1d14"/><rect x="48" y="74" width="2" height="12" fill="#2a1d14"/>` +
      `<rect x="26" y="68" width="22" height="4" rx="0.8" fill="#8a8f95"/><ellipse cx="32" cy="67.4" rx="5" ry="1.2" fill="#d9d3c0"/><rect x="40" y="64" width="5" height="5" rx="0.8" fill="#cfcab9"/>` +
      `<path class="steam" d="M32 66 Q31 63 32.4 61.4" fill="none" stroke="#d9d3c0" stroke-width="0.4" stroke-opacity="0.7"/>` +
      // rak barang di kanan
      `<rect x="128" y="74" width="24" height="2" fill="#33231a"/><rect x="130" y="68" width="8" height="6" fill="#3a4a5a"/><circle cx="145" cy="71" r="2.4" fill="#c9a24f"/><rect x="141" y="66" width="8" height="2" fill="#6a6a5a"/>` +
      // bohlam
      `<line x1="80" y1="0" x2="80" y2="6" stroke="#0c0e0d" stroke-width="0.5"/><circle cx="80" cy="7.4" r="1.7" fill="#f6d9a0"/>` +
      `<ellipse class="lamp-glow" cx="80" cy="40" rx="64" ry="38" fill="url(#glow)" fill-opacity="0.32"/>` +
      // ambang pintu ke lorong di sisi dekat
      `<rect x="56" y="90" width="42" height="10" fill="#0a0b0c"/><rect x="58" y="91.6" width="38" height="8.4" fill="#f2c27a" fill-opacity="0.1"/>`,
  );
}

function arsipBawah(s) {
  const laci = (i) => {
    const y = 24 + i * 10.4;
    const buka = i === 4 && s.drawerEmpty;
    return (
      `<rect x="94" y="${f(y)}" width="36" height="9" rx="0.8" fill="${buka ? '#1a1d20' : '#6a6f75'}" stroke="#14171a" stroke-width="0.4"/>` +
      `<rect x="106" y="${f(y + 1.6)}" width="12" height="2.6" fill="#d9d3c0"/><text x="112" y="${f(y + 3.6)}" font-size="2" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a2a2a">M.W. ${i + 1}</text>` +
      `<circle cx="123" cy="${f(y + 6.4)}" r="${i === 4 ? 0.9 : 0.5}" fill="#1a1d20"/>`
    );
  };
  let lemari = `<rect x="92" y="20" width="40" height="56" fill="#50555b" stroke="#14171a" stroke-width="0.5"/>`;
  for (let i = 0; i < 5; i++) lemari += laci(i);
  let kotak = `<rect x="8" y="38" width="36" height="2" fill="#33231a"/><rect x="8" y="22" width="36" height="2" fill="#33231a"/>`;
  for (const [x, y, w, h, c] of [[10, 28, 9, 10, '#6a5a3a'], [20, 29, 8, 9, '#4a5a4a'], [29, 27, 10, 11, '#5a4a3a'], [12, 12, 10, 10, '#4a4a5a'], [24, 13, 9, 9, '#5a3a3a'], [34, 11, 8, 11, '#3a4a5a']]) {
    kotak += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#14171a" stroke-width="0.3"/><rect x="${x + 1}" y="${f(y + h / 2 - 1)}" width="${w - 2}" height="2" fill="#d9d3c0" fill-opacity="0.6"/>`;
  }
  const buku = s.ledgerTaken
    ? `<rect x="36" y="58" width="22" height="3" fill="#15110e"/>`
    : `<polygon points="34,58 47,56 60,58 60,64 47,62 34,64" fill="#d8d0b8" stroke="#8a7f62" stroke-width="0.3"/><line x1="47" y1="56" x2="47" y2="62" stroke="#8a7f62" stroke-width="0.4"/>` +
      `<line x1="37" y1="59.4" x2="45" y2="58.4" stroke="#7a7058" stroke-width="0.3"/><line x1="37" y1="61.2" x2="45" y2="60.2" stroke="#7a7058" stroke-width="0.3"/><line x1="49" y1="58.4" x2="57" y2="59.4" stroke="#7a7058" stroke-width="0.3"/><line x1="49" y1="60.2" x2="57" y2="61.2" stroke="#7a7058" stroke-width="0.3"/>`;
  return wrap(
    'arsip_bawah',
    'Ruang arsip bawah yang kecil dan kering: meja dengan buku besar terbuka, rak kotak foto pegawai, lemari kaset lima laci berlabel M.W., dan telepon dinding',
    `<defs><linearGradient id="abWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1e1b"/><stop offset="1" stop-color="#232824"/></linearGradient></defs>` +
      `<rect width="160" height="100" fill="url(#abWall)"/><rect y="80" width="160" height="20" fill="#101311"/><rect y="79.4" width="160" height="0.8" fill="#08090a"/>` +
      kotak +
      // telepon dinding
      `<rect x="68" y="20" width="12" height="18" rx="1.4" fill="#141517" stroke="#08090a" stroke-width="0.4"/><circle cx="74" cy="29" r="3.4" fill="none" stroke="#8a8a8a" stroke-width="0.4"/><circle cx="74" cy="29" r="0.6" fill="#8a8a8a"/>` +
      `<rect x="66.6" y="18" width="14.8" height="3.6" rx="1.6" fill="#141517"/><path d="M68 21 Q64 30 69 36" fill="none" stroke="#141517" stroke-width="0.5"/><rect x="72" y="35" width="4" height="2" fill="#d9d3c0"/><text x="74" y="36.6" font-size="1.8" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#2a2a2a">3</text>` +
      lemari +
      // meja dan lampu
      `<rect x="26" y="64" width="40" height="3" fill="#3b2a1d"/><rect x="28" y="67" width="3" height="16" fill="#2a1d14"/><rect x="61" y="67" width="3" height="16" fill="#2a1d14"/>` +
      buku +
      `<ellipse cx="30" cy="63.6" rx="2.6" ry="0.8" fill="#1b1b1b"/><line x1="30" y1="63.6" x2="30" y2="54" stroke="#1b1b1b" stroke-width="0.7"/><polygon points="26,50 34,50 36,55 24,55" fill="#2f6e55"/>` +
      `<ellipse class="lamp-glow" cx="40" cy="58" rx="40" ry="24" fill="url(#glow)" fill-opacity="0.45"/>` +
      `<rect x="62" y="90" width="36" height="10" fill="#0a0b0c"/><rect x="64" y="91.6" width="32" height="8.4" fill="#f2c27a" fill-opacity="0.1"/>`,
  );
}

const BUILDERS = {
  lobi,
  lorong_3: lorong,
  kamar_307: kamar,
  ruang_arsip: arsip,
  pelat_dinding: pelat,
  ruang_rekam: rekam,
  tangga_servis: tanggaServis,
  kantor_ratna: kantor,
  gembok_utilitas: gembok,
  ruang_utilitas: utilitas,
  pintu_bawah: pintuBawah,
  lorong_bawah: lorongBawah,
  pintu_sel: pintuSelArt,
  sel_bima: selBima,
  arsip_bawah: arsipBawah,
};

export function renderArt(artId, artState = {}) {
  const build = BUILDERS[artId];
  if (!build) throw new Error('Gambar tidak ada: ' + artId);
  return build(artState);
}

// Gambar layar ending: lobi pagi dengan pintu depan terbuka, satu keadaan per ending (dipakai src/ui/endingPanel.js).
export function renderEndingArt(endingId) {
  return lobi({
    ending: endingId,
    doorOpen: true,
    dim: false,
    dark: false,
    receptionist: endingId === 'hotel_menang',
    arsipDoor: true,
    drawer: true,
    liftDead: true,
    stairsDark: true,
    clock: '03.14',
    clockSweep: true,
  });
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
