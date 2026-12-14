#!/usr/bin/env node
/*
 * Uji asap di peramban sungguhan: Chrome tanpa kepala dengan profil sementara sendiri (bukan profil
 * Chrome siapa pun) dan port debug acak. Server statis kecil dijalankan dari skrip ini. Skrip memainkan
 * potongan Bab 1, Bab 2, Bab 3, Bab 4, Bab 5, dan Bab 6 (Tahap A sampai kartu "Akhir Bab 6", lalu Tahap B sampai satu ending) lewat klik dan tombol
 * sungguhan, lalu memeriksa:
 *   - tidak ada galat konsol, pengecualian, atau permintaan jaringan keluar
 *   - alur cerita, bukti, catatan kasus, pengaturan, simpan dan muat
 *   - suara benar-benar dibuat (AudioContext berjalan, kunci_berputar dimainkan) dan semua resep
 *     sintesis menghasilkan bunyi (OfflineAudioContext: tidak senyap, tidak NaN)
 *   - tata letak di lebar 360 piksel: tanpa gulir samping, target sentuh minimal 44 piksel, tiap hotspot terjangkau,
 *     termasuk ruang arsip, lorong yang memanjang, dan tab Linimasa
 *   - Bab 2: rekaman dengan suara berganti, keheningan, keputusan pemain, lewati adegan, linimasa disusun dengan klik dan keyboard
 *   - Bab 3: teka-teki pelat dengan klik dan keyboard (salah, petunjuk, benar), dinding terbuka, ruang rekam, mesin ketik,
 *     Bu Ratna, keputusan simpan atau serahkan, perbandingan bukti, linimasa, kartu akhir Bab 3
 *   - Bab 4: lift mati dan tangga servis, Pak Hadi, wawancara Dimas dan Bu Ratna (dua rute menurut keputusan Bab 1), gembok sandi
 *     (salah, petunjuk bertingkat, benar lewat klik dan keyboard), ruang utilitas, pita jalur 1, laporan 2004 yang palsu,
 *     perbandingan bukti, keputusan percaya Bu Ratna atau Dimas, linimasa sebelas peristiwa, kartu akhir Bab 4 (dengan tombol
 *     "Lanjut ke Bab 5")
 *   - Bab 5: lobi gelap dan pintu depan terkunci dari luar, pembuka berwaktu, dua gembok (jalur Bu Ratna lewat dialog atau jalur Dimas
 *     tiga percobaan), turun dengan keheningan 3 detik dan napas di belakang, lorong bawah, teka-teki pelat sel (salah, petunjuk
 *     bertingkat, simpan dan muat ulang di tengah teka-teki, benar lewat keyboard), Bima hidup dan pesan "dari Nara" yang palsu,
 *     bukti opsional di arsip, dua keputusan (bawa naik atau cari rekaman), linimasa lima belas peristiwa, kartu akhir Bab 5
 *     (dengan tombol "Lanjut ke Bab 6")
 *   - Bab 6 Tahap A: lobi pagi tanpa Dimas, Bima di sofa atau di balik palka (menurut keputusan Bab 5), salinan kaset dari laci kelima,
 *     rekaman terakhir Maya (keheningan, bisikan Pak Hadi, kunci, suara anak pada salinan rusak), keputusan ingatan, pengakuan Pak Hadi,
 *     gerendel pintu servis, modem jalur 3, kaset sapaan malam, Bu Ratna dan jalur 3, perbandingan bukti, linimasa, antarmuka tuduhan
 *     di Catatan Kasus (klik dan keyboard), kartu akhir "Akhir Bab 6" dengan tombol "Temui Bu Ratna di lobi"
 *   - Bab 6 Tahap B: tombol HUD dan pembuka 07.52, dialog Bu Ratna (pilihan tanya, tuduhan masih bisa diubah sebelum menjawab), satu
 *     dari empat keputusan akhir (lewat klik), tuduhan terkunci, adegan ending (tombol lewati bila diminta: adegan pintu depan tidak
 *     ikut dilewati), hening total dan suara "Sekarang kamu tahu." berurutan, layar ending (judul, fokus, Tab, Escape tidak menutup,
 *     gerak dikurangi, tata letak 360 dan 1100 piksel, tangkapan layar), muat ulang dari simpanan ending, "Coba keputusan lain",
 *     ending kedua, "Kembali ke judul"
 *
 *   - Standar rilis Ciptasa (bagian 0, dijalankan di awal tiap mode pada profil bersih): tanpa ?debug di 127.0.0.1 kartu nama wajib muncul sebelum
 *     Mulai (tanpa Batal, Esc dan klik latar tidak menutupnya, satu karakter ditolak, emoji dihitung satu, maksimal 20), nama bisa diganti di
 *     Pengaturan, kalimat pencatatan kunjungan, Trakteer dan Ko-fi berdua (target dan rel benar) hanya di Pengaturan, baris Review hanya sesudah
 *     main dan form review (skor wajib, isi tidak hilang, jebakan tersembunyi, tidak terkirim dari luar situs resmi), kartu lokasi tidak muncul
 *     dan tidak ada permintaan keluar. Dengan ?debug&rilis kartu lokasi dipaksa tampil: muncul sekitar 15 detik setelah main, tersembunyi saat
 *     Pengaturan, kartu nama, atau dialog cerita terbuka, tidak modal dan tidak mengambil fokus, tidak menutupi hotspot atau tombol cerita,
 *     muat di 360 piksel, ketukan tepat saat muncul diabaikan, Tidak tersimpan dan izin browser tidak diminta. Plus tata letak 360 piksel untuk
 *     kartu nama, isi Pengaturan, dan form review. Mode --dari juga memeriksa simpanan lama tetap berbentuk sama sesudah nama diisi.
 *
 * Pakai:  node tools/smoke.mjs            (butuh Google Chrome; lokasi lain: CHROME=/path/ke/chrome)
 *         node tools/smoke.mjs --solo-rilis                 hanya bagian standar rilis (sekitar 100 detik), lalu selesai
 *         node tools/smoke.mjs --dari bab3                  mulai dari simpanan sungguhan akhir Bab 2 (test/fixtures), lewati Bab 1 dan 2
 *         node tools/smoke.mjs --dari bab3 --biarkan        memakai simpanan akhir Bab 2 jalur "biarkan" (bawaan: "hentikan")
 *         node tools/smoke.mjs --serahkan                   di Bab 3 menyerahkan isi ruang rekam ke Bu Ratna (bawaan: menyimpan dan menyalin)
 *         node tools/smoke.mjs --dari bab4                  mulai dari simpanan sungguhan akhir Bab 3 (test/fixtures), lewati Bab 1 sampai 3
 *         node tools/smoke.mjs --dari bab4 --serahkan --ancam   memilih simpanan: serahkan atau salin, Dimas ancam atau sabar (bawaan: salin, sabar)
 *         node tools/smoke.mjs --ancam                      di Bab 1 mengancam Dimas (bawaan: menelepon Bu Ratna dan menunggu), jadi rute wawancara Bab 4 terbalik
 *         node tools/smoke.mjs --percaya-dimas              di Bab 4 percaya versi Dimas (bawaan: Bu Ratna)
 *         node tools/smoke.mjs --dari bab5                  mulai dari simpanan sungguhan akhir Bab 4 (test/fixtures), lewati Bab 1 sampai 4
 *         node tools/smoke.mjs --dari bab5 --percaya-dimas --ancam --cari-rekaman   memilih simpanan akhir Bab 4 (jalur percaya, Dimas ancam
 *                                                           atau sabar) dan keputusan Bab 5 (bawaan: bawa Bima naik)
 *         node tools/smoke.mjs --cari-rekaman               di Bab 5 mengambil rekaman lebih dulu (bawaan: membawa Bima naik)
 *         node tools/smoke.mjs --dari bab6                  mulai dari simpanan sungguhan akhir Bab 5 (test/fixtures), lewati Bab 1 sampai 5
 *         node tools/smoke.mjs --dari bab6 --cari-rekaman --serahkan   memilih simpanan akhir Bab 5: Bima dibawa naik atau rekaman diambil lebih dulu
 *                                                           (--cari-rekaman), kaset disalin atau diserahkan di Bab 3 (--serahkan). Bawaan: bawa naik, salin
 *         node tools/smoke.mjs --dari bab6b --ending hapus_rekaman   mulai dari simpanan sungguhan akhir Bab 6 Tahap A (test/fixtures) dan ambil
 *                                                           satu keputusan akhir: selamatkan_bima, sebar_bukti, hapus_rekaman, ungkap_masa_lalu
 *                                                           (bawaan: selamatkan_bima). Memilih simpanan: --cari-rekaman, --serahkan, --lima-bukti,
 *                                                           --bukti-lemah. Lainnya: --lewati (pakai tombol "Lewati adegan"), --ulang <keputusan>
 *                                                           ("Coba keputusan lain" lalu keputusan kedua), --lebar 360 (lebar awal)
 *         node tools/smoke.mjs --ending ungkap_masa_lalu    putaran penuh dari layar judul, keputusan akhir yang dipilih diambil di Tahap B
 * Hasil tangkapan layar: .scratch/smoke/*.png (diabaikan git).
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PELAT } from '../data/pelat.js';
import { content } from '../story/index.js';
import { BUKTI_INTI, BUKTI_RATNA_MAYA, endingFor, hitungBuktiInti, kelimaBuktiTerverifikasi } from '../data/ending.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, '.scratch', 'smoke');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };

// Mode: --dari bab3 memuat simpanan sungguhan akhir Bab 2 dan langsung masuk Bab 3.
const argv = process.argv.slice(2);
const DARI_BAB3 = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab3';
const FIXTURE = argv.includes('--biarkan') ? 'save-v1-bab2-selesai-biarkan.json' : 'save-v1-bab2-selesai-hentikan.json';
const SERAHKAN = argv.includes('--serahkan');
const DARI_BAB4 = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab4';
const ANCAM = argv.includes('--ancam');
const PERCAYA = argv.includes('--percaya-dimas') ? 'dimas' : 'ratna';
// Simpanan akhir Bab 3 menurut pilihan: (serahkan atau salin) x (Dimas ancam atau sabar).
const FIXTURE_BAB4 = SERAHKAN
  ? ANCAM
    ? 'save-v1-bab3-selesai-serahkan.json'
    : 'save-v1-bab3-selesai-serahkan-sabar.json'
  : ANCAM
    ? 'save-v1-bab3-selesai-salin-ancam.json'
    : 'save-v1-bab3-selesai-salin.json';
const DARI_BAB5 = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab5';
const CARI_REKAMAN = argv.includes('--cari-rekaman');
// Simpanan akhir Bab 4 menurut pilihan: (percaya Bu Ratna atau Dimas) x (Dimas ancam atau sabar di Bab 1).
const FIXTURE_BAB5 =
  PERCAYA === 'ratna'
    ? ANCAM
      ? 'save-v1-bab4-selesai-ratna-serahkan.json'
      : 'save-v1-bab4-selesai-ratna.json'
    : ANCAM
      ? 'save-v1-bab4-selesai-dimas.json'
      : 'save-v1-bab4-selesai-dimas-salin.json';
const DARI_BAB6 = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab6';
// Simpanan akhir Bab 5 menurut pilihan: (Bima dibawa naik atau rekaman diambil) x (kaset disalin atau diserahkan).
const FIXTURE_BAB6 = `save-v1-bab5-selesai-${CARI_REKAMAN ? 'rekaman' : 'naik'}-${SERAHKAN ? 'serahkan' : 'salin'}.json`;
// Bab 6 Tahap B: mulai dari simpanan sungguhan akhir Tahap A (test/fixtures, direkam sebelum keputusan akhir ada).
const DARI_BAB6B = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab6b';
const opsi = (nama, bawaan) => (argv.includes(nama) ? argv[argv.indexOf(nama) + 1] : bawaan);
const KEPUTUSAN_UJI = opsi('--ending', 'selamatkan_bima'); // selamatkan_bima | sebar_bukti | hapus_rekaman | ungkap_masa_lalu
const ULANG_UJI = opsi('--ulang', null); // keputusan kedua sesudah "Coba keputusan lain" (bawaan: tidak ada)
const LEWATI_UJI = argv.includes('--lewati'); // pakai tombol "Lewati adegan" sesudah beberapa detik (bawaan: adegan diputar utuh)
const LEBAR_UJI = Number(opsi('--lebar', 1100));
const SOLO_RILIS = argv.includes('--solo-rilis'); // hanya bagian standar rilis (sekitar satu menit), lalu selesai
const SELESAI = Symbol('selesai');
// Simpanan akhir Tahap A menurut pilihan: lima bukti Ratna-Maya, bukti lemah (inti 0), atau (Bima naik atau rekaman) x (salin atau serahkan).
const FIXTURE_BAB6B = argv.includes('--lima-bukti')
  ? 'save-v1-bab6a-lima-bukti.json'
  : argv.includes('--bukti-lemah')
    ? 'save-v1-bab6a-bukti-lemah.json'
    : `save-v1-bab6a-selesai-${CARI_REKAMAN ? 'rekaman' : 'naik'}-${SERAHKAN ? 'serahkan' : 'salin'}.json`;
const URUTAN_PAKU = [...PELAT].sort((a, b) => a.urut - b.urut).map((p) => p.id);

const results = [];
const problems = { console: [], exceptions: [], network: [], failed: [], strayText: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function check(ok, message, extra) {
  results.push({ ok: Boolean(ok), message, extra });
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${message}${ok || extra === undefined ? '' : '  -> ' + JSON.stringify(extra)}`);
}

// ---------- Server statis ----------
function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      let path = decodeURIComponent(url.pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = resolve(join(ROOT, path));
      if (!file.startsWith(ROOT + sep) || file.includes(`${sep}.git${sep}`)) throw new Error('luar akar');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch (e) {
      res.writeHead(404);
      res.end('tidak ada');
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, port: server.address().port })));
}

// ---------- Klien CDP ----------
class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = [];
    ws.addEventListener('message', (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve: ok, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message}`));
        else ok(msg.result);
      } else if (msg.method) this.listeners.forEach((fn) => fn(msg));
    });
  }
  // Perintah yang tidak dijawab dalam 90 detik dianggap macet, supaya skrip berhenti dengan pesan yang jelas.
  send(method, params = {}) {
    const id = ++this.nextId;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP macet (90 detik tanpa jawaban): ${method}`));
      }, 90000);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          ok(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
    });
  }
  on(fn) {
    this.listeners.push(fn);
  }
}

async function launchChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'k307-smoke-'));
  const proc = spawn(
    CHROME,
    ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--mute-audio', `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'],
    { stdio: 'ignore' },
  );
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) throw new Error('Chrome tidak membuka port debug');
  const port = Number((await readFile(portFile, 'utf8')).split('\n')[0]);
  return { proc, profile, port };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const { server, port: webPort } = await startServer();
  const base = `http://127.0.0.1:${webPort}`;
  const chrome = await launchChrome();
  const cleanup = async () => {
    try {
      chrome.proc.kill('SIGTERM');
    } catch (e) {
      /* sudah mati */
    }
    server.close();
    await sleep(400);
    await rm(chrome.profile, { recursive: true, force: true }).catch(() => {});
  };
  process.on('exit', () => {
    try {
      chrome.proc.kill('SIGKILL');
    } catch (e) {
      /* sudah mati */
    }
  });

  try {
    const targets = await (await fetch(`http://127.0.0.1:${chrome.port}/json/list`)).json();
    // Chrome membuka tab bantu (misalnya chrome://settings/help). Tab yang diuji dijadikan tab depan, kalau tidak halamannya
    // berstatus "hidden" dan peristiwa seperti `close` pada <dialog> tidak pernah dikirim.
    const page = targets.find((t) => t.type === 'page' && !t.url.startsWith('chrome://')) || targets.find((t) => t.type === 'page');
    await fetch(`http://127.0.0.1:${chrome.port}/json/activate/${page.id}`).catch(() => {});
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, bad) => {
      ws.addEventListener('open', ok);
      ws.addEventListener('error', bad);
    });
    const cdp = new Cdp(ws);

    cdp.on((msg) => {
      const p = msg.params || {};
      if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(p.type)) problems.console.push(`${p.type}: ${(p.args || []).map((a) => a.value ?? a.description).join(' ')}`);
      if (msg.method === 'Runtime.exceptionThrown') problems.exceptions.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text);
      if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(p.entry.level)) problems.console.push(`${p.entry.source}/${p.entry.level}: ${p.entry.text} ${p.entry.url || ''}`);
      if (msg.method === 'Network.requestWillBeSent' && !p.request.url.startsWith(base) && !p.request.url.startsWith('data:')) problems.network.push(p.request.url);
      if (msg.method === 'Network.loadingFailed') problems.failed.push(`${p.errorText} ${p.blockedReason || ''}`);
      if (msg.method === 'Network.responseReceived' && p.response.status >= 400) problems.failed.push(`${p.response.status} ${p.response.url}`);
    });
    for (const d of ['Page', 'Runtime', 'Log', 'Network']) await cdp.send(`${d}.enable`);

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const waitFor = async (expression, label, timeout = 8000) => {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        if (await evalJs(`Boolean(${expression})`).catch(() => false)) return true;
        await sleep(100);
      }
      throw new Error(`Menunggu terlalu lama: ${label}`);
    };
    const el = (sel, text) =>
      `(() => { const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length > 0); return ${
        text ? `els.find((e) => e.textContent.includes(${JSON.stringify(text)}))` : 'els[0]'
      } || null; })()`;
    const mouse = (type, x, y) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    const click = async (sel, text) => {
      const r = await evalJs(`(() => { const e = ${el(sel, text)}; if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
      if (!r) throw new Error(`Elemen tidak ditemukan: ${sel} ${text || ''}`);
      await mouse('mouseMoved', r.x, r.y);
      await mouse('mousePressed', r.x, r.y);
      await mouse('mouseReleased', r.x, r.y);
      await sleep(80);
    };
    const key = async (k) => {
      const vk = { Escape: 27, Enter: 13, Tab: 9 }[k] ?? (k.length === 1 ? k.toUpperCase().charCodeAt(0) : 0);
      // Tanpa nativeVirtualKeyCode: di macOS kode 27 dibaca sebagai pintasan Chrome dan membuka tab chrome://settings/help, yang
      // merebut tab depan sehingga halaman uji berstatus "hidden" dan peristiwa `close` pada <dialog> tidak pernah dikirim.
      const base = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, windowsVirtualKeyCode: vk };
      await cdp.send('Input.dispatchKeyEvent', { type: k.length === 1 ? 'keyDown' : 'rawKeyDown', ...base, text: k.length === 1 ? k : undefined });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
      await sleep(120);
    };
    // Nilai kosong yang bocor ke layar (misalnya null yang ditulis sebagai teks) dicatat di setiap tangkapan layar dan langkah dialog.
    const strayCheck = async (where) => {
      const hit = await evalJs(`(document.body.innerText.match(/\\b(null|undefined|NaN)\\b|\\[object Object\\]/g) || []).join(',')`);
      if (hit) problems.strayText.push(`${where}: ${hit}`);
    };
    const shot = async (name) => {
      await strayCheck(name);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      await writeFile(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
    };
    const viewport = (width, height) => cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
    const game = (expr) => evalJs(`(() => { const g = window.__k307.game; return ${expr}; })()`);
    const room = () => evalJs(`document.querySelector('.stage-title')?.textContent`);
    const hotspot = (id) => click(`[data-id="${id}"].hotspot`);

    // Simpanan lama (test/fixtures) tetap termuat setelah kartu nama diisi: nama punya kunci sendiri dan simpanannya tidak disentuh.
    const cekSimpananLama = async (raw, label) => {
      const r = await evalJs(`(() => {
        const sekarang = localStorage.getItem('k307:save');
        const lama = ${JSON.stringify(raw)};
        const nama = JSON.parse(localStorage.getItem('k307:nickname') || 'null');
        return { persis: sekarang === lama, kunci: JSON.stringify(Object.keys(JSON.parse(sekarang))) === JSON.stringify(Object.keys(JSON.parse(lama))), nama: nama && nama.name };
      })()`);
      check(r.kunci && r.nama === NAMA_UJI, `${label}: nama panggilan tersimpan di kunci sendiri dan simpanan lama tetap berbentuk sama`, r);
    };
    // ---------- Standar rilis Ciptasa: nama panggilan wajib ----------
    // Kartu nama muncul sekali sebelum Mulai atau Lanjutkan bila perangkat belum punya nama. Tombol judul ditekan lewat sini
    // supaya semua jalur (baru dan --dari) mengisinya. Bila nama sudah ada, kartu tidak boleh muncul.
    const NAMA_UJI = 'Penguji Uji';
    const kartuNamaTerbuka = () => evalJs(`Boolean(document.querySelector('#nick-input')?.closest('dialog')?.open)`);
    const ketik = (teks) => cdp.send('Input.insertText', { text: teks });
    const kosongkanNama = () => evalJs(`(() => { const i = document.querySelector('#nick-input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); })()`);
    async function isiKartuNama(nama) {
      await kosongkanNama();
      await ketik(nama);
      await click('dialog[open] .nick-save');
      await waitFor(`!document.querySelector('#nick-input').closest('dialog').open`, 'kartu nama tertutup');
    }
    async function tekanJudul(sel, text) {
      const adaNama = await evalJs(`localStorage.getItem('k307:nickname') !== null`);
      await click(sel, text);
      if (!adaNama) {
        await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama wajib sebelum main', 4000);
        await isiKartuNama(NAMA_UJI);
      } else {
        await sleep(100);
        if (await kartuNamaTerbuka()) throw new Error('Kartu nama muncul lagi padahal nama sudah ada');
      }
    }

    async function playDialogue(picks) {
      for (let i = 0; i < 200; i++) {
        const open = await evalJs(`!document.querySelector('.dialogue').hidden`);
        if (!open) return;
        await strayCheck('dialog');
        const opts = await evalJs(`[...document.querySelectorAll('.dialogue .btn-option')].map((b) => b.textContent)`);
        if (opts.length) {
          const pick = picks.shift();
          const idx = opts.findIndex((t) => t.includes(pick));
          if (idx < 0) throw new Error(`Opsi "${pick}" tidak ada: ${opts.join(' | ')}`);
          if (idx === 0 && i % 2 === 0) await key(String(idx + 1));
          else await click('.dialogue .btn-option', pick);
        } else await click('.dialogue .btn-primary');
      }
      throw new Error('Dialog tidak selesai');
    }

    // Klik tombol di dalam peristiwa linimasa yang labelnya memuat `part` (aksi: tambah, naik, turun, lepas).
    const tlButton = (act, part) =>
      `(() => { const li = [...document.querySelectorAll('.tl-item')].find((i) => i.querySelector('.tl-label').textContent.includes(${JSON.stringify(part)})); return li ? li.querySelector('[data-act="${act}"]') : null; })()`;
    const clickTl = async (act, part) => {
      const r = await evalJs(`(() => { const e = ${tlButton(act, part)}; if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, disabled: e.disabled }; })()`);
      if (!r) throw new Error(`Tombol linimasa tidak ada: ${act} ${part}`);
      await mouse('mouseMoved', r.x, r.y);
      await mouse('mousePressed', r.x, r.y);
      await mouse('mouseReleased', r.x, r.y);
      await sleep(100);
    };
    // Bandingkan dua bukti di panel Bukti (yang sedang terbuka) lewat klik, lalu tunggu hasil bertipe `type`.
    const compareUi = async (a, b, type) => {
      // Lepas pilihan yang masih tersisa dari perbandingan sebelumnya (memilih bukti yang sama lagi akan melepasnya).
      while (await evalJs(`Boolean(document.querySelector('dialog[open] .ev-item.picked'))`)) await click('dialog[open] .ev-item.picked');
      await click('.ev-item', a);
      await click('.ev-item', b);
      await click('[data-role="compare"]');
      await waitFor(`document.querySelector('.compare-result.type-${type}')`, `${a} dan ${b}: ${type}`);
    };
    // Tekan Enter pada elemen yang sedang fokus (tombol asli menjalankan klik).
    const enter = async () => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
      await sleep(150);
    };
    const installEvents = () =>
      evalJs(`window.__events = []; window.__k307.bus.onAny((t, p) => { if (['audio:played','audio:caption','audio:silence','toast','chapter:complete','evidence:status'].includes(t)) window.__events.push({ t, p }); })`);

    // ===== Bab 6 Tahap B: keputusan akhir di lobi dan empat ending =====
    const PILIHAN_AKHIR = {
      selamatkan_bima: 'Saya tidak menghapus apa pun',
      sebar_bukti: 'Rekaman ini keluar dari hotel',
      hapus_rekaman: 'Hapus semuanya',
      ungkap_masa_lalu: 'Saya yang membuka pintu itu',
    };
    // Chrome headless memproses penutupan dialog pada bingkai gambar berikutnya: dipancing dengan tangkapan layar kecil.
    const LABEL_ENDING = { kebenaran_terbuka: 'Kebenaran Terbuka', keadilan_pahit: 'Keadilan Pahit', hotel_menang: 'Hotel Menang', rahasia: 'Ending Rahasia' };
    const tutupPanel = async () => {
      await key('Escape');
      await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 10 });
      await sleep(150);
      // Escape kadang tidak diproses (Chrome membatasi permintaan tutup berturut-turut tanpa interaksi): tombol Tutup sebagai cadangan.
      if (await evalJs(`Boolean(document.querySelector('dialog[open]'))`)) {
        await click('dialog[open] .panel-head .btn', 'Tutup').catch(() => {});
        await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 10 });
        await sleep(150);
      }
    };
    // Peristiwa bertanda waktu untuk memeriksa urutan hening total, suara Maya, dan layar ending. Dipasang sekali per bus.
    const pasangEv2 = () =>
      evalJs(`(() => {
        const bus = window.__k307.bus;
        if (window.__ev2Bus === bus) { window.__ev2.length = 0; return; }
        window.__ev2Bus = bus;
        window.__ev2 = [];
        bus.onAny((t, p) => {
          const at = Math.round(performance.now());
          if (t === 'audio:played') window.__ev2.push({ t, cue: p.cue, played: p.played, at });
          else if (t === 'audio:caption') window.__ev2.push({ t, text: p.text, at });
          else if (t === 'audio:silence') window.__ev2.push({ t, phase: p.phase, total: p.total, ms: p.ms, at });
          else if (t === 'ending:reached') window.__ev2.push({ t, id: p.id, restored: p.restored, at });
        });
      })()`);

    // Tombol HUD menuntun ke Bu Ratna. Sesudah pembuka, dialog tawaran terbuka. Lihat dulu Dimas dan catatan, lalu kembali.
    async function mulaiFinale(tag) {
      check(await game(`g.flag('tuntas_bab6') === true && g.flag('akhir_dimulai') !== true && g.flag('keputusan_akhir') === undefined`), 'Sebelum keputusan akhir: Tahap A tuntas, belum ada keputusan atau ending');
      check(await game(`g.pendingFinale()?.started === false && g.objective()?.id === 'o_temui_ratna'`), 'Tujuan HUD menunjuk Bu Ratna di lobi (o_temui_ratna)', await game(`[g.pendingFinale(), g.objective()?.id]`));
      check(await evalJs(`Boolean(${el('.hud-actions .hud-btn', 'Temui Bu Ratna di lobi')})`), 'HUD memuat tombol "Temui Bu Ratna di lobi"');
      await pasangEv2();
      await click('.hud-actions .hud-btn', 'Temui Bu Ratna di lobi');
      await waitFor(`window.__k307.game.busy === true || window.__k307.game.dialogue !== null`, 'pembuka keputusan akhir mulai', 5000);
      await shot(`120-finale-pembuka-${tag}`);
      await waitFor(`window.__k307.game.dialogue !== null`, 'dialog Bu Ratna terbuka', 30000);
      check(await game(`g.flag('akhir_dimulai') === true && g.state.time === '07.52' && g.state.roomId === 'lobi' && g.dialogueView()?.id === 'ratna_keputusan'`), 'Pukul 07.52 di lobi: dialog "ratna_keputusan" terbuka', await game(`[g.state.time, g.state.roomId, g.dialogueView()?.id]`));
      check(await game(`g.roomView().artState.finale === true`), 'Gambar lobi: Bu Ratna berdiri di depan meja resepsionis dengan kunci induk');
      // Lanjutkan sampai pilihan muncul (baris Bu Ratna dibaca satu per satu).
      for (let i = 0; i < 20 && !(await evalJs(`document.querySelectorAll('.dialogue .btn-option').length > 0`)); i++) await click('.dialogue .btn-primary');
      const pilihan = await evalJs(`[...document.querySelectorAll('.dialogue .btn-option')].map((b) => b.textContent)`);
      check(pilihan.length >= 7 && Object.values(PILIHAN_AKHIR).every((p) => pilihan.some((t) => t.includes(p))), 'Dialog menawarkan empat keputusan akhir dan tiga pilihan tanya atau tunda', pilihan);
      await shot(`121-ratna-menunggu-${tag}`);
      // Tanya soal Dimas, lalu minta waktu: dialog selesai dan Bu Ratna menunggu.
      await playDialogue(['Ke mana Dimas pergi?', 'Beri saya waktu']);
      check(await game(`g.state.casebook.entries.some((e) => e.id === 'note:note_tangga_darurat') && g.state.casebook.entries.some((e) => e.id === 'note:note_ratna_menunggu') && g.flag('akhir_tawaran') === true`), 'Catatan "Bu Ratna menunggu" dan "Tangga darurat" tercatat, tawaran sudah didengar');
      check(await evalJs(`Boolean(${el('.hud-actions .hud-btn', 'Kembali ke Bu Ratna')})`), 'HUD berganti menjadi "Kembali ke Bu Ratna"');
      // Tuduhan masih bisa diubah sebelum menjawab.
      await key('c');
      await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus sebelum keputusan akhir');
      await click('.tab', 'Pembunuh Maya');
      await waitFor(`document.querySelector('.accusation-form') || document.querySelector('.accusation-locked')`, 'tab tuduhan');
      check(await evalJs(`Boolean(document.querySelector('.accusation-form')) && !document.querySelector('.accusation-locked') && document.querySelector('.accusation').textContent.includes('sampai kamu mengambil keputusan terakhir di lobi')`), 'Sebelum menjawab Bu Ratna, form tuduhan masih bisa dipakai (belum terkunci)');
      await tutupPanel();
      check(!(await evalJs(`document.querySelector('dialog[open]')`)), 'Catatan Kasus ditutup');
    }

    // Cek tata letak layar ending pada satu lebar: tanpa gulir samping, dialog dan tombol di dalam layar, tombol minimal 44 piksel.
    async function cekLayoutEnding(lebar, tag) {
      await viewport(lebar, lebar < 500 ? 740 : 800);
      // Animasi masuk (1,4 detik) dimulai lagi bila Gerak dikurangi baru dimatikan: tunggu selesai supaya tangkapan layar utuh.
      await sleep(1800);
      const r = await evalJs(`(() => {
        const dlg = document.querySelector('dialog.panel-ending');
        const b = dlg.getBoundingClientRect();
        const btns = [...dlg.querySelectorAll('.ending-actions .btn')];
        const last = btns[btns.length - 1];
        last.scrollIntoView({ block: 'center' });
        const lr = last.getBoundingClientRect();
        return {
          open: dlg.open,
          vw: window.innerWidth,
          overflowPage: document.documentElement.scrollWidth > window.innerWidth,
          overflowDlg: dlg.scrollWidth > dlg.clientWidth + 1,
          dlgInside: b.left >= -0.5 && b.right <= window.innerWidth + 0.5,
          small: btns.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.textContent),
          clipped: btns.filter((x) => { const q = x.getBoundingClientRect(); return q.left < -0.5 || q.right > window.innerWidth + 0.5; }).map((x) => x.textContent),
          lastReachable: lr.top >= 0 && lr.bottom <= window.innerHeight,
          art: Boolean(dlg.querySelector('.ending-art svg')),
          artWidth: Math.round(dlg.querySelector('.ending-art').getBoundingClientRect().width),
          dlgWidth: Math.round(b.width),
          n: btns.length,
        };
      })()`);
      check(r.open && !r.overflowPage && !r.overflowDlg && r.dlgInside, `Layar ending ${lebar} piksel: tanpa gulir samping, dialog di dalam layar`, r);
      check(r.small.length === 0 && r.clipped.length === 0 && r.n >= 1, `Layar ending ${lebar} piksel: tiap tombol minimal 44 piksel tinggi dan tidak terpotong`, r);
      check(r.lastReachable && r.art && r.artWidth <= r.dlgWidth, `Layar ending ${lebar} piksel: tombol terakhir terjangkau sesudah menggulir, gambar muat`, r);
      await shot(`132-ending-${tag}-${lebar}-bawah`);
      await evalJs(`document.querySelector('dialog.panel-ending').scrollTop = 0`);
      await sleep(100);
      await shot(`131-ending-${tag}-${lebar}`);
    }

    async function cekLayarEnding(harap, tag, { penuh }) {
      const label = LABEL_ENDING[harap];
      const no = { kebenaran_terbuka: 1, keadilan_pahit: 2, hotel_menang: 3, rahasia: 4 }[harap];
      const p = await evalJs(`(() => {
        const dlg = document.querySelector('dialog.panel-ending');
        const t = (s) => dlg.querySelector(s)?.textContent;
        return { open: dlg.open, modal: dlg.matches(':modal'), title: t('#ending-title'), kicker: t('.ending-kicker'), focus: document.activeElement?.id,
          paras: dlg.querySelectorAll('.ending-epilog p').length, summary: dlg.querySelectorAll('.ending-summary dt').length,
          items: [...dlg.querySelectorAll('.ending-item')].map((e) => e.textContent), now: dlg.querySelectorAll('.ending-now').length,
          buttons: [...dlg.querySelectorAll('.ending-actions .btn')].map((b) => b.textContent), labelled: dlg.getAttribute('aria-labelledby'),
          described: dlg.getAttribute('aria-describedby'), artHidden: dlg.querySelector('.ending-art')?.getAttribute('aria-hidden'),
          storyOpen: Boolean(document.querySelector('.dialogue') && !document.querySelector('.dialogue').hidden) };
      })()`);
      check(p.open && p.modal && p.title === label && p.kicker === `Ending ${no} dari 4`, `Layar ending terbuka: "${label}", "Ending ${no} dari 4", dialog modal`, p);
      check(p.focus === 'ending-title' && p.labelled === 'ending-title' && p.described === 'ending-epilog' && p.artHidden === 'true', 'Fokus pindah ke judul ending, dialog berlabel, gambar disembunyikan dari pembaca layar', p);
      check(p.paras >= 3 && p.summary >= 3 && p.items.length === 4 && p.now === 1, 'Epilog (tiga paragraf atau lebih), ringkasan, empat baris daftar ending dengan satu "ending ini"', p);
      check(p.items.filter((x) => !x.includes('Belum ditemukan')).length >= 1 && p.items.some((x) => x.includes(label) && x.includes('ending ini')), 'Daftar ending menandai ending yang baru dicapai', p.items);
      check(p.buttons.includes('Kembali ke judul') && p.buttons.includes('Coba keputusan lain'), 'Dua tombol: "Coba keputusan lain" dan "Kembali ke judul"', p.buttons);
      check(!p.storyOpen, 'Dialog cerita sudah tertutup di belakang layar ending');
      await shot(`130-ending-${tag}-awal`);
      if (penuh) {
        // Keyboard: Tab mendarat di tombol di dalam layar ending, Escape tidak menutupnya.
        await key('Tab');
        check(await evalJs(`Boolean(document.activeElement?.closest('dialog.panel-ending')) && document.activeElement.tagName === 'BUTTON'`), 'Tab memindahkan fokus ke tombol di dalam layar ending');
        await key('Escape');
        await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 10 });
        await sleep(150);
        check(await evalJs(`document.querySelector('dialog.panel-ending').open`), 'Escape tidak menutup layar ending');
        // Gerak dikurangi: animasi masuk ditiadakan. Pada putaran penuh pengaturan ini sudah dinyalakan sejak uji pengaturan
        // Bab 1, jadi nilai awalnya dicatat, gerak dimatikan dulu untuk pembanding, lalu nilai awal dipulihkan.
        const gerakAwal = await evalJs(`window.__k307.settings.get().reduceMotion`);
        await evalJs(`window.__k307.settings.update({ reduceMotion: 'tidak' })`);
        await sleep(200);
        const anim1 = await evalJs(`getComputedStyle(document.querySelector('dialog.panel-ending')).animationName`);
        await evalJs(`window.__k307.settings.update({ reduceMotion: 'ya' })`);
        await sleep(200);
        const anim2 = await evalJs(`getComputedStyle(document.querySelector('dialog.panel-ending')).animationName`);
        await evalJs(`window.__k307.settings.update({ reduceMotion: ${JSON.stringify(gerakAwal)} })`);
        check(anim1 === 'ending-in' && anim2 === 'none', 'Gerak dikurangi meniadakan animasi masuk layar ending', [anim1, anim2]);
      }
    }

    // Ambil satu keputusan akhir dari dialog Bu Ratna, tunggu adegannya, lalu periksa hening total, suara Maya, dan layar ending.
    async function ambilKeputusan(pilih, { lewati, tag, penuh }) {
      const pra = await evalJs(`(() => { const g = window.__k307.game; return { bima: g.flag('keputusan_bima'), status: g.state.evidence.status }; })()`);
      const harap = endingFor({ keputusan_akhir: pilih, keputusan_bima: pra.bima, status: pra.status });
      console.log(`Keputusan akhir: ${pilih}; Bima ${pra.bima === 'bawa_naik' ? 'dibawa naik' : 'di balik palka'}; bukti inti Terverifikasi ${hitungBuktiInti(pra.status)} dari ${BUKTI_INTI.length}; lima bukti Ratna-Maya ${kelimaBuktiTerverifikasi(pra.status) ? 'lengkap' : 'belum lengkap'}; ending yang diharapkan: ${harap}`);
      await pasangEv2();
      await hotspot('h_ratna_lobi');
      await waitFor(`window.__k307.game.dialogue !== null`, 'dialog keputusan akhir', 8000);
      check(await evalJs(`document.querySelector('.dialogue').textContent.includes('Saya masih di sini, Bu. Pintunya juga.')`), 'Bicara lagi dengan Bu Ratna: ia menunggu ("Saya masih di sini")');
      await playDialogue([PILIHAN_AKHIR[pilih]]);
      check(await game(`g.flag('keputusan_akhir') === '${pilih}' && g.flag('ending') === '${harap}' && g.flag('ending_tercapai') !== true`), `Keputusan "${pilih}" tercatat dan ending ditentukan: ${harap}`, await game(`[g.flag('keputusan_akhir'), g.flag('ending')]`));
      check(await game(`g.busy === true && g.sequence?.id.startsWith('akhir_')`), 'Adegan ending berjalan', await game(`g.sequence?.id`));
      await key('c');
      await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus sesudah keputusan');
      await click('.tab', 'Pembunuh Maya');
      await waitFor(`document.querySelector('.accusation-form') || document.querySelector('.accusation-locked')`, 'tab tuduhan terkunci');
      check(await evalJs(`!document.querySelector('.accusation-form') && document.querySelector('.accusation-locked')?.textContent.includes('terkunci')`), 'Sesudah keputusan: tuduhan terkunci, formnya hilang dan diganti penjelasan');
      await tutupPanel();
      check(!(await evalJs(`Boolean(document.querySelector('dialog[open]'))`)), 'Catatan Kasus ditutup lagi sebelum adegan berlanjut');
      if (lewati) {
        await waitFor(`document.querySelector('.busy-bar') && !document.querySelector('.busy-bar').hidden && !document.querySelector('.busy-bar button').hidden`, 'tombol lewati', 5000);
        await sleep(2000);
        // Tombol bisa bergeser sesaat bila deskripsi ruangan berganti (urutan pindah ruangan), jadi klik diulang sampai kena.
        for (let i = 0; i < 5 && (await game(`g.sequence?.skippable === true`)); i++) {
          await click('.busy-bar .btn', 'Lewati').catch(() => {});
          await sleep(600);
        }
        const sesudahLewati = await evalJs(`(() => { const g = window.__k307.game; return { busy: g.busy, id: g.sequence?.id, skippable: g.sequence?.skippable, next: g.sequence?.next, total: g.sequence?.steps.length, tombolHilang: document.querySelector('.busy-bar button').hidden, barHilang: document.querySelector('.busy-bar').hidden }; })()`);
        check(sesudahLewati.busy === true && sesudahLewati.skippable === false && sesudahLewati.tombolHilang === true, 'Sesudah "Lewati adegan": adegan pintu depan tetap berjalan utuh dan tombol lewati hilang', sesudahLewati);
      }
      await waitFor(`window.__ev2.some((e) => e.t === 'audio:silence' && e.phase === 'start' && e.total)`, 'hening total saat Nara hampir keluar', 160000);
      check(await evalJs(`window.__k307.engine.isSilent() === true && Boolean(document.querySelector('.stage.hening'))`), 'Hening total: mesin audio hening (ambience dan bunyi lain) dan panggung meredup');
      await shot(`125-hening-${tag}`);
      await waitFor(`document.querySelector('dialog.panel-ending[open]')`, 'layar ending', 160000);
      const ev = await evalJs(`window.__ev2`);
      const sil = ev.find((e) => e.t === 'audio:silence' && e.phase === 'start' && e.total);
      const silEnd = ev.find((e) => e.t === 'audio:silence' && e.phase === 'end' && e.at >= sil.at);
      const voiceCap = ev.filter((e) => e.t === 'audio:caption' && e.text === 'Sekarang kamu tahu.');
      const cueSuara = harap === 'rahasia' ? 'suara_maya_hidup' : 'suara_maya';
      const voicePlayed = ev.find((e) => e.t === 'audio:played' && e.cue === cueSuara);
      const reached = ev.filter((e) => e.t === 'ending:reached');
      check(sil.ms >= 6500 && silEnd && silEnd.at - sil.at >= 6000, 'Hening total berlangsung sedikitnya 6,5 detik lalu berakhir', [sil, silEnd]);
      check(voiceCap.length === 1 && voicePlayed && voicePlayed.played === true && voiceCap[0].at >= silEnd.at - 200, `"Sekarang kamu tahu." muncul tepat sekali sebagai teks suara, dengan suara ${cueSuara}, sesudah hening berakhir`, { voiceCap, voicePlayed, silEnd });
      check(reached.length === 1 && reached[0].id === harap && reached[0].restored === false && reached[0].at > voiceCap[0].at, `Layar ending "${harap}" muncul sesudah suara Maya`, reached);
      check(await game(`g.flag('ending_tercapai') === true && g.busy === false && g.state.time >= '08.00'`), 'Ending tercapai, adegan selesai, jam cerita sesudah 08.00', await game(`[g.state.time, g.busy]`));
      await cekLayarEnding(harap, tag, { penuh });
      return harap;
    }

    async function tahapB({ pilih, lewati, ulang, lebar }) {
      const tag = `${pilih}-${(await game(`g.flag('keputusan_bima')`)) === 'bawa_naik' ? 'naik' : 'rekaman'}`;
      await mulaiFinale(tag);
      const harap = await ambilKeputusan(pilih, { lewati, tag, penuh: true });
      // Layar ending di dua lebar: 360 piksel (HP) dan 1100 piksel (desktop).
      await cekLayoutEnding(360, tag);
      await cekLayoutEnding(1100, tag);
      if (lebar !== 1100) await viewport(lebar, 740);
      // Penyimpanan: ending tercatat di daftar sendiri dan salinan "sebelum keputusan" tersimpan.
      check(await evalJs(`(localStorage.getItem('k307:endings') || '').includes('${harap}') && localStorage.getItem('k307:rewind') !== null && JSON.parse(localStorage.getItem('k307:save')).v === 1`), 'Daftar ending, salinan sebelum keputusan, dan simpanan v1 tersimpan');
      if (ulang) {
        // Muat ulang: layar ending terbuka lagi dari simpanan. Lalu "Coba keputusan lain" membawa kembali ke lobi sebelum keputusan.
        await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
        await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul sesudah ending');
        await tekanJudul('.title-menu .btn', 'Lanjutkan');
        await waitFor(`document.querySelector('dialog.panel-ending[open]')`, 'layar ending dari simpanan', 8000);
        check(await evalJs(`document.querySelector('#ending-title').textContent === ${JSON.stringify(LABEL_ENDING[harap])} && !document.querySelector('#screen-play').hidden`), 'Lanjutkan dari simpanan ending membuka layar ending yang sama');
        await click('dialog.panel-ending .btn', 'Coba keputusan lain');
        await sleep(300);
        check(await evalJs(`!document.querySelector('dialog.panel-ending')?.open`), 'Coba keputusan lain menutup layar ending');
        check(await game(`g.flag('keputusan_akhir') === undefined && g.flag('ending') === undefined && g.flag('ending_tercapai') === undefined && g.flag('akhir_dimulai') === true && g.state.roomId === 'lobi' && g.state.time === '07.52'`), 'Kembali ke lobi pukul 07.52 sebelum keputusan: tanpa keputusan, tanpa ending', await game(`[g.flag('keputusan_akhir'), g.flag('ending'), g.state.roomId, g.state.time]`));
        check(await evalJs(`(localStorage.getItem('k307:endings') || '').includes('${harap}')`), 'Ending yang sudah ditemukan tetap tercatat setelah mencoba keputusan lain');
        await key('c');
        await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus sesudah mundur');
        await click('.tab', 'Pembunuh Maya');
        await waitFor(`document.querySelector('.accusation-form')`, 'form tuduhan terbuka lagi');
        check(true, 'Tuduhan bisa diubah lagi sesudah mundur ke sebelum keputusan');
        await tutupPanel();
        const harap2 = await ambilKeputusan(ulang, { lewati: true, tag: `${ulang}-kedua`, penuh: false });
        const dihitung = harap === harap2 ? 1 : 2;
        check(await evalJs(`document.querySelectorAll('dialog.panel-ending .ending-item.found').length === ${dihitung} && document.querySelector('dialog.panel-ending').textContent.includes('(${dihitung} dari 4)')`), `Daftar ending menyebut ${dihitung} dari 4 ditemukan`, await evalJs(`document.querySelector('dialog.panel-ending').textContent.slice(-400)`));
      }
      await click('dialog.panel-ending .btn', 'Kembali ke judul');
      await sleep(300);
      check(await evalJs(`!document.querySelector('#screen-title').hidden && !document.querySelector('dialog.panel-ending')?.open && Boolean(${el('.title-menu .btn', 'Lanjutkan')})`), 'Kembali ke judul menutup layar ending dan menampilkan Lanjutkan');
    }


    // ===== 0. Standar rilis Ciptasa: nama wajib, isi Pengaturan, review, kartu lokasi =====
    // Dijalankan di awal tiap mode pada profil bersih; penyimpanan dikosongkan sesudahnya supaya mode utama mulai dari nol.
    // Bagian A tanpa ?debug di 127.0.0.1 (bukan situs live): tidak ada yang boleh keluar. Bagian B dengan ?debug&rilis: kartu lokasi dipaksa
    // tampil untuk diuji, tetapi tetap tidak ada yang dikirim.
    async function ujiRilis() {
      const jaringanAwal = problems.network.length;
      const tapLatar = async () => {
        await mouse('mouseMoved', 4, 4);
        await mouse('mousePressed', 4, 4);
        await mouse('mouseReleased', 4, 4);
        await sleep(200);
      };
      const slotInfo = () =>
        evalJs(`(() => {
          const s = document.querySelector('.release-slot');
          const a = s ? [...s.querySelectorAll('.support-links a')] : [];
          return {
            tampil: Boolean(s && !s.hidden && s.getClientRects().length),
            nama: s?.querySelector('.nick-current')?.textContent ?? null,
            tombolNama: s?.querySelector('.nick-open')?.textContent ?? null,
            teks: s?.textContent || '',
            review: s?.querySelector('.review-open')?.textContent ?? null,
            tautan: a.map((x) => ({ t: x.textContent, href: x.getAttribute('href'), target: x.target, rel: x.rel })),
          };
        })()`);
      const bukaPengaturan = async (dariJudul) => {
        await click(dariJudul ? '.title-menu .btn' : '.hud-actions .hud-btn', 'Pengaturan');
        await waitFor(`document.querySelector('dialog[open] #st-title')`, 'Pengaturan');
      };

      // --- A. Tanpa ?debug di 127.0.0.1 ---
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden`, 'judul tanpa ?debug');
      check(await evalJs(`window.__k307 === undefined`), 'Tanpa ?debug tidak ada jembatan uji (window.__k307)');
      await bukaPengaturan(true);
      const baru = await slotInfo();
      check(baru.tampil && baru.nama === 'Belum diisi' && baru.tombolNama === 'Isi', 'Pengaturan dari judul (belum punya nama): slot rilis terisi, nama "Belum diisi" dengan tombol Isi', baru);
      check(baru.teks.includes('Setiap kunjungan dihitung untuk statistik kami') && baru.teks.includes('Alamat IP tidak disimpan'), 'Kalimat pencatatan kunjungan ada di Pengaturan');
      check(
        baru.tautan.length === 2 &&
          baru.tautan[0].t === 'Trakteer' &&
          baru.tautan[0].href === 'https://trakteer.id/fikarsuwardi/tip' &&
          baru.tautan[1].t === 'Ko-fi' &&
          baru.tautan[1].href === 'https://ko-fi.com/freebenchtools/tip/' &&
          baru.tautan.every((l) => l.target === '_blank' && l.rel === 'noopener noreferrer'),
        'Trakteer dan Ko-fi tampil berdua sebagai tautan biasa (target _blank, rel noopener noreferrer) dengan alamat yang benar',
        baru.tautan,
      );
      check(baru.review === null, 'Review belum tampil sebelum pemain pernah main (belum ada simpanan atau progres)');
      await shot('R0-pengaturan-judul');
      await key('Escape');
      await sleep(150);
      check(await evalJs(`[...document.querySelectorAll('a[href*="trakteer"], a[href*="ko-fi"]')].filter((a) => a.getClientRects().length).length === 0`), 'Di luar Pengaturan tidak ada tautan donasi di layar (tanpa pop-up)');

      // Kartu nama wajib sebelum Mulai
      await click('.title-menu .btn-primary');
      await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama wajib');
      check(
        await evalJs(`(() => { const d = document.querySelector('#nick-input').closest('dialog'); const b = d.querySelector('.nick-cancel'); return d.open && b.hidden && b.getClientRects().length === 0 && document.activeElement === document.querySelector('#nick-input'); })()`),
        'Mulai tanpa nama: kartu nama muncul tanpa tombol Batal dan fokus ada di isian',
      );
      check(await evalJs(`document.querySelector('#screen-play').hidden`), 'Permainan belum dimulai selama kartu nama terbuka');
      await key('Escape');
      await key('Escape');
      check(await kartuNamaTerbuka(), 'Esc (dua kali) tidak menutup kartu nama wajib');
      await tapLatar();
      check(await kartuNamaTerbuka(), 'Klik di latar tidak menutup kartu nama wajib');
      await shot('R1-kartu-nama');
      for (const pendek of ['a', '😀']) {
        await kosongkanNama();
        await ketik(pendek);
        await click('dialog[open] .nick-save');
        check(
          (await kartuNamaTerbuka()) && (await evalJs(`document.querySelector('#nick-msg').textContent.includes('2 sampai 20') && localStorage.getItem('k307:nickname') === null`)),
          `Nama satu karakter ("${pendek}") ditolak: pesan tampil, kartu tetap terbuka, tidak ada yang tersimpan`,
        );
      }
      await kosongkanNama();
      await ketik('x'.repeat(30));
      check(await evalJs(`document.querySelector('#nick-input').value.length === 20`), 'Isian nama dibatasi 20 karakter');
      await isiKartuNama('😀😀');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'permainan dimulai sesudah nama diisi');
      const tMulaiA = Date.now();
      check(await evalJs(`JSON.stringify(JSON.parse(localStorage.getItem('k307:nickname'))) === JSON.stringify({ v: 1, name: '😀😀', sent: false })`), 'Dua emoji dihitung dua karakter dan diterima; nama tersimpan di k307:nickname {v, name, sent} dan belum terkirim (bukan situs live)');
      check((await room()) === 'Lobi Hotel Aruna', 'Sesudah kartu nama, permainan dimulai di lobi');

      // Pengaturan sesudah main: nama bisa diubah, review muncul
      await bukaPengaturan(false);
      const main = await slotInfo();
      check(main.nama === '😀😀' && main.tombolNama === 'Ubah' && main.review === 'Tulis review', 'Pengaturan sesudah main: nama tampil dengan tombol Ubah, baris Review muncul', main);
      await click('.nick-open');
      await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama dari Pengaturan');
      check(await evalJs(`(() => { const d = document.querySelector('#nick-input').closest('dialog'); const b = d.querySelector('.nick-cancel'); return !b.hidden && b.getClientRects().length > 0 && d.querySelector('.nick-save').textContent === 'Simpan'; })()`), 'Ubah nama dari Pengaturan: kartu bisa dibatalkan (ada Batal), tombol bertuliskan Simpan');
      await key('Escape');
      await sleep(200);
      check(!(await kartuNamaTerbuka()) && (await evalJs(`Boolean(document.querySelector('dialog[open] #st-title'))`)), 'Esc menutup kartu nama yang tidak wajib dan kembali ke Pengaturan');
      await click('.nick-open');
      await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama kedua');
      await isiKartuNama(NAMA_UJI);
      await sleep(150);
      check((await evalJs(`document.querySelector('.nick-current').textContent`)) === NAMA_UJI && (await evalJs(`JSON.parse(localStorage.getItem('k307:nickname')).name === ${JSON.stringify(NAMA_UJI)}`)), 'Nama panggilan bisa diganti di Pengaturan dan tersimpan');

      // Form review
      await click('.review-open');
      await waitFor(`document.querySelector('dialog[open] #rv-title')`, 'form review');
      const rv = await evalJs(`(() => {
        const trap = document.querySelector('.rv-trap input[name="website"]');
        const b = trap.getBoundingClientRect();
        return {
          skor: document.querySelectorAll('input[name="rv-score"]').length,
          teks: document.querySelector('#rv-text').maxLength,
          nama: document.querySelector('#rv-name').maxLength,
          trapSembunyi: b.right <= 0 || b.bottom <= 0 || b.left >= window.innerWidth || b.top >= window.innerHeight || b.width < 2,
          trapTab: trap.tabIndex,
        };
      })()`);
      check(rv.skor === 10 && rv.teks === 1000 && rv.nama === 30 && rv.trapSembunyi && rv.trapTab === -1, 'Form review: skor 1 sampai 10, teks maksimal 1000, nama maksimal 30, kolom jebakan tersembunyi dan tidak bisa difokus', rv);
      await shot('R2-form-review');
      await click('.rv-send');
      await sleep(150);
      check((await evalJs(`document.querySelector('.rv-message').textContent`)) === 'Pilih skor 1 sampai 10.', 'Review tanpa skor ditolak dengan pesan');
      await click('.rv-pick', '8');
      await click('#rv-text');
      await ketik('Uji');
      await click('.rv-send');
      await sleep(250);
      check((await evalJs(`document.querySelector('.rv-message').textContent`)) === 'Review hanya bisa dikirim dari situs resmi game ini.', 'Di luar situs resmi review tidak dikirim dan pemain diberi tahu');
      await key('Escape');
      await sleep(200);
      await click('.review-open');
      await waitFor(`document.querySelector('dialog[open] #rv-title')`, 'form review dibuka lagi');
      check(await evalJs(`document.querySelector('#rv-text').value === 'Uji' && document.querySelector('input[name="rv-score"]:checked')?.value === '8'`), 'Isi review yang belum terkirim tidak hilang saat form ditutup dan dibuka lagi');
      await key('Escape');
      await sleep(150);
      await key('Escape');
      await sleep(150);

      // Dua puluh detik pertama: kartu lokasi tidak muncul di luar situs live, dan tidak ada permintaan keluar
      await sleep(Math.max(0, 16500 - (Date.now() - tMulaiA)));
      check(await evalJs(`document.querySelector('.loc-card').hidden && localStorage.getItem('k307:location') === null`), 'Tanpa ?debug di 127.0.0.1: kartu lokasi tidak muncul sampai 16 detik setelah main');
      check(problems.network.length === jaringanAwal, 'Tanpa ?debug di 127.0.0.1: tidak ada kunjungan, nama, atau review yang dikirim keluar', problems.network.slice(jaringanAwal));
      await evalJs(`localStorage.clear()`);

      // --- B. ?debug&rilis: kartu lokasi dipaksa tampil untuk diuji ---
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug&rilis` });
      await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul ?debug&rilis');
      await evalJs(`window.__geoCalls = 0; const g = navigator.geolocation; const asli = g.getCurrentPosition.bind(g); g.getCurrentPosition = (...a) => { window.__geoCalls++; return asli(...a); }`);
      await tekanJudul('.title-menu .btn-primary');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'main untuk uji kartu lokasi');
      const tMulai = Date.now();
      await sleep(2000);
      check(await evalJs(`document.querySelector('.loc-card').hidden`), 'Kartu lokasi belum tampil 2 detik setelah main dimulai');
      const fokusAwal = await evalJs(`document.activeElement ? document.activeElement.tagName + '.' + document.activeElement.className : ''`);
      await waitFor(`!document.querySelector('.loc-card').hidden`, 'kartu lokasi', 20000);
      const lama = Date.now() - tMulai;
      check(lama >= 14500 && lama <= 19000, `Kartu lokasi tampil sekitar 15 detik setelah main dimulai (terukur ${(lama / 1000).toFixed(1)} detik)`, lama);
      const kartu = await evalJs(`(() => {
        const c = document.querySelector('.loc-card');
        return {
          teks: c.textContent,
          modal: Boolean(c.closest('dialog')) || Boolean(document.querySelector('dialog[open]')),
          fokusDiKartu: c.contains(document.activeElement),
          fokus: document.activeElement ? document.activeElement.tagName + '.' + document.activeElement.className : '',
          tombol: [...c.querySelectorAll('button')].map((b) => b.textContent),
        };
      })()`);
      check(kartu.teks.includes('Boleh tahu kira-kira lokasimu?') && kartu.tombol.join() === 'Tidak,Boleh', 'Kartu lokasi: satu kalimat penjelasan dengan tombol Tidak dan Boleh', kartu);
      check(!kartu.modal && !kartu.fokusDiKartu && kartu.fokus === fokusAwal, 'Kartu lokasi tidak modal dan tidak mengambil fokus', { kartu, fokusAwal });
      check((await evalJs(`window.__geoCalls`)) === 0, 'Izin lokasi browser belum diminta selama kartu hanya tampil');
      const tumpang = (lebar) =>
        evalJs(`(() => {
          const c = document.querySelector('.loc-card').getBoundingClientRect();
          const hit = [...document.querySelectorAll('.hotspot, .hud-btn, .hud-actions .btn, .dialogue .btn, .dialogue button')].filter((e) => e.getClientRects().length).filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top;
          }).map((e) => e.className + ':' + (e.dataset.id || e.textContent.slice(0, 12)));
          return { hit, kartu: { l: Math.round(c.left), r: Math.round(c.right), t: Math.round(c.top), b: Math.round(c.bottom) }, lebar: window.innerWidth };
        })()`);
      let t = await tumpang();
      check(t.hit.length === 0, 'Kartu lokasi 1100 piksel tidak menutupi hotspot atau tombol cerita', t);
      await shot('R3-kartu-lokasi-1100');
      await viewport(360, 740);
      await sleep(400);
      t = await tumpang();
      const k360 = await evalJs(`(() => {
        const c = document.querySelector('.loc-card');
        const r = c.getBoundingClientRect();
        const kecil = [...c.querySelectorAll('button')].filter((b) => { const x = b.getBoundingClientRect(); return x.height < 44 || x.width < 44; }).length;
        return { tampil: !c.hidden, dalam: r.left >= -0.5 && r.right <= window.innerWidth + 0.5, gulir: document.documentElement.scrollWidth > window.innerWidth, kecil };
      })()`);
      check(k360.tampil && k360.dalam && !k360.gulir && k360.kecil === 0, 'Kartu lokasi 360 piksel: muat, tanpa gulir samping, tombol minimal 44 piksel', k360);
      check(t.hit.length === 0, 'Kartu lokasi 360 piksel tidak menutupi hotspot atau tombol cerita', t);
      await shot('R4-kartu-lokasi-360');
      await viewport(1100, 800);
      await sleep(300);

      // Tersembunyi selama Pengaturan atau kartu nama terbuka, muncul lagi sesudahnya
      await bukaPengaturan(false);
      check(await evalJs(`document.querySelector('.loc-card').hidden`), 'Kartu lokasi tersembunyi selama Pengaturan terbuka');
      await click('.nick-open');
      await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama untuk uji kartu lokasi');
      check(await evalJs(`document.querySelector('.loc-card').hidden`), 'Kartu lokasi tersembunyi selama kartu nama terbuka');
      await key('Escape');
      await sleep(200);
      check(await evalJs(`document.querySelector('.loc-card').hidden`), 'Kartu lokasi tetap tersembunyi selama Pengaturan masih terbuka');
      await key('Escape');
      await waitFor(`!document.querySelector('.loc-card').hidden`, 'kartu lokasi muncul lagi sesudah dialog tertutup', 3000);
      check(true, 'Kartu lokasi muncul lagi begitu semua dialog tertutup');

      // Tersembunyi selama dialog cerita
      await hotspot('h_resepsionis');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Dimas untuk uji kartu lokasi');
      check(await evalJs(`document.querySelector('.loc-card').hidden`), 'Kartu lokasi tersembunyi selama dialog cerita berjalan, jadi tidak menutup tombol cerita');
      await playDialogue(['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
      await waitFor(`!document.querySelector('.loc-card').hidden`, 'kartu lokasi muncul lagi sesudah dialog cerita', 15000);
      check(true, 'Kartu lokasi muncul lagi sesudah dialog cerita selesai');

      // Ketukan yang jatuh tepat saat kartu muncul diabaikan 350 md (supaya tidak menjawab kartu yang dimaksudkan untuk tombol di baliknya).
      await click('.loc-card .btn', 'Tidak');
      await sleep(150);
      check(await evalJs(`!document.querySelector('.loc-card').hidden && localStorage.getItem('k307:location') === null`), 'Ketukan tepat saat kartu muncul diabaikan: kartu belum dijawab');
      await sleep(500);
      // Tidak: tersimpan, tidak ada permintaan izin
      await click('.loc-card .btn', 'Tidak');
      await sleep(200);
      check(await evalJs(`document.querySelector('.loc-card').hidden && localStorage.getItem('k307:location') === 'no' && window.__geoCalls === 0`), 'Tombol Tidak: kartu hilang, jawaban "no" tersimpan di k307:location, izin lokasi browser tidak pernah diminta');
      check(await evalJs(`getComputedStyle(document.documentElement).getPropertyValue('--lokasi-h').trim() === '0px'`), 'Ruang untuk kartu lokasi dilepas sesudah dijawab');
      check(problems.network.length === jaringanAwal, 'Uji kartu lokasi (?debug&rilis): tidak ada permintaan keluar', problems.network.slice(jaringanAwal));
      await evalJs(`localStorage.clear()`);

      // --- C. Layar 360 piksel: kartu nama, isi Pengaturan, dan form review ---
      await viewport(360, 740);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul 360 untuk uji rilis');
      const kecil = (sel) => evalJs(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map((e) => e.className || e.tagName)`);
      const meluap = () => evalJs(`document.documentElement.scrollWidth > window.innerWidth || [...document.querySelectorAll('dialog[open]')].some((d) => { const r = d.getBoundingClientRect(); return d.scrollWidth > d.clientWidth + 1 || r.left < -0.5 || r.right > window.innerWidth + 0.5; })`);
      await click('.title-menu .btn-primary');
      await waitFor(`document.querySelector('#nick-input')?.closest('dialog')?.open`, 'kartu nama 360');
      const kecilNama = await kecil('dialog[open] input, dialog[open] button');
      check(!(await meluap()) && kecilNama.length === 0, 'Kartu nama 360 piksel: muat tanpa gulir samping, isian dan tombol minimal 44 piksel', kecilNama);
      await shot('R5-kartu-nama-360');
      await isiKartuNama(NAMA_UJI);
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'main di 360 untuk uji rilis');
      await bukaPengaturan(false);
      await evalJs(`document.querySelector('.release-slot').scrollIntoView({ block: 'start' })`);
      const kecilSlot = await kecil('.release-slot .btn');
      check(!(await meluap()) && kecilSlot.length === 0, 'Isi Pengaturan 360 piksel: tanpa gulir samping, tombol nama, Trakteer, Ko-fi, dan review minimal 44 piksel', kecilSlot);
      await shot('R6-pengaturan-slot-360');
      await click('.review-open');
      await waitFor(`document.querySelector('dialog[open] #rv-title')`, 'form review 360');
      const kecilRv = await kecil('dialog[open] .rv-pick, dialog[open] .btn, dialog[open] .text-input, dialog[open] .rv-check');
      check(!(await meluap()) && kecilRv.length === 0, 'Form review 360 piksel: tanpa gulir samping, tiap skor, isian, dan tombol minimal 44 piksel', kecilRv);
      await shot('R7-form-review-360');
      await key('Escape');
      await sleep(150);
      await key('Escape');
      await sleep(150);
      check(problems.network.length === jaringanAwal, 'Uji rilis 360 piksel: tidak ada permintaan keluar', problems.network.slice(jaringanAwal));
      await evalJs(`localStorage.clear()`);
    }

    await ujiRilis();
    if (SOLO_RILIS) {
      check(problems.console.length === 0, 'Tidak ada galat atau peringatan konsol', problems.console);
      check(problems.exceptions.length === 0, 'Tidak ada pengecualian JavaScript', problems.exceptions);
      check(problems.network.length === 0, 'Tidak ada permintaan jaringan ke luar asal yang sama', problems.network);
      check(problems.failed.length === 0, 'Tidak ada permintaan yang gagal atau berstatus 4xx/5xx', problems.failed);
      throw SELESAI;
    }

    if (!DARI_BAB3 && !DARI_BAB4 && !DARI_BAB5 && !DARI_BAB6 && !DARI_BAB6B) {
      // ===== 1. Layar judul =====
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      check((await evalJs(`document.querySelector('h1').textContent`)) === 'Kamar 307', 'Layar judul menampilkan "Kamar 307"');
      check(await evalJs(`document.querySelector('.title-menu .btn-primary').textContent === 'Mulai' && ![...document.querySelectorAll('.title-menu .btn')].find((b) => b.textContent === 'Lanjutkan' && b.getClientRects().length)`), 'Tombol Mulai ada, Lanjutkan tersembunyi saat belum ada simpanan');
      check(await evalJs(`[...document.querySelectorAll('.title-menu .btn')].some((b) => b.textContent === 'Pengaturan')`), 'Pengaturan bisa dibuka dari layar judul');
      check((await evalJs(`window.__k307.engine.state`)) === 'belum_dibuat', 'AudioContext belum dibuat sebelum ada gestur pemain');
      await shot('01-judul');

      // ===== 2. Mulai dan lobi =====
      await tekanJudul('.title-menu .btn-primary');
      await waitFor(`document.querySelector('#screen-play') && !document.querySelector('#screen-play').hidden`, 'layar bermain');
      await evalJs(`window.__events = []; window.__k307.bus.onAny((t, p) => { if (['audio:played','audio:caption','audio:silence','toast','chapter:complete','evidence:status'].includes(t)) window.__events.push({ t, p }); })`);
      check((await room()) === 'Lobi Hotel Aruna', 'Mulai membuka lobi');
      check((await evalJs(`window.__k307.engine.state`)) === 'running', 'AudioContext berjalan setelah gestur pertama', await evalJs(`window.__k307.engine.state`));
      check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 6, 'Lobi punya 6 hotspot');
      check(await evalJs(`document.querySelector('.stage-art svg') !== null`), 'Gambar SVG lobi tampil');
      check(await evalJs(`document.documentElement.scrollHeight <= window.innerHeight + 1`), 'Desktop 1100x800: panggung dan narasi muat tanpa menggulir halaman', await evalJs(`[document.documentElement.scrollHeight, window.innerHeight]`));
      await shot('02-lobi');

      // ===== 3. Dialog Dimas =====
      await hotspot('h_resepsionis');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Dimas');
      await shot('03-dialog');
      await playDialogue(['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', ANCAM ? 'Tidak perlu' : 'Telepon dia']);
      check(await game(`g.flag('punya_kunci_307') === true && g.flag('izin_naik') === true`), 'Dialog Dimas memberi kunci dan izin naik');
      check((await evalJs(`document.activeElement?.dataset?.id`)) === 'h_resepsionis', 'Fokus kembali ke hotspot setelah dialog selesai');
      await hotspot('h_register');
      check(await game(`g.state.evidence.found.includes('ev_catatan_checkout')`), 'Buku register memberi bukti catatan check-out');

      // ===== 4. Lorong dan Kamar 307 =====
      await hotspot('h_tangga');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong');
      await shot('04-lorong');
      await hotspot('h_pintu_307');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Kamar 307'`, 'kamar 307');
      const played = await evalJs(`window.__events.filter((e) => e.t === 'audio:played').map((e) => e.p)`);
      check(played.some((p) => p.cue === 'kunci_berputar' && p.played === true), 'Masuk Kamar 307 benar-benar memainkan kunci berputar', played);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Kunci berputar'))`), 'Teks suara "Kunci berputar perlahan" muncul');
      check(await evalJs(`document.querySelector('.caption-bar') && !document.querySelector('.caption-bar').hidden`), 'Bar teks suara terlihat di panggung');
      await shot('05-kamar');
      await hotspot('h_kolong');
      check(await game(`g.state.evidence.found.includes('ev_jam_bima')`), 'Kolong ranjang memberi jam Bima');

      // ===== 5. Panel Bukti =====
      await key('b');
      await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti lewat tombol B');
      check((await evalJs(`document.querySelectorAll('.ev-item').length`)) === 3, 'Panel Bukti memuat 3 bukti');
      await click('.ev-item', 'Register: Check-out');
      await click('.ev-item', 'Jam Tangan Bima');
      await waitFor(`document.querySelector('[data-role="compare"]')`, 'tombol bandingkan');
      await shot('06-bukti');
      await click('[data-role="compare"]');
      await waitFor(`document.querySelector('.compare-result.type-contradicts')`, 'hasil bertentangan');
      check(await game(`g.state.evidence.status.ev_catatan_checkout === 'palsu'`), 'Perbandingan membongkar catatan check-out menjadi Palsu');
      await shot('07-bandingkan');
      await key('Escape');
      await sleep(150);
      check(!(await evalJs(`document.querySelector('dialog[open]')`)), 'Esc menutup panel');

      // ===== 6. Malam pertama (urutan berwaktu dengan keheningan) =====
      await hotspot('h_ranjang');
      await waitFor(`document.querySelector('.busy-bar') && !document.querySelector('.busy-bar').hidden`, 'tombol lewati tampil');
      check(await evalJs(`Boolean(${el('.busy-bar .btn', 'Lewati')})`), 'Tombol "Lewati adegan ini" tersedia saat urutan berjalan');
      await waitFor(`document.querySelector('.stage.hening')`, 'keheningan mendadak', 14000);
      await shot('08-hening');
      check(true, 'Keheningan mendadak terjadi (panggung meredup)');
      await waitFor(`window.__k307.game.busy === false`, 'urutan selesai', 45000);
      const ev1 = await evalJs(`window.__events.map((e) => e.t + ':' + (e.p.cue || e.p.phase || e.p.text || ''))`);
      check(ev1.some((e) => e === 'audio:silence:start') && ev1.some((e) => e === 'audio:silence:end'), 'Peristiwa hening dimulai dan berakhir');
      check(ev1.some((e) => e.startsWith('audio:played:ketukan_dinding')) && ev1.some((e) => e.startsWith('audio:played:suara_perempuan_membaca')), 'Ketukan dinding dan suara perempuan membaca dimainkan');
      check(ev1.some((e) => e.includes('Nara Prameswari.')), 'Teks suara menampilkan nama Nara di akhir daftar');
      check(await game(`g.flag('malam1_selesai') === true`), 'Malam pertama selesai');
      await shot('09-setelah-malam');

      // ===== 7. Celah, lobi, kunci, bab selesai =====
      await hotspot('h_celah');
      check(await game(`g.state.evidence.status.ev_daftar_tamu_lama === 'terkontaminasi'`), 'Daftar tamu lama Terkontaminasi sejak ditemukan');
      await hotspot('h_pintu_keluar');
      await hotspot('h_turun');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lobi Hotel Aruna'`, 'kembali ke lobi');
      await shot('10-lobi-sepi');
      await hotspot('h_papan_kunci');
      check(await game(`g.state.evidence.found.includes('ev_kunci_kembali')`), 'Papan kunci memberi bukti kunci kembali');
      await click('.hud-actions .hud-btn', 'Bukti');
      await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti lewat tombol HUD');
      await click('.ev-item', 'Berkas Kasus');
      await click('.ev-item', 'Jam Tangan');
      await click('[data-role="compare"]');
      await waitFor(`document.querySelector('.compare-result.type-supports')`, 'berkas dan jam saling mendukung');
      check(await game(`g.state.evidence.status.ev_berkas_polisi === 'tidak_stabil'`), 'Satu pendukung saja belum cukup: berkas masih Tidak stabil');
      await click('.ev-item', 'Kunci 307');
      await click('.ev-item', 'Berkas Kasus');
      await click('[data-role="compare"]');
      await waitFor(`document.querySelector('.compare-result.type-supports')`, 'berkas dan kunci saling mendukung');
      check(await game(`g.state.evidence.status.ev_berkas_polisi === 'terverifikasi'`), 'Berkas polisi menjadi Terverifikasi (dua sumber terpisah)');
      const statuses = await game(`[...new Set(Object.values(g.state.evidence.status))].sort()`);
      check(JSON.stringify(statuses) === JSON.stringify(['palsu', 'terkontaminasi', 'terverifikasi', 'tidak_stabil']), 'Keempat tingkat reliabilitas muncul bersamaan', statuses);
      await shot('11-terverifikasi');
      await key('Escape');
      await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir potongan', 6000);
      await shot('12-akhir');
      check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir potongan Bab 1'`), 'Kartu "Akhir potongan Bab 1" tampil setelah Bab 1 selesai');
      check(await evalJs(`Boolean(${el('dialog[open] .btn-primary', 'Lanjut ke Bab 2')})`), 'Kartu akhir Bab 1 menawarkan "Lanjut ke Bab 2" sebagai tombol utama');
      check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('namamu ada di dalamnya')`), 'Kartu akhir Bab 1 memuat kalimat penutup bab');
      await click('dialog[open] .btn', 'Terus menjelajah');

      // ===== 8. Catatan kasus =====
      await key('c');
      await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus lewat tombol C');
      await click('.tab', 'Nasib Bima');
      await click('.conclusion-form input[value="bersembunyi"]');
      await click('.conclusion-form input[value="ev_jam_bima"]');
      await click('.conclusion-form button[type="submit"]');
      await sleep(150);
      check(await game(`g.state.casebook.conclusions.bima?.hypothesis === 'bersembunyi' && g.state.casebook.conclusions.bima.evidence.includes('ev_jam_bima')`), 'Kesimpulan pemain tersimpan di Catatan Kasus');
      check(await evalJs(`document.querySelector('.save-msg').textContent.includes('disimpan')`), 'Pesan konfirmasi kesimpulan tampil');
      await shot('13-catatan');
      await key('Escape');

      // ===== 9. Pengaturan =====
      await click('.hud-actions .hud-btn', 'Pengaturan');
      await waitFor(`document.querySelector('dialog[open] #st-title')`, 'panel Pengaturan');
      await evalJs(`(() => { const s = document.querySelector('#vol-master'); s.value = '35'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
      await click('#st-reduce');
      await evalJs(`(() => { const s = document.querySelector('#st-reduce'); s.value = 'ya'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await click('.group .btn-quiet', 'Coba suara');
      await sleep(200);
      check((await game(`window.__k307.settings.get().volume.master`)) === 0.35, 'Slider volume mengubah pengaturan');
      check(await evalJs(`document.querySelector('#app').classList.contains('reduce-motion')`), 'Pilihan "Kurangi gerakan" menambah kelas reduce-motion');
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.source === 'uji' && e.p.played)`), 'Tombol "Coba suara" benar-benar memutar bunyi');
      check(await evalJs(`JSON.parse(localStorage.getItem('k307:settings')).volume.master === 0.35`), 'Pengaturan tersimpan di localStorage dengan prefiks k307:');
      check(await evalJs(`Object.keys(localStorage).every((k) => k.startsWith('k307:'))`), 'Semua kunci localStorage berprefiks k307:', await evalJs(`Object.keys(localStorage)`));
      check(await evalJs(`(() => { const s = document.querySelector('.release-slot'); return Boolean(s && !s.hidden && s.querySelector('.nick-current')?.textContent === ${JSON.stringify(NAMA_UJI)} && s.querySelectorAll('.support-links a').length === 2 && s.querySelector('.review-open') && s.textContent.includes('Setiap kunjungan dihitung')); })()`), 'Pengaturan sesudah main memuat nama panggilan, Trakteer dan Ko-fi, review, dan kalimat pencatatan');
      await shot('14-pengaturan');
      await key('Escape');

      // ===== 10. Muat ulang dan lanjutkan =====
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul setelah muat ulang');
      check(await evalJs(`Boolean(${el('.title-menu .btn', 'Lanjutkan')})`), 'Setelah muat ulang, tombol Lanjutkan muncul');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan');
      check((await room()) === 'Lobi Hotel Aruna', 'Lanjutkan memulihkan ruangan terakhir');
      check(await game(`g.state.evidence.status.ev_berkas_polisi === 'terverifikasi' && g.state.evidence.status.ev_catatan_checkout === 'palsu' && g.flag('malam1_selesai') === true`), 'Lanjutkan memulihkan status bukti dan flag cerita');
      check((await evalJs(`document.querySelector('#app').classList.contains('reduce-motion')`)) === true, 'Pengaturan kurangi gerakan ikut pulih setelah muat ulang');

      // ===== 10b. Simpanan lama yang sudah selesai Bab 1 menawarkan Bab 2 (HUD 5 tombol di 360 piksel) =====
      await evalJs(`window.__events = []; window.__k307.bus.onAny((t, p) => { if (['audio:played','audio:caption','audio:silence','toast','chapter:complete','evidence:status'].includes(t)) window.__events.push({ t, p }); })`);
      check(await game(`g.pendingChapter()?.n === 2`), 'Simpanan Bab 1 yang sudah selesai masih menawarkan Bab 2 setelah dimuat');
      check(await evalJs(`Boolean(${el('.hud-actions .hud-btn', 'Lanjut ke Bab 2')})`), 'Tombol HUD "Lanjut ke Bab 2" tampil untuk simpanan lama');
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 2 siap dimulai')`), 'Tujuan HUD menyebut Bab 2 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await viewport(360, 740);
      await sleep(250);
      const hud360 = await evalJs(`(() => {
        const bs = [...document.querySelectorAll('.hud-actions .btn')].filter((b) => b.getClientRects().length);
        return { overflow: document.documentElement.scrollWidth > window.innerWidth, count: bs.length, heights: bs.map((b) => Math.round(b.getBoundingClientRect().height)), widths: bs.map((b) => Math.round(b.getBoundingClientRect().width)), inside: bs.every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }) };
      })()`);
      check(!hud360.overflow && hud360.count === 5 && hud360.heights.every((h) => h >= 44) && hud360.widths.every((w) => w >= 44) && hud360.inside, 'HUD 360 piksel dengan lima tombol: muat, tanpa gulir samping, minimal 44 piksel', hud360);
      await shot('18-hud-lanjut-360');
      await viewport(1100, 800);
      await sleep(250);

      // ===== 10c. Bab 2: lobi, laci, arsip =====
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 2');
      await waitFor(`window.__k307.game.state.chapter === 2`, 'Bab 2 dimulai');
      check((await room()) === 'Lobi Hotel Aruna' && (await game(`g.state.time`)) === '03.14', 'Lanjut ke Bab 2 membawa Nara ke lobi pukul 03.14');
      check(await evalJs(`document.querySelector('.hud-chapter').textContent === 'Bab 2: Tiga Belas Menit'`), 'HUD menampilkan "Bab 2: Tiga Belas Menit"');
      check(await evalJs(`!${el('.hud-actions .hud-btn', 'Lanjut ke Bab 2')}`), 'Tombol Lanjut hilang setelah Bab 2 dimulai');
      check((await game(`window.__k307.director.snapshot().chapter`)) === 2, 'Direktur audio berpindah ke ambience Bab 2');
      check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 8, 'Lobi Bab 2 punya 8 hotspot (laci dan pintu arsip bertambah)');
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('kunci arsip')`), 'Tujuan pertama Bab 2: cari kunci arsip');
      await shot('20-bab2-lobi');
      await hotspot('h_pintu_arsip');
      check((await room()) === 'Lobi Hotel Aruna', 'Pintu arsip terkunci sebelum kunci diambil');
      await hotspot('h_laci_meja');
      check(await game(`g.flag('punya_kunci_arsip') === true`), 'Laci meja memberi kunci arsip');
      await hotspot('h_pintu_arsip');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Ruang Arsip'`, 'ruang arsip');
      await shot('21-arsip');
      await hotspot('h_pemutar');
      check(await game(`g.busy === false && !g.flag('rekaman_diputar')`), 'Pemutar menolak diputar sebelum buku tamu dibaca');
      await hotspot('h_rak');
      check(await game(`g.state.evidence.found.includes('ev_transkrip_rekaman')`), 'Rak arsip memberi transkrip rekaman');

      // ===== 10d. Buku tamu =====
      await hotspot('h_buku_tamu');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog buku tamu');
      await shot('22-buku-tamu');
      await playDialogue([]);
      check(await game(`g.flag('buku_tamu_dibaca') === true && g.state.evidence.found.includes('ev_buku_tamu')`), 'Buku tamu dibaca dan masuk sebagai bukti');
      await waitFor(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'halaman_dibalik')`, 'halaman dibalik', 4000);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'halaman_dibalik' && e.p.played === true && e.p.dir === 'belakang')`), 'Peristiwa "halaman dibalik di belakangmu" benar-benar dimainkan dari belakang');
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Halaman dibalik'))`), 'Teks suara "Halaman dibalik di belakangmu" muncul');

      // ===== 10e. Rekaman (urutan penuh, suara berganti, keheningan, keputusan) =====
      await evalJs(`window.__events.length = 0`);
      await hotspot('h_pemutar');
      await waitFor(`window.__k307.game.busy === true`, 'rekaman mulai');
      check(await evalJs(`Boolean(${el('.busy-bar .btn', 'Lewati')})`), 'Tombol "Lewati adegan ini" tersedia saat rekaman diputar');
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Jangan percaya resepsionis'))`, 'teks suara bisikan Maya', 5000);
      await shot('23-rekaman-mulai');
      await waitFor(`document.querySelector('.stage.hening')`, 'keheningan sebelum suara berganti', 35000);
      await shot('24-rekaman-hening');
      const silenceStart = await evalJs(`window.__events.find((e) => e.t === 'audio:silence' && e.p.phase === 'start')?.p`);
      check(silenceStart && silenceStart.ms >= 2000 && silenceStart.ms <= 3000, 'Keheningan mendadak 2 sampai 3 detik sebelum momen penting', silenceStart);
      await waitFor(`document.querySelector('.dialogue') && !document.querySelector('.dialogue').hidden && window.__k307.game.dialogueView()?.id === 'keputusan_rekaman'`, 'dialog keputusan rekaman', 20000);
      await shot('25-keputusan');
      const rec = await evalJs(`window.__events.filter((e) => e.t === 'audio:played').map((e) => e.p.cue + ':' + e.p.played)`);
      for (const cue of ['pita_putar', 'bisik_maya', 'suara_arya_rekaman', 'suara_maya_rekaman', 'suara_nara_rekaman']) {
        check(rec.includes(`${cue}:true`), `Rekaman memainkan ${cue} dengan audio sungguhan`, rec);
      }
      const caps = await evalJs(`window.__events.filter((e) => e.t === 'audio:caption').map((e) => e.p.text)`);
      check(['Jangan percaya resepsionis.', 'Kenapa buku besar itu dikunci, Yah?', 'Baik, Yah. Aku tidak', 'pernah ada di sini.'].every((t) => caps.includes(t)), 'Semua kalimat rekaman punya teks suara', caps);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:caption' && e.p.speaker === 'Suara seperti suara Nara')`), 'Suara yang berganti ditulis "Suara seperti suara Nara" (bukan klaim pasti)');
      check(await game(`g.state.evidence.status.ev_rekaman_pertama === 'tidak_stabil' && g.state.evidence.status.ev_suara_berubah === 'terkontaminasi' && g.flag('keputusan_rekaman') === undefined`), 'Rekaman tunggal Tidak stabil, suara berubah Terkontaminasi, keputusan belum diambil');
      // Keputusan: biarkan, lalu lewati adegan akibatnya (uji jalur lewati dengan suara yang sedang berjalan).
      await playDialogue(['Biarkan pitanya']);
      await waitFor(`window.__k307.game.busy === true`, 'akibat keputusan berjalan');
      await sleep(900);
      await click('.busy-bar .btn', 'Lewati');
      await waitFor(`window.__k307.game.busy === false`, 'adegan dilewati');
      check(await game(`g.flag('keputusan_rekaman') === 'biarkan' && g.state.time === '03.44' && g.flag('nara_goyah') === true && g.flag('pita_terpotong') === true && g.flag('lorong_memanjang') === true && g.state.evidence.found.includes('ev_ujung_pita')`), 'Melewati adegan akibat keputusan tetap memberi hasil akhir yang sama (03.44, ujung pita, flag)');
      check((await game(`window.__k307.director.snapshot().pending`)) === 0 && (await game(`window.__k307.director.snapshot().silent`)) === false, 'Melewati adegan membatalkan sisa suara dan keheningan');
      check((await game(`window.__k307.engine.state`)) === 'running', 'AudioContext tetap berjalan setelah suara dipotong');
      await shot('26-setelah-rekaman');

      // ===== 10f. Dimas menghindar, lorong memanjang, lukisan =====
      await hotspot('h_pintu_keluar');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lobi Hotel Aruna'`, 'lobi setelah arsip');
      check(await game(`g.flag('dimas_kembali') === true && g.roomView().artState.receptionist === true`), 'Dimas kembali ke mejanya setelah buku tamu dibaca');
      await shot('27-dimas-kembali');
      await hotspot('h_resepsionis');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Dimas menghindar');
      await playDialogue(['Buku tamu di arsip', 'Wiryo Kusnadi', 'Cukup.']);
      check(await game(`g.flag('dimas_pergi') === true && g.flag('dimas_kusnadi_ditanya') === true`), 'Dialog Dimas menghindar selesai dan ia pergi');
      await hotspot('h_tangga');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong memanjang');
      check(await game(`g.flag('lorong_diperiksa_ulang') === true && g.roomView().artState.longer === true`), 'Lorong lantai 3 memanjang dan sudah diperiksa ulang');
      check(await evalJs(`['305', '303', '301', '304', '302'].every((n) => [...document.querySelectorAll('.stage-art svg text')].some((t) => t.textContent === n))`), 'Gambar lorong menampilkan pintu 301 sampai 305 yang baru');
      await shot('28-lorong-memanjang');
      await hotspot('h_utilitas');
      check(await game(`g.flag('utilitas_300_dilihat') !== true`), 'Pintu utilitas belum bermakna sebelum kertas Bima ditemukan');
      await hotspot('h_lukisan');
      check(await game(`g.state.evidence.found.includes('ev_kertas_lukisan')`), 'Lukisan di lorong menyimpan kertas sobek Bima');
      await hotspot('h_utilitas');
      check(await game(`g.flag('utilitas_300_dilihat') === true`), 'Pintu utilitas bermakna setelah membaca "307 > 300"');

      // ===== 10g. Membandingkan bukti Bab 2 lewat panel =====
      await key('b');
      await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti Bab 2');
      await compareUi('Transkrip Rekaman', 'Rekaman Pertama', 'contradicts');
      check(await game(`g.state.evidence.status.ev_transkrip_rekaman === 'palsu' && g.state.evidence.status.ev_rekaman_pertama === 'tidak_stabil'`), 'Transkrip dibongkar menjadi Palsu, rekaman asli tetap Tidak stabil');
      await compareUi('Buku Tamu Hotel Aruna', 'Berkas Kasus', 'supports');
      check(await game(`g.state.evidence.status.ev_buku_tamu === 'tidak_stabil'`), 'Satu pendukung belum cukup: buku tamu masih Tidak stabil');
      await compareUi('Buku Tamu Hotel Aruna', 'Kertas Sobek', 'supports');
      check(await game(`g.state.evidence.status.ev_buku_tamu === 'terverifikasi'`), 'Buku tamu Terverifikasi lewat dua sumber terpisah');
      await shot('29-bukti-bab2');
      await key('Escape');
      await sleep(150);

      // ===== 10h. Linimasa: tombol, urutan keliru, perbaikan dengan keyboard =====
      check(await game(`g.flag('tuntas_bab2') !== true && g.objective()?.id === 'o_linimasa'`), 'Tujuan terakhir Bab 2: susun linimasa');
      await key('c');
      await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus untuk linimasa');
      await click('.tab', 'Linimasa');
      await waitFor(`document.querySelector('.tl-status')`, 'tab Linimasa');
      check((await evalJs(`document.querySelectorAll('.tl-list .tl-item').length`)) === 7, 'Tab Linimasa memuat tujuh peristiwa yang belum ditaruh');
      check(await evalJs(`document.querySelector('.tl-status').textContent.startsWith('0 dari 7')`), 'Status linimasa menyebut 0 dari 7', await evalJs(`document.querySelector('.tl-status').textContent`));
      // Urutan sengaja keliru: peristiwa pukul 03.13 ditaruh sebelum catatan register pukul 02.40.
      const tlSalah = ['Maya merekam', 'Hendra Pratama', 'Wiryo Kusnadi', 'Gunawan Setiadi', 'Bima check-in', 'Jam tangan Bima', 'Register mencatat'];
      for (const t of tlSalah) await clickTl('tambah', t);
      check((await evalJs(`document.querySelectorAll('ol.tl-list .tl-item').length`)) === 7, 'Ketujuh peristiwa sudah ditaruh di susunan');
      check(await evalJs(`document.querySelector('.tl-status').textContent.includes('keliru')`), 'Status linimasa menyebut ada urutan yang keliru', await evalJs(`document.querySelector('.tl-status').textContent`));
      check(await game(`g.flag('tuntas_bab2') !== true`), 'Susunan lengkap tetapi keliru tidak menuntaskan Bab 2');
      check(await evalJs(`[...document.querySelectorAll('.tl-item')].some((i) => i.querySelector('.tl-doubt'))`), 'Peristiwa dari sumber palsu atau terkontaminasi ditandai meragukan');
      await shot('30-linimasa-keliru');
      // Perbaikan lewat keyboard: fokus ke tombol Turun lalu tekan Enter.
      await evalJs(`(() => { ${'const e = '}${tlButton('turun', 'Jam tangan Bima')}; e.focus(); })()`);
      check((await evalJs(`document.activeElement?.dataset?.act`)) === 'turun', 'Tombol Turun bisa menerima fokus keyboard');
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
      await sleep(200);
      check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Enter pada tombol Turun memperbaiki urutan (status: masuk akal)', await evalJs(`document.querySelector('.tl-status').textContent`));
      check(await evalJs(`document.activeElement?.closest('[data-item]')?.dataset.item === 't_jam_berhenti'`), 'Fokus tetap di peristiwa yang digeser setelah panel digambar ulang', await evalJs(`document.activeElement?.outerHTML?.slice(0, 120)`));
      check(await evalJs(`[...document.querySelectorAll('.tl-item .tl-btn')].every((b) => b.tagName === 'BUTTON' && b.getClientRects().length > 0 && b.getBoundingClientRect().height >= 43.5)`), 'Semua kontrol linimasa adalah tombol asli minimal 44 piksel tingginya');
      check(await game(`g.flag('tuntas_bab2') === true`), 'Linimasa berurutan dan lengkap menuntaskan Bab 2');
      await shot('31-linimasa-benar');

      // ===== 10i. Kartu akhir Bab 2: Bab 3 sudah bisa dimainkan, dimulai dari tombol di kartu =====
      check(!(await evalJs(`document.querySelector('#end-title')?.closest('dialog')?.open`)), 'Kartu akhir menunggu sampai Catatan Kasus ditutup');
      await key('Escape');
      await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir Bab 2', 6000);
      check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir potongan Bab 2'`), 'Kartu "Akhir potongan Bab 2" tampil');
      check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('Delapan nama') && document.querySelector('dialog[open]').textContent.includes('Bab 3: Dinding yang Berbicara sudah bisa dimainkan')`), 'Kartu akhir Bab 2 memuat penutup bab dan menyebut Bab 3 sudah bisa dimainkan');
      check(await evalJs(`document.querySelector('dialog[open] .btn-primary')?.textContent === 'Lanjut ke Bab 3' && !document.querySelector('dialog[open]').textContent.includes('belum bisa dimainkan')`), 'Kartu akhir Bab 2 menawarkan "Lanjut ke Bab 3" sebagai tombol utama');
      await shot('32-akhir-bab2');
      await evalJs(`window.__events.length = 0`);
      await click('dialog[open] .btn-primary', 'Lanjut ke Bab 3');

    } else if (DARI_BAB6B) {
      // Mulai dari simpanan sungguhan akhir Bab 6 Tahap A (test/fixtures), lewati Bab 1 sampai Tahap A.
      await viewport(LEBAR_UJI, LEBAR_UJI < 500 ? 740 : 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw6b = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE_BAB6B), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw6b)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Tahap A');
      await cekSimpananLama(raw6b, 'Simpanan akhir Bab 6 Tahap A');
      await installEvents();
      check(await game(`g.state.chapter === 6 && g.flag('tuntas_bab6') === true && g.pendingChapter() === null`), `Simpanan ${FIXTURE_BAB6B} (direkam sebelum keputusan akhir ada) terbaca: Bab 6 Tahap A tuntas`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bu Ratna')`), 'Tujuan HUD menyebut Bu Ratna', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('119-tahap-a-selesai-dimuat');
      await tahapB({ pilih: KEPUTUSAN_UJI, lewati: LEWATI_UJI, ulang: ULANG_UJI, lebar: LEBAR_UJI });
    } else if (DARI_BAB6) {
      // Mulai dari simpanan sungguhan akhir Bab 5 (test/fixtures), lewati Bab 1 sampai Bab 5.
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw6 = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE_BAB6), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw6)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Bab 5');
      await cekSimpananLama(raw6, 'Simpanan akhir Bab 5');
      await installEvents();
      check(await game(`g.pendingChapter()?.n === 6 && g.state.chapter === 5`), `Simpanan ${FIXTURE_BAB6} (direkam sebelum Bab 6 ada) terbaca dan menawarkan Bab 6`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 6 siap dimulai')`), 'Tujuan HUD menyebut Bab 6 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('20-bab5-selesai-dimuat');
      await evalJs(`window.__events.length = 0`);
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 6');
    } else if (DARI_BAB5) {
      // Mulai dari simpanan sungguhan akhir Bab 4 (test/fixtures), lewati Bab 1 sampai Bab 4.
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw5 = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE_BAB5), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw5)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Bab 4');
      await cekSimpananLama(raw5, 'Simpanan akhir Bab 4');
      await installEvents();
      check(await game(`g.pendingChapter()?.n === 5 && g.state.chapter === 4`), `Simpanan ${FIXTURE_BAB5} (direkam sebelum Bab 5 ada) terbaca dan menawarkan Bab 5`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 5 siap dimulai')`), 'Tujuan HUD menyebut Bab 5 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('20-bab4-selesai-dimuat');
      await evalJs(`window.__events.length = 0`);
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 5');
    } else if (DARI_BAB4) {
      // Mulai dari simpanan sungguhan akhir Bab 3 (test/fixtures), lewati Bab 1 sampai Bab 3.
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw4 = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE_BAB4), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw4)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Bab 3');
      await cekSimpananLama(raw4, 'Simpanan akhir Bab 3');
      await installEvents();
      check(await game(`g.pendingChapter()?.n === 4 && g.state.chapter === 3`), `Simpanan ${FIXTURE_BAB4} (direkam sebelum Bab 4 ada) terbaca dan menawarkan Bab 4`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 4 siap dimulai')`), 'Tujuan HUD menyebut Bab 4 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('20-bab3-selesai-dimuat');
      await evalJs(`window.__events.length = 0`);
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 4');
    } else {
      // Mulai dari simpanan sungguhan akhir Bab 2 (test/fixtures), lewati Bab 1 dan Bab 2.
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Bab 2');
      await cekSimpananLama(raw, 'Simpanan akhir Bab 2');
      await installEvents();
      check(await game(`g.pendingChapter()?.n === 3 && g.state.chapter === 2`), `Simpanan ${FIXTURE} (direkam sebelum Bab 3 ada) terbaca dan menawarkan Bab 3`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 3 siap dimulai')`), 'Tujuan HUD menyebut Bab 3 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('20-bab2-selesai-dimuat');
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 3');
    }

    if (!DARI_BAB4 && !DARI_BAB5 && !DARI_BAB6 && !DARI_BAB6B) {
      // ===== 10j. Bab 3: Dinding yang Berbicara =====
      await waitFor(`window.__k307.game.state.chapter === 3`, 'Bab 3 dimulai');
      check((await room()) === 'Kamar 307' && (await game(`g.state.time`)) === '04.02', 'Lanjut ke Bab 3 membawa Nara ke Kamar 307 pukul 04.02');
      check(await evalJs(`document.querySelector('.hud-chapter').textContent === 'Bab 3: Dinding yang Berbicara'`), 'HUD menampilkan "Bab 3: Dinding yang Berbicara"');
      check(await evalJs(`!${el('.hud-actions .hud-btn', 'Lanjut ke Bab')}`), 'Tombol Lanjut hilang setelah Bab 3 dimulai');
      check((await game(`window.__k307.director.snapshot().chapter`)) === 3, 'Direktur audio berpindah ke ambience Bab 3');
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('dinding di belakang ranjang')`), 'Tujuan pertama Bab 3: periksa dinding di belakang ranjang');
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Tiga belas ketukan lambat'))`, 'tiga belas ketukan', 6000);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'ketukan_dinding' && e.p.played === true)`), 'Tiga belas ketukan lambat dari dinding benar-benar dimainkan (suara yang tidak dijelaskan)');
      await shot('40-bab3-kamar');

      // Pelat di dinding: salah, petunjuk, benar (klik dan keyboard)
      await hotspot('h_dinding');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Pelat di Dinding'`, 'pelat di dinding');
      check(await game(`g.state.evidence.found.includes('ev_pelat_nama') && g.flag('pelat_ditemukan') === true`), 'Menekan dinding menemukan pelat tujuh nama (bukti masuk)');
      check((await evalJs(`document.querySelectorAll('.hotspot[data-id^="h_paku_"]').length`)) === 7, 'Pelat punya tujuh paku sebagai tombol asli');
      check(await evalJs(`${JSON.stringify(PELAT.map((p) => p.nama))}.every((n) => [...document.querySelectorAll('.stage-art svg text')].some((t) => t.textContent === n))`), 'Gambar pelat menampilkan ketujuh nama');
      await shot('41-pelat');
      await hotspot('h_paku_gunawan');
      check(await game(`!g.flag('pelat_langkah') && g.flag('pelat_salah') === 1`), 'Paku yang salah dari awal tidak memberi kemajuan dan dihitung sebagai salah');
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'pita_stop' && e.p.played === true)`), 'Paku salah memainkan bunyi logam melenting');
      for (const id of URUTAN_PAKU.slice(0, 3)) await hotspot(`h_paku_${id}`);
      check(await game(`g.flag('pelat_langkah') === 3 && g.roomView().artState.pressed === 3`), 'Tiga paku benar berturut-turut tertahan dan gambar pelat ikut berubah');
      await shot('42-pelat-tiga');
      await hotspot('h_paku_bambang');
      check(await game(`!g.flag('pelat_langkah') && g.flag('pelat_salah') === 2 && g.roomView().artState.pressed === undefined`), 'Paku salah di tengah urutan mengembalikan semuanya ke awal');
      for (let i = 0; i < 3; i++) await hotspot('h_raba');
      check(await game(`g.flag('pelat_petunjuk') === 3 && g.log.at(-1).text.includes('Hendra, Sulastri, Surya, Wiryo, Lestari, Bambang')`), 'Petunjuk bertingkat: tiga kali meraba mencapai tingkat terakhir, urutan lengkap disebut');
      await hotspot('h_raba');
      check(await game(`g.log.at(-1).text.includes('Gunawan di akhir')`), 'Petunjuk tingkat terakhir menyebut urutan lengkap dan nama yang tidak dibacakan');
      await shot('43-pelat-petunjuk');
      for (const id of URUTAN_PAKU.slice(0, 6)) await hotspot(`h_paku_${id}`);
      check(await game(`g.flag('pelat_langkah') === 6`), 'Enam paku benar berturut-turut');
      await evalJs(`document.querySelector('[data-id="h_paku_${URUTAN_PAKU[6]}"]').focus()`);
      check((await evalJs(`document.activeElement?.dataset?.id`)) === `h_paku_${URUTAN_PAKU[6]}`, 'Paku ketujuh bisa menerima fokus keyboard');
      await evalJs(`window.__events.length = 0`);
      await enter();
      await waitFor(`window.__k307.game.busy === true`, 'dinding mulai bergeser');
      check(await evalJs(`Boolean(${el('.busy-bar .btn', 'Lewati')})`), 'Tombol "Lewati adegan ini" tersedia saat dinding bergeser');
      await waitFor(`document.querySelector('.stage.hening')`, 'keheningan sebelum dinding bergeser', 5000);
      await shot('44-hening-dinding');
      const hening3 = await evalJs(`window.__events.find((e) => e.t === 'audio:silence' && e.p.phase === 'start')?.p`);
      check(hening3 && hening3.ms >= 2000 && hening3.ms <= 3000, 'Keheningan 2 sampai 3 detik tepat sebelum dinding bergeser', hening3);
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Dinding bergeser'))`, 'teks suara dinding bergeser', 6000);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'dinding_bergeser' && e.p.played === true)`), 'Suara dinding bergeser (resep baru) benar-benar dimainkan');
      await waitFor(`window.__k307.game.busy === false`, 'dinding terbuka', 15000);
      check(await game(`g.flag('dinding_terbuka') === true && g.state.time === '04.12' && g.state.roomId === 'kamar_307' && g.roomView().artState.wallOpen === true`), 'Dinding terbuka permanen: Kamar 307 pukul 04.12 dengan lubang di belakang ranjang');
      await shot('45-dinding-terbuka');
      await hotspot('h_pintu_keluar');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong setelah dinding terbuka');
      check(await evalJs(`Boolean(document.querySelector('.sconce-glow.flick-hard'))`), 'Lampu lorong berkedip tidak teratur setelah dinding terbuka');
      await shot('46-lorong-berkedip');
      await hotspot('h_pintu_307');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Kamar 307'`, 'kembali ke kamar 307');

      // Ruang rekam: Twist 1, kaset terhapus, mesin ketik
      await hotspot('h_dinding');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Ruang Rekam'`, 'ruang rekam');
      check(await game(`g.state.evidence.found.includes('ev_ruang_rekam') && g.log.some((l) => l.text.includes('Ini bukan kamar yang dikutuk'))`), 'Twist 1: ruang rekam terungkap saat masuk ("bukan kamar yang dikutuk")');
      check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 7, 'Ruang rekam punya 7 hotspot');
      await shot('47-ruang-rekam');
      await evalJs(`window.__events.length = 0`);
      await hotspot('h_rak_kaset');
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Mesin ketik'))`, 'teks suara mesin ketik', 5000);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'mesin_ketik' && e.p.played === true && e.p.dir === 'dinding')`), 'Mesin ketik dari dalam dinding benar-benar dimainkan saat kaset ditemukan');
      check(await game(`g.state.evidence.found.includes('ev_kaset_terhapus') && g.log.some((l) => l.text.includes('JANGAN BIARKAN NARA TAHU'))`), 'Kaset yang sengaja dihapus berlabel "Jangan biarkan Nara tahu." ditemukan');
      await shot('48-kaset-terhapus');
      await hotspot('h_keluar_rekam');
      check((await room()) === 'Kamar 307' && (await game(`g.dialogue === null && !g.flag('ratna_datang')`)), 'Keluar sebelum semua diperiksa: tidak ada Bu Ratna');
      await hotspot('h_dinding');
      for (const id of ['h_mikrofon', 'h_foto', 'h_meja_kerja', 'h_buku_catatan', 'h_laci_berkas']) await hotspot(id);
      check(await game(`g.objective()?.id === 'o_keluar' && ['ev_ruang_rekam', 'ev_catatan_maya', 'ev_foto_maya_nara', 'ev_kaset_terhapus', 'ev_potongan_pita', 'ev_surat_izin_ruang'].every((i) => g.state.evidence.found.includes(i))`), 'Enam temuan di ruang rekam sudah dikumpulkan');
      await shot('49-ruang-rekam-lengkap');

      // Bu Ratna dan keputusan Bab 3
      await evalJs(`window.__events.length = 0`);
      await hotspot('h_keluar_rekam');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Bu Ratna');
      check(await game(`g.dialogueView()?.id === 'ratna_ruang_rekam' && g.state.time === '04.35'`), 'Bu Ratna datang pukul 04.35 setelah semua diperiksa');
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'ketukan_pintu' && e.p.played === true)`), 'Dua ketukan sopan Bu Ratna dimainkan');
      await shot('50-bu-ratna');
      await playDialogue(['Siapa yang membangun', 'Apa yang Anda inginkan', SERAHKAN ? 'Simpan semuanya' : 'menyimpannya sendiri']);
      await waitFor(`window.__k307.game.busy === true`, 'akibat keputusan Bab 3 berjalan');
      if (!SERAHKAN) {
        await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text === 'Baik, Yah. Aku tidak akan menyentuhnya lagi.')`, 'suara Maya di master', 12000);
        check(await evalJs(`['pita_putar:true', 'suara_maya_rekaman:true'].every((x) => window.__events.some((e) => e.t === 'audio:played' && e.p.cue + ':' + e.p.played === x))`), 'Menyalin master memainkan desis pita dan suara Maya sungguhan');
        await shot('51-salin-master');
      }
      await waitFor(`window.__k307.game.busy === false`, 'keputusan Bab 3 selesai', 30000);
      if (SERAHKAN) {
        check(await game(`g.flag('keputusan_salinan') === 'serahkan' && g.flag('ratna_pergi') === true && !g.state.evidence.found.includes('ev_kaset_master') && g.state.evidence.status.ev_suara_berubah === 'terkontaminasi'`), 'Menyerahkan: tanpa master, Suara yang Berganti tetap Terkontaminasi');
      } else {
        check(await game(`g.flag('keputusan_salinan') === 'salin' && g.flag('punya_salinan') === true && g.flag('ratna_pergi') === true && g.state.evidence.found.includes('ev_kaset_master') && g.state.evidence.status.ev_suara_berubah !== 'terkontaminasi'`), 'Menyalin: kaset master masuk dan membersihkan kontaminasi Suara yang Berganti');
      }
      await shot('52-setelah-keputusan');
      await hotspot('h_dinding');
      check(await game(`g.roomView().artState.rackEmpty === true`), 'Setelah keputusan, rak kaset di ruang rekam kosong');
      await shot('53-rak-kosong');
      await hotspot('h_keluar_rekam');

      // Membandingkan bukti Bab 3: Twist 1 terverifikasi lewat dua sumber, jebakan dibongkar
      await key('b');
      await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti Bab 3');
      await compareUi('Ruang Rekam di Balik Dinding', 'Buku Catatan Maya', 'supports');
      check(await game(`g.state.evidence.status.ev_ruang_rekam === 'tidak_stabil'`), 'Satu pendukung belum cukup: ruang rekam masih Tidak stabil');
      await compareUi('Ruang Rekam di Balik Dinding', 'Foto: Maya', 'supports');
      check(await game(`g.state.evidence.status.ev_ruang_rekam === 'terverifikasi'`), 'Ruang rekam Terverifikasi lewat dua sumber terpisah (catatan Maya dan foto)');
      await compareUi('Berita Acara', 'Buku Catatan Maya', 'contradicts');
      check(await game(`g.state.evidence.status.ev_surat_izin_ruang === 'palsu' && g.state.evidence.status.ev_ruang_rekam === 'terverifikasi'`), 'Berita acara 1998 dibongkar menjadi Palsu, ruang rekam tetap Terverifikasi');
      if (!SERAHKAN) {
        await compareUi('Suara yang Berganti', 'Kaset Master', 'supports');
        await compareUi('Suara yang Berganti', 'Kaset yang Sengaja Dihapus', 'supports');
        check(await game(`g.state.evidence.status.ev_suara_berubah === 'terverifikasi'`), 'Suara yang Berganti Terverifikasi lewat master dan kaset terhapus (dua sumber, tanpa menyebut pelakunya)');
      }
      await shot('54-bukti-bab3');
      await key('Escape');
      await sleep(150);

      // Linimasa Bab 3: peristiwa baru harus lebih dulu dari rekaman pertama
      check(await game(`g.flag('tuntas_bab3') !== true && g.objective()?.id === 'o_linimasa'`), 'Tujuan terakhir Bab 3: susun linimasa');
      await key('c');
      await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus untuk linimasa Bab 3');
      await click('.tab', 'Linimasa');
      await waitFor(`document.querySelector('.tl-status')`, 'tab Linimasa Bab 3');
      check(await evalJs(`document.querySelectorAll('ul.tl-list .tl-item').length === 1 && document.querySelectorAll('ol.tl-list .tl-item').length === 7`), 'Linimasa Bab 3: satu peristiwa baru menunggu, tujuh peristiwa Bab 1 dan 2 sudah tersusun');
      await clickTl('tambah', 'Maya membangun');
      check(await evalJs(`document.querySelector('.tl-status').textContent.includes('keliru')`), 'Peristiwa baru di ujung membuat urutan keliru', await evalJs(`document.querySelector('.tl-status').textContent`));
      check(await game(`g.flag('tuntas_bab3') !== true`), 'Susunan lengkap tetapi keliru tidak menuntaskan Bab 3');
      await shot('55-linimasa-bab3-keliru');
      for (let i = 0; i < 6; i++) await clickTl('naik', 'Maya membangun');
      await evalJs(`(() => { const e = ${tlButton('naik', 'Maya membangun')}; e.focus(); })()`);
      check((await evalJs(`document.activeElement?.dataset?.act`)) === 'naik', 'Tombol Naik bisa menerima fokus keyboard');
      await enter();
      check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Enter pada tombol Naik menuntaskan urutan (status: masuk akal)', await evalJs(`document.querySelector('.tl-status').textContent`));
      check(await game(`g.flag('tuntas_bab3') === true`), 'Linimasa berurutan, Twist 1 terverifikasi, jebakan dibongkar, keputusan diambil: Bab 3 tuntas');
      await shot('56-linimasa-bab3-benar');

      // Kartu akhir Bab 3
      check(!(await evalJs(`document.querySelector('#end-title')?.closest('dialog')?.open`)), 'Kartu akhir menunggu sampai Catatan Kasus ditutup');
      await key('Escape');
      await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir Bab 3', 6000);
      check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir potongan Bab 3'`), 'Kartu "Akhir potongan Bab 3" tampil');
      check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('Kamar 307 tidak dikutuk') && document.querySelector('dialog[open]').textContent.includes('Bab 4: Tamu yang Tidak Pernah Keluar sudah bisa dimainkan')`), 'Kartu akhir Bab 3 memuat penutup bab dan menyebut Bab 4 sudah bisa dimainkan');
      check(await evalJs(`document.querySelector('dialog[open] .btn-primary')?.textContent === 'Lanjut ke Bab 4' && !document.querySelector('dialog[open]').textContent.includes('belum bisa dimainkan')`), 'Kartu akhir Bab 3 menawarkan "Lanjut ke Bab 4" sebagai tombol utama');
      await shot('57-akhir-bab3');
      await evalJs(`window.__events.length = 0`);
      await click('dialog[open] .btn-primary', 'Lanjut ke Bab 4');
    }

    // ===== 10k. Bab 4: Tamu yang Tidak Pernah Keluar =====
    if (!DARI_BAB5 && !DARI_BAB6 && !DARI_BAB6B) {
    await waitFor(`window.__k307.game.state.chapter === 4`, 'Bab 4 dimulai');
    const ruteDimas = (await game(`g.flag('keputusan_dimas') === 'ancam'`)) ? 'ancam' : 'sabar';
    const salinanBab3 = await game(`g.flag('keputusan_salinan')`);
    console.log(`Rute Bab 4: Dimas ${ruteDimas} (Bab 1), salinan ${salinanBab3} (Bab 3), percaya ${PERCAYA}`);
    check((await room()) === 'Kamar 307' && (await game(`g.state.time`)) === '05.06', 'Lanjut ke Bab 4 membawa Nara ke Kamar 307 pukul 05.06');
    check(await evalJs(`document.querySelector('.hud-chapter').textContent === 'Bab 4: Tamu yang Tidak Pernah Keluar'`), 'HUD menampilkan "Bab 4: Tamu yang Tidak Pernah Keluar"');
    check(await evalJs(`!${el('.hud-actions .hud-btn', 'Lanjut ke Bab')}`), 'Tombol Lanjut hilang setelah Bab 4 dimulai');
    check((await game(`window.__k307.director.snapshot().chapter`)) === 4, 'Direktur audio berpindah ke ambience Bab 4');
    await waitFor(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'nada_putus' && e.p.played === true)`, 'telepon berdering lalu terputus', 8000);
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'telepon_jauh' && e.p.played === true)`), 'Telepon di kamar berdering lalu terputus (peristiwa khas Bab 4) benar-benar dimainkan');
    await waitFor(`window.__events.some((e) => e.t === 'audio:silence' && e.p.phase === 'start')`, 'keheningan sambungan', 8000);
    const hening4 = await evalJs(`window.__events.find((e) => e.t === 'audio:silence' && e.p.phase === 'start')?.p`);
    check(hening4 && hening4.ms >= 2000 && hening4.ms <= 3000, 'Keheningan 2 sampai 3 detik setelah sambungan putus', hening4);
    await shot('60-bab4-kamar');
    await waitFor(`window.__k307.game.busy === false`, 'pembuka Bab 4 selesai', 20000);
    check(await game(`g.flag('bab4_dimulai') === true && g.objective()?.id === 'o_turun'`), 'Pembuka selesai: lift mati total, tujuan pertama menunjuk tangga servis');
    check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('tangga servis')`), 'Tujuan HUD Bab 4 menyebut tangga servis', await evalJs(`document.querySelector('.hud-objective').textContent`));

    // Lorong dan tangga servis (lift mati, tangga utama gelap)
    await hotspot('h_pintu_keluar');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong Bab 4');
    check((await evalJs(`document.querySelector('[data-id="h_turun"]').getAttribute('aria-label')`)) === 'Pintu servis ke tangga (di belakangmu)', 'Di lorong, jalan turun berlabel pintu servis (tangga utama gelap)');
    await evalJs(`window.__events.length = 0`);
    await hotspot('h_turun');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga servis');
    check(await game(`g.flag('gerendel_dikenal') === true && g.flag('masuk_tangga_servis') === true && g.log.some((l) => l.text.includes('tahu persis berapa kuat'))`), 'Tangan Nara mengenali gerendel pintu servis tanpa penjelasan');
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Tangis anak'))`, 'tangis anak jauh', 5000);
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'tangis_anak' && e.p.played === true)`), 'Tangis anak jauh di atas (suara yang tidak pernah dijelaskan) benar-benar dimainkan');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 5, 'Tangga servis punya 5 hotspot');
    await shot('61-tangga-servis');

    // Pak Hadi: perkenalan netral
    await hotspot('h_hadi');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Pak Hadi');
    await playDialogue(['Anda siapa', 'Kunci-kunci itu', 'Pintu di bawah itu', 'Lift dan tangga utama', 'Tidak apa-apa']);
    check(await game(`g.flag('hadi_bicara') === true && g.flag('tahu_pintu_bawah') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_hadi')`), 'Pak Hadi memperkenalkan diri, catatan masuk, dan siapa dia bagi Nara belum dijawab');
    await hotspot('h_pintu_bawah');
    check(await game(`g.state.roomId === 'tangga_servis' && g.log.at(-1).text.includes('rantai')`), 'Pintu bawah berantai dan tidak bisa dibuka di Bab 4');

    // Lobi: lift dan tangga utama mati
    await hotspot('h_ke_lobi');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lobi Hotel Aruna'`, 'lobi Bab 4');
    check(await game(`g.roomView().artState.stairsDark === true && g.roomView().artState.liftDead === true`), 'Lobi Bab 4: lift mati dan tangga utama gelap');
    check(await evalJs(`[...document.querySelectorAll('.stage-art svg text')].some((t) => t.textContent === 'DITUTUP')`), 'Gambar lobi menampilkan tangga utama yang ditutup');
    check((await evalJs(`document.querySelector('[data-id="h_tangga"]').getAttribute('aria-label')`)) === 'Pintu servis (tangga utama gelap)', 'Hotspot tangga di lobi berubah menjadi pintu servis');
    await hotspot('h_lift');
    check(await game(`g.log.at(-1).text.includes('berhenti sepenuhnya')`), 'Lift berhenti sepenuhnya, tanpa bunyi kabel lagi');
    await shot('62-lobi-bab4');

    // Wawancara Dimas (rute menurut keputusan Bab 1)
    await hotspot('h_resepsionis');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Dimas Bab 4');
    check(await game(`g.dialogueView()?.id === 'dimas_bab4'`), 'Meja resepsi membuka wawancara Dimas Bab 4');
    await shot('63-dimas-bab4');
    await playDialogue(ruteDimas === 'sabar' ? ['Ada yang lain', 'Soal isi ruang', 'Bagaimana Pak Arya meninggal', 'Itu cukup'] : ['pertanyaan lain', 'Nama Wiryo Kusnadi', 'Soal isi ruang', 'Itu cukup']);
    if (ruteDimas === 'sabar') {
      check(await game(`g.flag('dimas_wawancara') === true && g.flag('surat_dari_dimas') === true && g.state.evidence.found.includes('ev_surat_ancaman_dimas') && g.state.evidence.found.includes('ev_kesaksian_dimas')`), 'Rute sabar: Dimas terbuka, bercerita, dan menyerahkan salinan suratnya sendiri');
    } else {
      check(await game(`g.flag('dimas_wawancara') === true && !g.state.evidence.found.includes('ev_surat_ancaman_dimas') && g.flag('lead_lemari_dimas') === true && g.state.evidence.found.includes('ev_kesaksian_dimas')`), 'Rute ancam: Dimas tertutup, hanya satu versi, surat harus dicari di lemari Bu Ratna');
    }
    check(await game(`g.state.evidence.status.ev_kesaksian_dimas === 'terkontaminasi'`), 'Kesaksian Dimas langsung Terkontaminasi (versi dari buku catatan yang hilang)');
    await hotspot('h_resepsionis');
    check(await game(`g.dialogue === null && g.log.at(-1).text.includes('Sudah, Bu?')`), 'Keputusan belum terbuka sebelum semua temuan terkumpul');

    // Kantor Bu Ratna
    await hotspot('h_tangga');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'kembali ke tangga servis');
    await hotspot('h_pintu_kantor');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Kantor Pengelola'`, 'kantor Bu Ratna');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 6, 'Kantor Bu Ratna punya 6 hotspot');
    await shot('64-kantor');
    await hotspot('h_ratna');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Bu Ratna Bab 4');
    await playDialogue(['Dimas bilang', salinanBab3 === 'serahkan' ? 'Soal tas' : 'Soal salinan', 'Itu cukup']);
    if (ruteDimas === 'ancam') {
      check(await game(`g.flag('ratna_wawancara') === true && g.flag('lemari_dibuka') === true && g.roomView().artState.drawerOpen === true && g.state.casebook.entries.some((e) => e.id === 'note:note_ratna_menelepon')`), 'Rute ancam: Bu Ratna terbuka, menyebut panggilan ke polisi, dan membuka laci lemari arsip');
      await shot('65-lemari-terbuka');
      await hotspot('h_lemari_arsip');
      check(await game(`g.state.evidence.found.includes('ev_surat_ancaman_dimas')`), 'Rute ancam: surat Dimas diambil dari laci kedua lemari arsip');
    } else {
      check(await game(`g.flag('ratna_wawancara') === true && g.flag('lemari_dibuka') !== true && !g.state.casebook.entries.some((e) => e.id === 'note:note_ratna_menelepon')`), 'Rute sabar: Bu Ratna tertutup, tidak menyebut panggilan, lemari tetap terkunci');
    }
    check(await game(`g.state.evidence.found.includes('ev_kesaksian_ratna') && g.state.evidence.status.ev_kesaksian_ratna === 'tidak_stabil'`), 'Kesaksian Bu Ratna masuk, Tidak stabil sampai ada bukti lain');
    await hotspot('h_rak_berkas');
    check(await game(`g.state.evidence.found.includes('ev_laporan_2004') && g.state.evidence.status.ev_laporan_2004 === 'tidak_stabil'`), 'Map merah di rak berkas: laporan polisi 2004 masuk, belum tampak palsu');
    await hotspot('h_meja_kantor');
    check(await game(`g.state.evidence.found.includes('ev_tulisan_ratna')`), 'Bukti opsional: tulisan tangan Bu Ratna di bloknot meja');
    await hotspot('h_brankas');
    await shot('66-kantor-lengkap');

    // Gembok sandi (teka-teki): salah, petunjuk bertingkat, benar lewat klik dan keyboard
    await hotspot('h_keluar_kantor');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga servis lagi');
    await hotspot('h_ke_lorong');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong lantai 3 lagi');
    await hotspot('h_utilitas');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Gembok Pintu Utilitas'`, 'gembok utilitas');
    check((await evalJs(`document.querySelectorAll('.hotspot[data-id^="h_tombol_"]').length`)) === 10, 'Gembok punya sepuluh tombol sebagai tombol asli');
    check(await evalJs(`[...document.querySelectorAll('.hotspot[data-id^="h_tombol_"]')].every((b) => /^Tombol [0-9]$/.test(b.getAttribute('aria-label')))`), 'Tiap tombol gembok berlabel angkanya untuk pembaca layar');
    await shot('67-gembok');
    await evalJs(`window.__events.length = 0`);
    for (let i = 0; i < 3; i++) await hotspot('h_tombol_5');
    check(await game(`g.flag('gk_n') === 3 && g.roomView().artState.entered === 3 && g.flag('gk_salah') !== 1`), 'Tiga angka dimasukkan: belum dinilai, tidak ada umpan balik per angka');
    await hotspot('h_tombol_5');
    check(await game(`g.flag('gk_salah') === 1 && g.flag('gk_n') === 0 && g.flag('utilitas_terbuka') !== true`), 'Angka keempat salah: semua kembali ke awal dan tetap terkunci');
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'pita_stop' && e.p.played === true)`), 'Kode salah memainkan bunyi buntu');
    for (let i = 0; i < 3; i++) await hotspot('h_periksa_tombol');
    check(await game(`g.flag('gk_petunjuk') === 3 && g.log.at(-1).text.includes('0, 3, 1, 3')`), 'Petunjuk bertingkat: samar, lebih jelas, lalu jawaban, tanpa mengubah kemajuan');
    await shot('68-gembok-petunjuk');
    await hotspot('h_tombol_0');
    await hotspot('h_tombol_3');
    await evalJs(`document.querySelector('[data-id="h_tombol_1"]').focus()`);
    check((await evalJs(`document.activeElement?.dataset?.id`)) === 'h_tombol_1', 'Tombol gembok menerima fokus keyboard');
    await enter();
    check(await game(`g.flag('gk_n') === 3`), 'Enter pada tombol yang difokus memasukkan angka ketiga');
    await evalJs(`document.querySelector('[data-id="h_tombol_3"]').focus()`);
    await evalJs(`window.__events.length = 0`);
    await enter();
    await waitFor(`window.__k307.game.busy === true`, 'gembok terbuka');
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Gembok terbuka'))`, 'teks suara gembok terbuka', 5000);
    await waitFor(`document.querySelector('.stage-title').textContent === 'Ruang Utilitas'`, 'ruang utilitas', 8000);
    check(await game(`g.flag('utilitas_terbuka') === true && g.flag('gk_salah') === 1`), 'Kode 0, 3, 1, 3 membuka gembok: ruang utilitas');
    await waitFor(`window.__k307.game.busy === false`, 'gembok selesai', 6000);

    // Ruang utilitas: kabel, log PABX, pita jalur 1, kunci cadangan Bima
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 5, 'Ruang utilitas punya 5 hotspot');
    await shot('69-ruang-utilitas');
    await hotspot('h_papan_pabx');
    check(await game(`g.flag('kabel_utilitas_dilihat') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_kabel_utilitas')`), 'Kabel tebal dari langit-langit berujung di papan PABX (kabel mikrofon Maya)');
    await hotspot('h_log_pabx');
    check(await game(`g.state.evidence.found.includes('ev_log_panggilan') && g.roomView().artState.logTaken === true`), 'Cetakan catatan sambungan PABX diambil dari papan klip');
    await evalJs(`window.__events.length = 0`);
    await hotspot('h_dek_pita');
    await waitFor(`window.__k307.game.busy === true`, 'pita jalur 1 berputar');
    check(await evalJs(`Boolean(${el('.busy-bar .btn', 'Lewati')})`), 'Tombol "Lewati adegan ini" tersedia saat pita jalur 1 berputar');
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('di lantai tiga ada yang'))`, 'suara perempuan muda di pita', 12000);
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Satu klik tajam'))`, 'pita terpotong', 12000);
    check(await evalJs(`['pita_putar', 'suara_ratna_rekaman', 'pita_stop'].every((c) => window.__events.some((e) => e.t === 'audio:played' && e.p.cue === c && e.p.played === true))`), 'Pita jalur 1: desis, suara perempuan muda, dan klik pemotong benar-benar dimainkan');
    await waitFor(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'nada_putus' && e.p.played === true)`, 'nada putus di pita', 6000);
    await shot('70-pita-jalur-1');
    await waitFor(`window.__k307.game.busy === false`, 'pita selesai', 16000);
    check(await game(`g.state.evidence.found.includes('ev_rekaman_panggilan') && g.roomView().artState.deckEmpty === true`), 'Pita jalur 1 masuk sebagai bukti setelah selesai, dek kosong');
    await hotspot('h_kotak_sekering');
    check(await game(`g.state.evidence.found.includes('ev_kunci_cadangan_bima') && g.roomView().artState.boxOpen === true`), 'Kunci cadangan berbenang merah dari kotak sekering');
    await shot('71-utilitas-lengkap');

    // Membandingkan bukti Bab 4: surat terverifikasi lewat dua sumber, laporan 2004 dibongkar
    await key('b');
    await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti Bab 4');
    await compareUi('Surat Dimas kepada Pak Arya', 'Buku Tamu Hotel Aruna', 'supports');
    check(await game(`g.state.evidence.status.ev_surat_ancaman_dimas === 'tidak_stabil'`), 'Satu pendukung belum cukup: surat Dimas masih Tidak stabil');
    await compareUi('Surat Dimas kepada Pak Arya', 'Pelat Tujuh Nama', 'supports');
    check(await game(`g.state.evidence.status.ev_surat_ancaman_dimas === 'terverifikasi'`), 'Surat Dimas Terverifikasi lewat dua sumber terpisah (buku tamu dan pelat nama)');
    await compareUi('Ringkasan Laporan Polisi', 'Cetakan Catatan Sambungan', 'contradicts');
    check(await game(`g.state.evidence.status.ev_laporan_2004 === 'palsu'`), 'Laporan polisi 2004 dibongkar menjadi Palsu setelah dibandingkan dengan log PABX');
    await compareUi('Cetakan Catatan Sambungan', 'Pita Perekam Jalur 1', 'supports');
    await compareUi('Pita Perekam Jalur 1', 'Kesaksian Bu Ratna', 'supports');
    await compareUi('Cetakan Catatan Sambungan', 'Kesaksian Bu Ratna', 'supports');
    check(await game(`g.state.evidence.status.ev_kesaksian_ratna === 'terverifikasi' && g.state.evidence.status.ev_rekaman_panggilan === 'terverifikasi'`), 'Kesaksian Bu Ratna dan pita Terverifikasi lewat sumber yang berbeda');
    await compareUi('Kesaksian Dimas', 'Kesaksian Bu Ratna', 'contradicts');
    check(await game(`g.state.evidence.status.ev_kesaksian_dimas === 'terkontaminasi'`), 'Dua versi bertentangan, kesaksian Dimas tetap Terkontaminasi');
    await compareUi('Tulisan Tangan Bu Ratna', 'Buku Catatan Maya', 'supports');
    check(await game(`g.state.evidence.status.ev_tulisan_ratna === 'tidak_stabil'`), 'Tulisan Bu Ratna mendukung catatan Maya tetapi tetap Tidak stabil (hanya petunjuk)');
    await shot('72-bukti-bab4');
    await key('Escape');
    await sleep(150);
    check(await game(`g.flag('tuntas_bab4') !== true && g.objective()?.id === 'o_putuskan'`), 'Tujuan berikutnya: putuskan di meja resepsi');

    // Keputusan di meja resepsi: percaya Bu Ratna atau Dimas
    await hotspot('h_keluar_utilitas');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong sebelum keputusan');
    await hotspot('h_turun');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga sebelum keputusan');
    await hotspot('h_ke_lobi');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lobi Hotel Aruna'`, 'lobi sebelum keputusan');
    await hotspot('h_resepsionis');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog keputusan');
    check(await game(`g.dialogueView()?.id === 'percaya_dialog'`), 'Dengan semua temuan di tangan, meja resepsi membuka keputusan Bab 4');
    await shot('73-keputusan');
    await playDialogue(['panggilan pukul 03.00', 'surat itu', 'Soal rekaman', 'sudah memutuskan', PERCAYA === 'ratna' ? 'versi Bu Ratna' : 'versi Dimas']);
    check(await game(`g.flag('keputusan_percaya') === '${PERCAYA}'`), `Keputusan Bab 4 diambil: percaya ${PERCAYA}`);
    await waitFor(`window.__k307.game.busy === true`, 'akibat keputusan Bab 4 berjalan');
    await waitFor(`window.__k307.game.busy === false`, 'akibat keputusan Bab 4 selesai', 20000);
    if (PERCAYA === 'ratna') {
      check(await game(`g.flag('dimas_dingin') === true && g.flag('ratna_beri_akses') === true && g.flag('ratna_dingin') !== true && g.state.time === '05.41'`), 'Percaya Bu Ratna: Dimas dingin, Bu Ratna memberi akses, pukul 05.41');
    } else {
      check(await game(`g.flag('ratna_dingin') === true && g.flag('dimas_beri_kunci') === true && g.flag('dimas_dingin') !== true && g.state.time === '05.41'`), 'Percaya Dimas: Bu Ratna dingin, Dimas memberi kunci, pukul 05.41');
    }
    check(await game(`g.state.casebook.entries.some((e) => e.id === 'note:note_percaya_${PERCAYA}')`), 'Catatan keputusan Bab 4 masuk ke Catatan Kasus');
    await hotspot('h_resepsionis');
    check(await game(`g.dialogue === null && g.log.at(-1).text.length > 20`), 'Dimas memperlakukan Nara berbeda setelah keputusan');
    await shot('74-setelah-keputusan-bab4');

    // Linimasa Bab 4: sebelas peristiwa
    check(await game(`g.flag('tuntas_bab4') !== true && g.objective()?.id === 'o_linimasa'`), 'Tujuan terakhir Bab 4: susun linimasa');
    await key('c');
    await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus untuk linimasa Bab 4');
    await click('.tab', 'Linimasa');
    await waitFor(`document.querySelector('.tl-status')`, 'tab Linimasa Bab 4');
    check(await evalJs(`document.querySelectorAll('ul.tl-list .tl-item').length === 3 && document.querySelectorAll('ol.tl-list .tl-item').length === 8`), 'Linimasa Bab 4: tiga peristiwa baru menunggu, delapan peristiwa lama sudah tersusun');
    await clickTl('tambah', 'menelepon polisi');
    await clickTl('tambah', 'Dimas mengirim surat');
    await clickTl('tambah', 'Pak Arya Wijayakusuma meninggal');
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('keliru')`), 'Tiga peristiwa baru di ujung membuat urutan keliru', await evalJs(`document.querySelector('.tl-status').textContent`));
    check(await game(`g.flag('tuntas_bab4') !== true`), 'Susunan lengkap tetapi keliru tidak menuntaskan Bab 4');
    await shot('75-linimasa-bab4-keliru');
    for (let i = 0; i < 6; i++) await clickTl('naik', 'menelepon polisi');
    for (let i = 0; i < 3; i++) await clickTl('naik', 'Dimas mengirim surat');
    for (let i = 0; i < 2; i++) await clickTl('naik', 'Pak Arya Wijayakusuma meninggal');
    await evalJs(`(() => { const e = ${tlButton('naik', 'Pak Arya Wijayakusuma meninggal')}; e.focus(); })()`);
    check((await evalJs(`document.activeElement?.dataset?.act`)) === 'naik', 'Tombol Naik bisa menerima fokus keyboard');
    await enter();
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Enter pada tombol Naik menuntaskan urutan sebelas peristiwa (status: masuk akal)', await evalJs(`document.querySelector('.tl-status').textContent`));
    check(await game(`g.flag('tuntas_bab4') === true`), 'Keputusan diambil, surat terverifikasi, laporan terbongkar, linimasa berurutan: Bab 4 tuntas');
    await shot('76-linimasa-bab4-benar');

    // Kartu akhir Bab 4: Bab 5 sudah bisa dimainkan
    check(!(await evalJs(`document.querySelector('#end-title')?.closest('dialog')?.open`)), 'Kartu akhir menunggu sampai Catatan Kasus ditutup');
    await key('Escape');
    await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir Bab 4', 6000);
    check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir potongan Bab 4'`), 'Kartu "Akhir potongan Bab 4" tampil');
    check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('Dua orang bercerita tentang malam yang sama') && document.querySelector('dialog[open]').textContent.includes('Bab 5: Malam Ketujuh sudah bisa dimainkan')`), 'Kartu akhir Bab 4 memuat penutup bab dan menyebut Bab 5 sudah bisa dimainkan');
    check(await evalJs(`document.querySelector('dialog[open] .btn-primary')?.textContent === 'Lanjut ke Bab 5' && !document.querySelector('dialog[open]').textContent.includes('belum bisa dimainkan')`), 'Kartu akhir Bab 4 menawarkan "Lanjut ke Bab 5" sebagai tombol utama');
    await shot('77-akhir-bab4');
    await evalJs(`window.__events.length = 0`);
    await click('dialog[open] .btn-primary', 'Lanjut ke Bab 5');
    }

    // ===== 10l. Bab 5: Malam Ketujuh =====
    if (!DARI_BAB6 && !DARI_BAB6B) {
    await waitFor(`window.__k307.game.state.chapter === 5`, 'Bab 5 dimulai');
    const jalur = (await game(`g.flag('keputusan_percaya')`)) === 'dimas' ? 'dimas' : 'ratna';
    const keputusanBima = CARI_REKAMAN ? 'cari_rekaman' : 'bawa_naik';
    const dimasBab1 = (await game(`g.flag('keputusan_dimas')`)) === 'ancam' ? 'ancam' : 'sabar';
    console.log(`Rute Bab 5: percaya ${jalur}, Dimas ${dimasBab1} (Bab 1), keputusan ${keputusanBima}`);
    check((await room()) === 'Lobi Hotel Aruna' && (await game(`g.state.time`)) === '05.52', 'Lanjut ke Bab 5 membawa Nara ke lobi pukul 05.52');
    check(await evalJs(`document.querySelector('.hud-chapter').textContent === 'Bab 5: Malam Ketujuh'`), 'HUD menampilkan "Bab 5: Malam Ketujuh"');
    check(await evalJs(`!${el('.hud-actions .hud-btn', 'Lanjut ke Bab')}`), 'Tombol Lanjut hilang setelah Bab 5 dimulai');
    check((await game(`window.__k307.director.snapshot().chapter`)) === 5, 'Direktur audio berpindah ke ambience Bab 5');
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Lift berhenti'))`, 'lift berhenti', 8000);
    await waitFor(`window.__events.filter((e) => e.t === 'audio:played' && e.p.cue === 'kunci_berputar' && e.p.played === true).length >= 2`, 'pintu depan dikunci dua putaran', 12000);
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'lift_jauh' && e.p.played === true)`), 'Lift berhenti di lantai yang tidak ada (suara yang tidak pernah dijelaskan) benar-benar dimainkan');
    await waitFor(`window.__k307.game.busy === false`, 'pembuka Bab 5 selesai', 20000);
    check(await game(`g.flag('bab5_dimulai') === true && g.objective()?.id === 'o_pintu_depan' && g.roomView().artState.dark === true && g.roomView().artState.frontDoor === true`), 'Pembuka selesai: lobi gelap, pintu depan bergembok dari luar, tujuan pertama menunjuk pintu depan');
    check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('pintu depan')`), 'Tujuan HUD Bab 5 menyebut pintu depan', await evalJs(`document.querySelector('.hud-objective').textContent`));
    await shot('80-bab5-lobi-gelap');

    // Lobi gelap: pintu depan, lift, Dimas
    await hotspot('h_pintu_depan');
    check(await game(`g.flag('pintu_depan_dicoba') === true && g.log.some((l) => l.text.includes('digembok dari luar')) && g.state.casebook.entries.some((e) => e.id === 'note:note_pintu_depan')`), 'Pintu depan tidak bisa dibuka: rantai di sisi luar, catatan masuk');
    check(await game(`g.objective()?.id === 'o_gembok'`), 'Kunci cadangan Bima sudah dipegang (Bab 4): tujuan langsung menunjuk dua gembok pintu besi');
    await hotspot('h_lift');
    check(await game(`g.log.at(-1).text.includes('Tidak ada lantai di bawah lobi') || g.log.some((l) => l.text.includes('Tidak ada lantai di bawah lobi'))`), 'Lift: logam dingin bergetar, tidak ada lantai di bawah lobi');
    await hotspot('h_resepsionis');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Dimas Bab 5');
    check(await game(`g.dialogueView()?.id === 'dimas_bab5'`), 'Meja resepsi membuka dialog Dimas Bab 5');
    await playDialogue(['Tidak apa-apa']);
    await shot('81-dimas-bab5');

    // Tangga servis: Pak Hadi
    await hotspot('h_tangga');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga servis Bab 5');
    await hotspot('h_hadi');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Pak Hadi Bab 5');
    check(await game(`g.dialogueView()?.id === 'hadi_bab5'`), 'Pak Hadi membuka dialog Bab 5');
    await playDialogue(['Pintu bawah itu ada dua gembok', 'Saya menemukan kunci tua', 'Tidak apa-apa']);
    check(await game(`g.flag('hadi_ditanya_kunci') === true`), 'Pak Hadi ditanya soal kunci tua, jawabannya tidak menjawab keputusan 2');

    // Kamar 307 terasa kosong dan dingin
    await hotspot('h_ke_lorong');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong lantai 3 Bab 5');
    await hotspot('h_pintu_307');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Kamar 307'`, 'kamar 307 Bab 5');
    check(await game(`g.roomView().artState.cold === true && g.flag('intro_kamar_bab5') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_kamar_kosong')`), 'Kamar 307 terasa kosong dan dingin: tidak ada ketukan, tidak ada mesin ketik (perubahan nyata)');
    await shot('82-kamar-dingin');
    await hotspot('h_pintu_keluar');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong lagi');
    await hotspot('h_turun');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga lagi');

    // Kantor Bu Ratna
    await hotspot('h_pintu_kantor');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Kantor Pengelola'`, 'kantor Bab 5');
    if (jalur === 'ratna') {
      check(await evalJs(`document.querySelector('[data-id="h_ratna"]') === null`) && (await game(`g.flag('kantor_kosong_dilihat') === true`)), 'Jalur Bu Ratna: kantornya kosong, lampu meja menyala, ia menunggu di pintu besi');
    } else {
      check(await evalJs(`document.querySelector('[data-id="h_ratna"]') !== null`), 'Jalur Dimas: Bu Ratna dingin tetapi tetap di kantornya');
    }
    await shot('83-kantor-bab5');
    await hotspot('h_keluar_kantor');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga sebelum pintu besi');

    // Pintu besi GUDANG: dua gembok
    await hotspot('h_pintu_bawah');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Pintu Besi GUDANG'`, 'pintu besi');
    check(await game(`g.flag('intro_pintu_bawah') === true && g.flag('tahu_pintu_bawah') === true`), 'Pintu besi dari dekat: dua gembok, bukan satu');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === (jalur === 'ratna' ? 5 : 4), `Pintu besi punya ${jalur === 'ratna' ? 5 : 4} hotspot`);
    await shot('84-pintu-besi');
    await hotspot('h_buka_pintu');
    check(await game(`g.flag('pintu_bawah_terbuka') !== true`), 'Pintu besi dua kali dikunci: ditarik tidak mau terbuka');
    await hotspot('h_gembok_tua');
    check(await game(`g.flag('gembok_tua_terbuka') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_dua_gembok')`), 'Gembok tua terbuka dengan kunci cadangan Bima (berbenang merah)');
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Gembok terbuka dengan satu klik berat'))`), 'Gembok tua terbuka dengan satu klik berat (teks suara tampil)');
    await hotspot('h_buka_pintu');
    check(await game(`g.flag('pintu_bawah_terbuka') !== true`), 'Satu gembok saja tidak cukup untuk membuka pintu besi');
    if (jalur === 'ratna') {
      await hotspot('h_gembok_baru');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Bu Ratna di pintu besi');
      check(await game(`g.dialogueView()?.id === 'ratna_buka_pintu'`), 'Jalur Bu Ratna: gembok baru membuka dialog, ia membawa kunci induk');
      await playDialogue(['Mengapa gembok baru', 'tolong buka gembok barunya']);
      check(await game(`g.flag('gembok_baru_terbuka') === true && g.flag('ratna_ikut') === true`), 'Bu Ratna membuka gembok baru dan ikut turun sampai lorong');
    } else {
      const jamDimas = [];
      for (let i = 0; i < 3; i++) {
        await hotspot('h_gembok_baru');
        jamDimas.push(await game(`g.state.time`));
      }
      check(jamDimas.join() === '06.04,06.11,06.17' && (await game(`g.flag('gembok_baru_terbuka') === true && g.flag('ratna_ikut') !== true`)), 'Jalur Dimas: tiga percobaan dengan salinan kunci kakeknya, waktu berjalan, tanpa pendamping', jamDimas);
    }
    await shot('85-gembok-terbuka');

    // Turun: keheningan tiga detik, lalu napas berat di belakang
    await evalJs(`window.__events.length = 0`);
    await hotspot('h_buka_pintu');
    await waitFor(`window.__k307.game.busy === true`, 'turun ke bawah berjalan');
    await waitFor(`window.__events.some((e) => e.t === 'audio:silence' && e.p.phase === 'start')`, 'keheningan sebelum pintu bawah', 6000);
    const hening5 = await evalJs(`window.__events.find((e) => e.t === 'audio:silence' && e.p.phase === 'start')?.p`);
    check(hening5 && hening5.ms >= 2900 && hening5.ms <= 3100, 'Keheningan mendadak tiga detik sebelum pintu bawah', hening5);
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Bawah'`, 'lorong bawah', 12000);
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Napas berat'))`, 'napas berat di belakang', 8000);
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'napas_berat' && e.p.played === true)`), 'Napas berat di belakang Nara (peristiwa dari brief) benar-benar dimainkan');
    await waitFor(`window.__k307.game.busy === false`, 'turun selesai', 12000);
    check(await game(`g.flag('masuk_lorong_bawah') === true && g.objective()?.id === 'o_sel' && g.state.time === '${jalur === 'ratna' ? '06.05' : '06.19'}'`), `Di lorong bawah, pukul ${jalur === 'ratna' ? '06.05' : '06.19'}, tujuan: cari sel ketujuh`);
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === (jalur === 'ratna' ? 7 : 6), `Lorong bawah punya ${jalur === 'ratna' ? 7 : 6} hotspot`);
    await shot('86-lorong-bawah');

    // Lorong: papan SELESAI, ceruk
    await hotspot('h_papan_selesai');
    check(await game(`g.state.evidence.found.includes('ev_daftar_selesai') && g.flag('papan_dilihat') === true`), 'Papan di ujung lorong: enam nama bercap SELESAI, satu tidak (bukti)');
    await hotspot('h_ceruk_a');
    await hotspot('h_ceruk_b');
    check(await game(`g.state.evidence.found.includes('ev_catatan_perawat') && g.state.casebook.entries.some((e) => e.id === 'note:note_ceruk')`), 'Ceruk menyimpan barang enam tamu, tanpa kekerasan (restraint)');
    await shot('87-ceruk');

    // Arsip bawah: bahan opsional (buku besar, foto, telepon)
    await hotspot('h_pintu_arsip');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Ruang Arsip Bawah'`, 'arsip bawah');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 5, 'Arsip bawah punya 5 hotspot');
    await hotspot('h_buku_besar');
    await hotspot('h_kotak_foto');
    await hotspot('h_telepon_dinding');
    await hotspot('h_lemari_tape');
    check(await game(`g.state.evidence.found.includes('ev_buku_besar') && g.state.evidence.found.includes('ev_bekas_luka') && g.flag('tahu_kusnadi_kurir') === true && g.flag('telepon_bawah_dicoba') === true && !g.state.evidence.found.includes('ev_kaset_m5_rusak')`), 'Buku besar dan foto pegawai diambil, telepon bertanda 3 berbunyi putus, laci kelima terkunci');
    await shot('88-arsip-bawah');
    await hotspot('h_keluar_arsip');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Bawah'`, 'lorong lagi');

    // Pintu sel ketujuh: teka-teki pelat
    await hotspot('h_pintu_sel');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Pintu Sel Ketujuh'`, 'pintu sel');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 9, 'Pintu sel punya 9 hotspot: tujuh pelat, periksa, mundur');
    check(await evalJs(`[...document.querySelectorAll('.hotspot[data-id^="h_pelat_"]')].length === 7 && [...document.querySelectorAll('.hotspot[data-id^="h_pelat_"]')].every((b) => /^Pelat nama: .+, [0-9]{4}$/.test(b.getAttribute('aria-label')))`), 'Tujuh pelat berupa tombol asli berlabel nama dan tahun untuk pembaca layar');
    await shot('89-pintu-sel');
    await evalJs(`window.__events.length = 0`);
    await hotspot('h_pelat_hendra');
    check(await game(`g.flag('ps_salah') === 1 && g.flag('sel_terbuka') !== true`), 'Pelat yang salah: tidak membuka apa-apa');
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'pita_stop' && e.p.played === true)`), 'Pelat salah memainkan bunyi buntu');
    for (let i = 0; i < 3; i++) await hotspot('h_periksa_pelat');
    check(await game(`g.flag('ps_petunjuk') === 3 && g.log.at(-1).text.includes('Gunawan Setiadi')`), 'Petunjuk bertingkat: samar, lebih jelas, lalu jawaban, tanpa mengubah kemajuan');

    // Simpan dan muat ulang di tengah teka-teki
    await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
    await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul untuk muat ulang di tengah teka-teki');
    await tekanJudul('.title-menu .btn', 'Lanjutkan');
    await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan di tengah teka-teki');
    await installEvents();
    check((await room()) === 'Pintu Sel Ketujuh' && (await game(`g.flag('ps_salah') === 1 && g.flag('ps_petunjuk') === 3 && g.flag('sel_terbuka') !== true && g.flag('papan_dilihat') === true`)), 'Muat ulang di tengah teka-teki: ruangan, salah, petunjuk, dan papan yang sudah dibaca tetap sama');
    await hotspot('h_pelat_surya');
    check(await game(`g.flag('ps_salah') === 2`), 'Teka-teki berlanjut setelah dimuat ulang');

    // Jawaban benar lewat keyboard
    await evalJs(`document.querySelector('[data-id="h_pelat_gunawan"]').focus()`);
    check((await evalJs(`document.activeElement?.dataset?.id`)) === 'h_pelat_gunawan', 'Pelat menerima fokus keyboard');
    await evalJs(`window.__events.length = 0`);
    await enter();
    await waitFor(`window.__k307.game.busy === true`, 'sel dibuka');
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Palang besi'))`, 'teks suara palang besi', 5000);
    await waitFor(`document.querySelector('.stage-title').textContent === 'Sel Ketujuh'`, 'sel ketujuh', 8000);
    await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Telepon berdering satu kali'))`, 'telepon berdering satu kali', 8000);
    check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'telepon_sekali' && e.p.played === true)`), 'Telepon berdering satu kali saat Nara menemukan Bima (peristiwa dari brief) benar-benar dimainkan');
    await waitFor(`window.__k307.game.busy === false`, 'sel selesai dibuka', 10000);
    check(await game(`g.flag('sel_terbuka') === true && g.flag('bima_ditemukan') === true && g.objective()?.id === 'o_bicara'`), 'Nama yang belum bercap SELESAI membuka sel: Bima ditemukan hidup');
    check((await evalJs(`document.querySelectorAll('.hotspot').length`)) === 6, 'Sel ketujuh punya 6 hotspot');
    await shot('90-sel-bima');

    // Barang di sel, lalu bicara dengan Bima
    await hotspot('h_nampan');
    await hotspot('h_goresan');
    await hotspot('h_barang_gunawan');
    await hotspot('h_pintu_belakang_sel');
    check(await game(`g.flag('nampan_dilihat') === true`), 'Nampan makanan masih hangat (seseorang membawanya dari arah lain)');
    await hotspot('h_bima');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Bima');
    check(await game(`g.dialogueView()?.id === 'bima_bab5'`), 'Bima membuka dialog Bab 5');
    await shot('91-dialog-bima');
    await playDialogue(['Kenapa kamu', 'Tunjukkan pesan', 'Tehnya', 'Ada apa lagi', 'Aku akan kembali sebentar']);
    check(await game(`g.log.length > 0 && g.flag('bima_bicara') === true && g.state.evidence.found.includes('ev_pesan_bima') && g.state.evidence.found.includes('ev_riwayat_nara') && g.state.evidence.found.includes('ev_kesaksian_bima')`), 'Bima: "Aku datang karena kamu yang memintaku", pesan, riwayat ponsel, dan kesaksian masuk sebagai bukti');
    check(await game(`g.state.evidence.status.ev_pesan_bima === 'tidak_stabil' && g.state.evidence.status.ev_kesaksian_bima === 'terkontaminasi'`), 'Pesan masih tampak biasa (Tidak stabil), kesaksian Bima Terkontaminasi');
    check(await game(`g.objective()?.id === 'o_bandingkan'`), 'Tujuan berikutnya: bandingkan pesan dengan riwayat ponsel');

    // Membandingkan bukti Bab 5
    await key('b');
    await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti Bab 5');
    await compareUi('Pesan di Ponsel Bima', 'Riwayat Pesan dan Panggilan', 'contradicts');
    check(await game(`g.state.evidence.status.ev_pesan_bima === 'palsu'`), 'Pesan "dari Nara" Palsu setelah dibandingkan dengan riwayat ponsel Nara (Twist 2: ia tidak pernah mengirimnya)');
    await compareUi('Papan Daftar Rekaman Selesai', 'Buku Tamu Hotel Aruna', 'supports');
    check(await game(`g.state.evidence.status.ev_daftar_selesai === 'tidak_stabil'`), 'Satu pendukung belum cukup: papan daftar masih Tidak stabil');
    await compareUi('Papan Daftar Rekaman Selesai', 'Pelat Tujuh Nama', 'supports');
    check(await game(`g.state.evidence.status.ev_daftar_selesai === 'terverifikasi'`), 'Papan daftar Terverifikasi lewat dua sumber terpisah (buku tamu dan pelat nama)');
    await compareUi('Buku Besar Pak Arya', 'Buku Tamu Hotel Aruna', 'supports');
    await compareUi('Buku Besar Pak Arya', 'Pelat Tujuh Nama', 'supports');
    await compareUi('Buku Catatan Sulastri', 'Buku Besar Pak Arya', 'supports');
    await compareUi('Buku Catatan Sulastri', 'Buku Tamu Hotel Aruna', 'supports');
    await compareUi('Foto Pegawai Ratna 2003', 'Buku Catatan Sulastri', 'supports');
    await compareUi('Foto Pegawai Ratna 2003', 'Buku Besar Pak Arya', 'supports');
    await compareUi('Buku Besar Pak Arya', 'Tulisan Tangan Bu Ratna', 'supports');
    await compareUi('Tulisan Tangan Bu Ratna', 'Buku Catatan Maya', 'supports');
    check(await game(`['ev_buku_besar', 'ev_catatan_perawat', 'ev_bekas_luka', 'ev_tulisan_ratna'].every((id) => g.state.evidence.status[id] === 'terverifikasi')`), 'Buku besar, catatan perawat, foto sebelum luka, dan tulisan Bu Ratna Terverifikasi lewat sumber yang berbeda');
    check(await game(`!g.log.some((l) => /Ratna adalah Maya|Maya menyamar/.test(l.text)) && !g.state.casebook.entries.some((e) => /Ratna adalah Maya|Maya menyamar/.test(e.text))`), 'Tidak ada yang menyatakan Bu Ratna adalah Maya: bukti hanya bahan');
    await shot('92-bukti-bab5');
    await key('Escape');
    await sleep(150);
    check(await game(`g.objective()?.id === 'o_putuskan' && g.flag('tuntas_bab5') !== true`), 'Tujuan berikutnya: putuskan di sel');

    // Keputusan: bawa naik atau cari rekaman
    await hotspot('h_bima');
    await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog keputusan Bima');
    await playDialogue(['harus memutuskan', keputusanBima === 'bawa_naik' ? 'Kita naik' : 'Berikan kuncinya']);
    check(await game(`g.flag('keputusan_bima') === '${keputusanBima}'`), `Keputusan Bab 5 diambil: ${keputusanBima}`);
    await waitFor(`window.__k307.game.busy === true`, 'akibat keputusan Bab 5 berjalan');
    await waitFor(`window.__k307.game.busy === false`, 'akibat keputusan Bab 5 selesai', 25000);
    if (keputusanBima === 'bawa_naik') {
      check(await game(`g.flag('bima_naik') === true && g.state.roomId === 'lobi' && g.state.time === '${jalur === 'ratna' ? '06.31' : '06.46'}' && g.flag('punya_kunci_laci') !== true`), `Bima dibawa naik ke lobi pukul ${jalur === 'ratna' ? '06.31' : '06.46'}, kunci laci kelima tetap pada Bima`);
      check(await game(`g.log.some((l) => l.text.includes('Pak Hadi sudah berdiri di anak tangga teratas'))`), 'Pak Hadi menahan pintu di atas tangga tanpa bertanya apa pun (hanya petunjuk)');
      await shot('93-bima-di-lobi');
      await hotspot('h_bima_lobi');
      await waitFor(`!document.querySelector('.dialogue').hidden`, 'dialog Bima di lobi');
      await playDialogue(['Sekarang kamu bisa bilang', 'Kunci laci kelima', 'Istirahatlah']);
      check(await game(`g.dialogue === null`), 'Bima di lobi: masih menolak menjelaskan sebelum pintu depan terbuka, kunci laci tetap di lehernya');
    } else {
      check(await game(`g.flag('punya_kunci_laci') === true && g.flag('bima_naik') !== true`), 'Kunci laci kelima kini di tangan Nara, Bima menunggu di sel');
      await hotspot('h_keluar_sel');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Bawah'`, 'lorong untuk rekaman');
      await hotspot('h_pintu_arsip');
      await waitFor(`document.querySelector('.stage-title').textContent === 'Ruang Arsip Bawah'`, 'arsip untuk rekaman');
      await evalJs(`window.__events.length = 0`);
      await hotspot('h_lemari_tape');
      check(await game(`g.flag('m5_diambil') === true && g.state.evidence.found.includes('ev_kaset_m5_rusak')`), 'Laci kelima dibuka: kaset M.W. 5 salinan yang rusak diambil (tidak diputar, tidak ada dek di sini)');
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Langkah pelan menjauh'))`, 'Bima dibawa pergi', 8000);
      await waitFor(`window.__k307.game.busy === true || window.__k307.game.flag('bima_hilang') === true`, 'urutan Bima dibawa pergi');
      await waitFor(`window.__k307.game.busy === false`, 'urutan Bima dibawa pergi selesai', 15000);
      check(await game(`g.flag('bima_hilang') === true && g.state.roomId === 'sel_bima' && g.state.time === '${jalur === 'ratna' ? '06.40' : '06.54'}'`), `Kembali ke sel pukul ${jalur === 'ratna' ? '06.40' : '06.54'}: Bima sudah tidak ada`);
      check(await game(`g.roomView().hotspots.every((h) => h.id !== 'h_bima') && g.roomView().artState.backDoorAjar === true`), 'Sel kosong dan pintu logam kecil di dinding belakang terbuka sedikit (nasib Bima tidak dipastikan)');
      await shot('93-bima-hilang');
      await hotspot('h_pintu_belakang_sel');
      check(await game(`g.flag('tahu_poros_belakang') === true`), 'Poros sempit mengarah ke dinding Kamar 307, tertutup dari atas');
    }

    // Linimasa Bab 5: lima belas peristiwa
    check(await game(`g.flag('tuntas_bab5') !== true && g.objective()?.id === 'o_linimasa'`), 'Tujuan terakhir Bab 5: susun linimasa');
    await key('c');
    await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus untuk linimasa Bab 5');
    await click('.tab', 'Linimasa');
    await waitFor(`document.querySelector('.tl-status')`, 'tab Linimasa Bab 5');
    check(await evalJs(`document.querySelectorAll('ul.tl-list .tl-item').length === 4 && document.querySelectorAll('ol.tl-list .tl-item').length === 11`), 'Linimasa Bab 5: empat peristiwa baru menunggu, sebelas peristiwa lama sudah tersusun', await evalJs(`[document.querySelectorAll('ul.tl-list .tl-item').length, document.querySelectorAll('ol.tl-list .tl-item').length]`));
    await clickTl('tambah', 'Buku besar mencatat biaya pemakaman');
    await clickTl('tambah', 'Bima menerima pesan dari nomor lama');
    await clickTl('tambah', 'Bima meminum teh sambutan');
    await clickTl('tambah', 'Dua orang membawa Bima turun');
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('keliru')`), 'Empat peristiwa baru di ujung membuat urutan keliru', await evalJs(`document.querySelector('.tl-status').textContent`));
    check(await game(`g.flag('tuntas_bab5') !== true`), 'Susunan lengkap tetapi keliru tidak menuntaskan Bab 5');
    await shot('94-linimasa-bab5-keliru');
    for (let i = 0; i < 8; i++) await clickTl('naik', 'Buku besar mencatat biaya pemakaman');
    for (let i = 0; i < 3; i++) await clickTl('naik', 'Bima menerima pesan dari nomor lama');
    await clickTl('naik', 'Bima meminum teh sambutan');
    await evalJs(`(() => { const e = ${tlButton('naik', 'Bima meminum teh sambutan')}; e.focus(); })()`);
    check((await evalJs(`document.activeElement?.dataset?.act`)) === 'naik', 'Tombol Naik bisa menerima fokus keyboard');
    await enter();
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Enter pada tombol Naik menuntaskan urutan lima belas peristiwa (status: masuk akal)', await evalJs(`document.querySelector('.tl-status').textContent`));
    check(await game(`g.flag('tuntas_bab5') === true`), 'Keputusan diambil, pesan terbongkar palsu, kesaksian dipegang, linimasa berurutan: Bab 5 tuntas');
    await shot('95-linimasa-bab5-benar');

    // Kartu akhir Bab 5: Bab 6 sudah bisa dimainkan, dimulai dari tombol di kartu
    check(!(await evalJs(`document.querySelector('#end-title')?.closest('dialog')?.open`)), 'Kartu akhir menunggu sampai Catatan Kasus ditutup');
    await key('Escape');
    await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir Bab 5', 6000);
    check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir potongan Bab 5'`), 'Kartu "Akhir potongan Bab 5" tampil');
    check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('pintu depan terkunci dari luar') && document.querySelector('dialog[open]').textContent.includes('Bab 6: Check-out sudah bisa dimainkan')`), 'Kartu akhir Bab 5 memuat penutup bab dan menyebut Bab 6 sudah bisa dimainkan');
    check(await evalJs(`document.querySelector('dialog[open] .btn-primary')?.textContent === 'Lanjut ke Bab 6' && !document.querySelector('dialog[open]').textContent.includes('belum bisa dimainkan')`), 'Kartu akhir Bab 5 menawarkan "Lanjut ke Bab 6" sebagai tombol utama');
    await shot('96-akhir-bab5');
    await evalJs(`window.__events.length = 0`);
    await click('dialog[open] .btn-primary', 'Lanjut ke Bab 6');
    }

    if (!DARI_BAB6B) {
    // ===== 10m. Bab 6: Check-out (Tahap A) =====
    await waitFor(`window.__k307.game.state.chapter === 6`, 'Bab 6 dimulai');
    const naik6 = await game(`g.flag('bima_naik') === true`);
    const salin6 = (await game(`g.flag('keputusan_salinan')`)) === 'salin';
    const ingatan6 = salin6 ? 'cerita' : 'simpan';
    console.log(`Rute Bab 6: Bima ${naik6 ? 'di sofa lobi (dibawa naik)' : 'di balik palka (rekaman diambil lebih dulu)'}, kaset ${salin6 ? 'disalin (asli di tas)' : 'diserahkan (hanya salinan rusak)'}, ingatan ${ingatan6}`);
    check((await room()) === 'Lobi Hotel Aruna' && (await game(`g.state.time`)) === '07.05', 'Lanjut ke Bab 6 membawa Nara ke lobi pukul 07.05');
    check(await evalJs(`document.querySelector('.hud-chapter').textContent === 'Bab 6: Check-out'`), 'HUD menampilkan "Bab 6: Check-out"');
    check(await evalJs(`!${el('.hud-actions .hud-btn', 'Lanjut ke Bab')}`), 'Tombol Lanjut hilang setelah Bab 6 dimulai');
    check((await game(`window.__k307.director.snapshot().chapter`)) === 6, 'Direktur audio berpindah ke ambience Bab 6');
    await waitFor(`window.__k307.game.busy === false`, 'pembuka Bab 6 selesai', 25000);
    check(await game(`g.flag('bab6_dimulai') === true && g.objective()?.id === 'o_bima'`), 'Pembuka selesai: tujuan pertama menunjuk Bima');
    check(await game(`g.roomView().artState.receptionist === false && g.roomView().artState.clock === '03.13' && g.roomView().artState.clockSweep === undefined`), 'Lobi pagi: Dimas pergi, jam dinding masih berhenti di 03.13');
    check(await evalJs(`document.querySelector('.stage-art svg .clock-sweep') === null`), 'Gambar lobi belum memuat jarum detik jam');
    await shot('100-bab6-lobi');
    await hotspot('h_resepsionis');
    check(await game(`g.dialogue === null && g.log.some((l) => l.text.includes('pergi mencari cara membuka pintu depan dari luar')) && g.state.casebook.entries.some((e) => e.id === 'note:note_dimas_pergi')`), 'Meja resepsi kosong: catatan Dimas terbaca, tidak ada dialog');

    // Berjalan lewat hotspot sungguhan: rute terpendek dari data ruangan, direncanakan ulang dari ruangan tempat Nara berada.
    const TEPI = new Map();
    const kumpulTepi = (o, dari, hs) => {
      if (Array.isArray(o)) return o.forEach((x) => kumpulTepi(x, dari, hs));
      if (!o || typeof o !== 'object') return;
      if (typeof o.goto === 'string' && !('lines' in o) && !('options' in o)) {
        if (!TEPI.has(dari)) TEPI.set(dari, []);
        TEPI.get(dari).push({ dari, hs, ke: o.goto });
      }
      for (const v of Object.values(o)) kumpulTepi(v, dari, hs);
    };
    for (const [id, r] of Object.entries(content.rooms)) for (const h of r.hotspots || []) kumpulTepi(h.on, id, h.id);
    const diam = () => waitFor(`window.__k307.game.busy === false && window.__k307.game.dialogue === null`, 'adegan selesai', 30000);
    async function pergiKeUi(tujuan) {
      const ditolak = new Set();
      for (let putaran = 0; putaran < 40; putaran++) {
        await diam();
        const awal = await game(`g.state.roomId`);
        if (awal === tujuan) return;
        const antrean = [[awal, null]];
        const lihat = new Set([awal]);
        let langkah = null;
        while (antrean.length && !langkah) {
          const [ruang, pertama] = antrean.shift();
          for (const e of TEPI.get(ruang) || []) {
            if (lihat.has(e.ke) || ditolak.has(`${e.dari}|${e.hs}|${e.ke}`)) continue;
            lihat.add(e.ke);
            const p = pertama || e;
            if (e.ke === tujuan) {
              langkah = p;
              break;
            }
            antrean.push([e.ke, p]);
          }
        }
        if (!langkah) throw new Error(`pergiKeUi(${tujuan}): tidak ada rute dari ${awal}`);
        const ada = await evalJs(`Boolean(document.querySelector('[data-id="${langkah.hs}"].hotspot'))`);
        if (ada) await hotspot(langkah.hs);
        await diam();
        const sekarang = await game(`g.state.roomId`);
        if (!ada || sekarang !== langkah.ke) ditolak.add(`${langkah.dari}|${langkah.hs}|${langkah.ke}`);
      }
      throw new Error(`pergiKeUi(${tujuan}): tidak sampai`);
    }
    const bukaDialog = async (id) => {
      await waitFor(`!document.querySelector('.dialogue').hidden`, `dialog ${id}`);
      check(await game(`g.dialogueView()?.id === '${id}'`), `Dialog ${id} terbuka`);
    };
    const punya = (id) => game(`g.state.evidence.found.includes('${id}')`);
    const statusBukti = (id) => game(`g.state.evidence.status['${id}']`);

    // Bima: di sofa lobi (bawa naik) atau di bawah palka lantai ruang rekam (rekaman diambil lebih dulu).
    if (naik6) {
      await pergiKeUi('lobi');
      check(await game(`g.roomView().artState.bimaSofa === true`), 'Bima duduk di sofa lobi');
      await hotspot('h_bima_lobi');
      await bukaDialog('bima_lobi6');
      if (salin6) {
        await playDialogue(['kamu bisa bilang kenapa', 'Istirahatlah']);
      } else {
        await playDialogue(['kamu bisa bilang kenapa', 'Ayo turun bersama']);
        await waitFor(`window.__k307.game.state.roomId === 'arsip_bawah' && window.__k307.game.busy === false`, 'turun bersama ke arsip bawah', 30000);
        check(await game(`g.flag('punya_kunci_laci') === true && g.state.time === '07.20'`), 'Bima mengajak turun bersama: kunci laci kelima di tangan Nara, pukul 07.20');
        await hotspot('h_lemari_tape');
        await waitFor(`window.__k307.game.state.roomId === 'lobi' && window.__k307.game.busy === false`, 'naik lagi bersama', 30000);
        check((await punya('ev_kaset_m5_rusak')) && (await game(`g.state.time === '07.38' && g.flag('bima_hilang') !== true`)), 'Salinan rusak diambil dari laci kelima, Bima ikut naik lagi dan tidak ada yang menghilang');
      }
    } else {
      await evalJs(`window.__events.length = 0`);
      await pergiKeUi('ruang_rekam');
      await waitFor(`window.__events.some((e) => e.t === 'audio:caption' && e.p.text.includes('Tiga ketukan'))`, 'tiga ketukan dari bawah lantai', 8000);
      check(await game(`g.flag('palka_didengar') === true && g.roomView().artState.hatch === true`), 'Tiga ketukan dari bawah lantai, palka bergembok di lantai ruang rekam');
      await shot('101-palka-ruang-rekam');
      await hotspot('h_palka_lantai');
      await bukaDialog('bima_palka');
      await playDialogue(['kenapa kamu datang', 'membukakan palkanya', 'Aku kembali']);
      check(await game(`g.flag('palka_dicoba') === true && g.flag('bima_hilang') === true && g.flag('bima_naik') !== true`), 'Palka digembok dari atas: Bima bicara dari bawah dan tidak dibebaskan');
    }
    check((await punya('ev_pesan_terakhir_bima')) && (await game(`g.state.casebook.entries.some((e) => e.id === 'note:note_pesan_terakhir')`)), 'Pesan terakhir Bima ("Jangan percaya yang mengaku menyelamatkanmu.") dipegang di kedua jalur');

    // Rekaman terakhir Maya, di meja kerja ruang rekam. Bila ada dua kaset: salinan rusak lebih dulu, lalu yang asli.
    const kaset6 = [];
    if (await punya('ev_kaset_m5_rusak')) kaset6.push('salinan rusak');
    if (salin6) kaset6.push('dari tasmu');
    await pergiKeUi('ruang_rekam');
    for (const k of kaset6) {
      await evalJs(`window.__events.length = 0`);
      await hotspot('h_meja_kerja');
      await bukaDialog('dek_putar');
      await playDialogue([k]);
      await waitFor(`window.__events.some((e) => e.t === 'audio:silence' && e.p.phase === 'start')`, 'keheningan sebelum rekaman terakhir', 8000);
      const hening6 = await evalJs(`window.__events.find((e) => e.t === 'audio:silence' && e.p.phase === 'start')?.p`);
      check(hening6 && hening6.ms >= 2000 && hening6.ms <= 3500, `Keheningan 2 sampai 3,5 detik sebelum rekaman terakhir (${k})`, hening6);
      await waitFor(`window.__k307.game.busy === false`, `rekaman terakhir selesai (${k})`, 60000);
      check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_hadi_rekaman' && e.p.played === true) && window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_maya_rekaman' && e.p.played === true)`), `Bisikan Pak Hadi dan suara Maya di rekaman terakhir benar-benar dimainkan (${k})`);
      if (k === 'salinan rusak') {
        check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_anak' && e.p.played === true)`), 'Salinan rusak: pita terpotong dan suara anak kecil menyambungnya');
        check(await game(`g.flag('twist3_tuduhan') === true && g.flag('twist3_pembebasan') !== true`), 'Twist 3 pada salinan rusak terbaca sebagai tuduhan');
      } else {
        check(await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_arya_rekaman' && e.p.played === true) && !window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_anak')`), 'Kaset asli bersambung ("Bukan salahmu. Pulanglah ke ibumu."), tanpa suara anak');
        check(await game(`g.flag('twist3_pembebasan') === true`), 'Twist 3 pada kaset asli terbaca sebagai pembebasan');
      }
      await shot(`102-rekaman-terakhir-${k === 'dari tasmu' ? 'asli' : 'rusak'}`);
    }
    check(await game(`g.flag('m5_terputar') === true && g.flag('jam_berdetak') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_kaset_diputar')`), 'Rekaman terakhir terputar: catatan masuk dan jam dinding lobi berdetak lagi');
    if (kaset6.length === 2) check(await game(`g.flag('m5_banding') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_dua_kaset')`), 'Mendengar kedua kaset memicu perbandingan dua versi');

    // Keputusan ingatan: menceritakan kepada Bima atau menyimpannya.
    if (naik6) {
      await pergiKeUi('lobi');
      check(await game(`g.roomView().artState.clockSweep === true`), 'Lobi: jarum detik jam dinding bergerak lagi');
      await shot('103-lobi-jam-berdetak');
      await hotspot('h_bima_lobi');
      await bukaDialog('bima_lobi6');
      await playDialogue(['sudah mendengar rekaman terakhir', ingatan6 === 'cerita' ? 'Aku yang membuka pintu' : 'Belum, Bim', 'Istirahatlah']);
    } else {
      await hotspot('h_palka_lantai');
      await bukaDialog('bima_palka');
      await playDialogue(['sudah mendengar rekaman terakhir', ingatan6 === 'cerita' ? 'Aku yang membuka pintu' : 'Belum, Bim', 'Aku kembali']);
    }
    check(await game(`g.flag('keputusan_ingatan') === '${ingatan6}' && g.state.casebook.entries.some((e) => e.id === 'note:${ingatan6 === 'cerita' ? 'note_ingatan_cerita' : 'note_ingatan_simpan'}')`), `Keputusan ingatan diambil: ${ingatan6}`);

    // Pak Hadi mengaku, lalu gerendel pintu servis.
    await pergiKeUi('tangga_servis');
    await hotspot('h_hadi');
    await bukaDialog('hadi_bab6');
    await playDialogue(['sudah mendengar rekaman terakhir', 'Apakah Bu Ratna tahu', 'Tidak apa-apa']);
    check((await game(`g.flag('hadi_mengaku') === true`)) && (await punya('ev_pengakuan_hadi')) && (await punya('ev_ucapan_hadi')), 'Pak Hadi mengaku soal gerendel dan kunci linen, dan satu kali menyebut Bu Ratna "Nona"');
    await shot('104-hadi-mengaku');
    await hotspot('h_ke_lorong');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Lorong Lantai 3'`, 'lorong untuk memeriksa gerendel');
    await hotspot('h_turun');
    await waitFor(`document.querySelector('.stage-title').textContent === 'Tangga Servis'`, 'tangga servis lagi');
    check(await punya('ev_gerendel_servis'), 'Pintu servis lantai 3 diperiksa: gerendel hanya terbuka dari sisi lorong (bukti benda)');

    // Bukti opsional Bab 5 yang melengkapi bukti Ratna-Maya, lalu modem di balik telepon dinding bertanda 3.
    await pergiKeUi('lorong_bawah');
    for (const id of ['h_ceruk_a', 'h_ceruk_b']) if (await evalJs(`Boolean(document.querySelector('[data-id="${id}"].hotspot'))`)) await hotspot(id);
    await pergiKeUi('arsip_bawah');
    for (const id of ['h_buku_besar', 'h_kotak_foto']) if (await evalJs(`Boolean(document.querySelector('[data-id="${id}"].hotspot'))`)) await hotspot(id);
    await hotspot('h_telepon_dinding');
    check((await punya('ev_jalur_tiga')) && (await game(`g.state.casebook.entries.some((e) => e.id === 'note:note_jalur_tiga')`)), 'Modem di balik telepon dinding bertanda 3 ditemukan');
    await shot('105-modem-jalur-tiga');

    // Kaset sapaan malam di ruang utilitas, lalu Bu Ratna.
    await pergiKeUi('ruang_utilitas');
    await evalJs(`window.__events.length = 0`);
    await hotspot('h_dek_pita');
    await bukaDialog('dek_putar');
    await playDialogue(['SAPAAN MALAM']);
    await waitFor(`window.__k307.game.busy === false`, 'kaset sapaan selesai', 30000);
    check((await punya('ev_suara_ratna_sekarang')) && (await evalJs(`window.__events.some((e) => e.t === 'audio:played' && e.p.cue === 'suara_ratna_sekarang' && e.p.played === true)`)), 'Kaset sapaan malam diputar: suara Bu Ratna yang sekarang, bukti suara masuk');
    await pergiKeUi('kantor_ratna');
    await hotspot('h_ratna');
    await bukaDialog('ratna_bab6');
    await playDialogue(['Telepon dinding bertanda 3', 'Tidak apa-apa']);
    check(await game(`g.flag('ratna_mengaku_jalur3') === true && g.state.casebook.entries.some((e) => e.id === 'note:note_ratna_jalur_tiga')`), 'Bu Ratna mengakui jalur 3 ("supaya Ibu pulang") tanpa menyebut alasan terdalamnya');
    check(await evalJs(`!document.body.innerText.includes('Ratna adalah Maya') && !document.body.innerText.includes('Maya masih hidup')`), 'Tidak ada teks di layar yang menyatakan siapa Bu Ratna sebenarnya');
    await shot('106-ratna-jalur-tiga');

    // Panel Bukti: beberapa perbandingan lewat klik sungguhan, sisanya lewat game.compareEvidence.
    const judul = (id) => content.evidence.find((e) => e.id === id).title;
    const tautan = (a, b) => {
      const ea = content.evidence.find((e) => e.id === a);
      const eb = content.evidence.find((e) => e.id === b);
      return ((ea.links || []).find((l) => l.to === b) || (eb.links || []).find((l) => l.to === a) || {}).type;
    };
    await click('.hud-actions .hud-btn', 'Bukti');
    await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'panel Bukti Bab 6');
    check(await evalJs(`[...document.querySelectorAll('.ev-item')].some((i) => i.textContent.includes(${JSON.stringify(judul('ev_pesan_terakhir_bima'))}))`), 'Panel Bukti memuat pesan terakhir Bima');
    await compareUi(judul('ev_gerendel_servis'), judul('ev_pengakuan_hadi'), tautan('ev_gerendel_servis', 'ev_pengakuan_hadi'));
    check(await evalJs(`document.querySelector('.compare-result.type-supports') !== null`), 'Gerendel pintu servis menguatkan pengakuan Pak Hadi (perbandingan lewat klik)');
    if (kaset6.length === 2) {
      await compareUi(judul('ev_rekaman_terakhir_rusak'), judul('ev_rekaman_terakhir_asli'), 'contradicts');
      check((await statusBukti('ev_rekaman_terakhir_rusak')) === 'palsu', 'Salinan rusak dibandingkan dengan kaset asli: terbongkar Palsu (telah disunting)');
      await shot('107-rusak-palsu');
    }
    await key('Escape');
    const heldIds = await game(`g.state.evidence.found`);
    for (const e of content.evidence) {
      for (const l of e.links || []) if (heldIds.includes(e.id) && heldIds.includes(l.to)) await game(`g.compareEvidence('${e.id}', '${l.to}')`);
    }
    check(await game(`${JSON.stringify(BUKTI_INTI)}.every((id) => g.state.evidence.status[id] === 'terverifikasi')`), 'Delapan bukti inti Terverifikasi (bahan Tahap B)', await game(`${JSON.stringify(BUKTI_INTI)}.map((id) => id + ':' + g.state.evidence.status[id])`));
    check(await game(`${JSON.stringify(Object.values(BUKTI_RATNA_MAYA))}.every((id) => g.state.evidence.status[id] === 'terverifikasi')`), 'Kelima bukti Ratna-Maya Terverifikasi (bahan Tahap B)', await game(`${JSON.stringify(Object.values(BUKTI_RATNA_MAYA))}.map((id) => id + ':' + g.state.evidence.status[id])`));
    if (!salin6) check((await statusBukti('ev_rekaman_terakhir_rusak')) === 'terverifikasi', 'Jalur serahkan: salinan rusak lolos sebagai Terverifikasi karena tidak ada pembanding (jebakan yang disengaja)');

    // Linimasa: susun semua peristiwa lewat tombol sungguhan.
    const clickTlId = async (act, id) => {
      const r = await evalJs(`(() => { const e = document.querySelector('.tl-item[data-item="${id}"] [data-act="${act}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
      if (!r) throw new Error(`Tombol linimasa tidak ada: ${act} ${id}`);
      await mouse('mouseMoved', r.x, r.y);
      await mouse('mousePressed', r.x, r.y);
      await mouse('mouseReleased', r.x, r.y);
      await sleep(100);
    };
    await key('c');
    await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus untuk linimasa Bab 6');
    await click('.tab', 'Linimasa');
    await waitFor(`document.querySelector('.tl-status')`, 'tab Linimasa Bab 6');
    const baru6 = await evalJs(`[...document.querySelectorAll('ul.tl-list .tl-item')].map((i) => i.dataset.item)`);
    check(baru6.includes('t_hadi_dipaksa') && baru6.includes('t_nara_membuka_pintu'), 'Dua peristiwa baru Bab 6 menunggu di daftar "Belum ditaruh"', baru6);
    for (const id of baru6) await clickTlId('tambah', id);
    const sasaran = content.timeline.filter((t) => true).sort((a, b) => a.order - b.order).map((t) => t.id);
    for (let i = 0; i < 40; i++) {
      const urut = await evalJs(`[...document.querySelectorAll('ol.tl-list .tl-item')].map((i) => i.dataset.item)`);
      const ideal = sasaran.filter((id) => urut.includes(id));
      const salah = ideal.findIndex((id, k) => urut[k] !== id);
      if (salah < 0) break;
      await clickTlId('naik', ideal[salah]);
      await sleep(30);
    }
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Linimasa Bab 6 tersusun dengan tombol (status: masuk akal)', await evalJs(`document.querySelector('.tl-status').textContent`));
    check(await game(`g.timelineView().total >= 16 && g.timelineView().ordered === true`), 'Linimasa memuat sedikitnya enam belas peristiwa dan berurutan');
    check(await game(`g.flag('tuntas_bab6') !== true && g.objective()?.id === 'o_tuduh'`), 'Tujuan terakhir Bab 6 Tahap A: tuduh seseorang');
    await shot('108-linimasa-bab6');

    // Antarmuka tuduhan di Catatan Kasus: klik, keyboard, ubah tuduhan.
    await click('.tab', 'Pembunuh Maya');
    await waitFor(`document.querySelector('.accusation-form')`, 'form tuduhan');
    const form6 = await evalJs(`(() => { const f = document.querySelector('.accusation-form'); return { radios: f.querySelectorAll('input[type=radio]').length, boxes: f.querySelectorAll('input[type=checkbox]').length, legends: [...f.querySelectorAll('legend')].map((l) => l.textContent), button: f.querySelector('button[type=submit]').textContent, live: f.querySelector('[aria-live]')?.getAttribute('aria-live') }; })()`);
    check(form6.radios === 4 && form6.boxes >= 8 && form6.legends[0] === 'Siapa yang kamu tuduh' && form6.legends[1].startsWith('Bukti yang kamu andalkan (sedikitnya 3)') && form6.button === 'Catat tuduhan' && form6.live === 'polite', 'Form tuduhan: empat tersangka, semua bukti bisa dikutip, tombol "Catat tuduhan", pesan aria-live', form6);
    check(await evalJs(`document.querySelector('.accusation-result') === null && document.querySelector('.accusation').textContent.includes('Kamu belum menuduh siapa pun')`), 'Sebelum menuduh: "Kamu belum menuduh siapa pun."');
    await shot('109-tuduhan-kosong');
    // Tanpa tersangka dan tanpa bukti: ditolak dengan pesan.
    await click('.accusation-form button[type=submit]');
    check(await evalJs(`document.querySelector('.accusation-form .save-msg').textContent === 'Pilih satu tersangka dulu.'`), 'Tuduhan tanpa tersangka ditolak dengan pesan', await evalJs(`document.querySelector('.accusation-form .save-msg').textContent`));
    const pilihTuduh = async (selector) => {
      const r = await evalJs(`(() => { const i = document.querySelector(${JSON.stringify(selector)}); const e = i.closest('label'); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x + 20, y: b.y + b.height / 2, h: b.height }; })()`);
      await mouse('mouseMoved', r.x, r.y);
      await mouse('mousePressed', r.x, r.y);
      await mouse('mouseReleased', r.x, r.y);
      await sleep(80);
      return r.h;
    };
    const tinggiPilihan = [];
    tinggiPilihan.push(await pilihTuduh('.accusation-form input[value="arya"]'));
    check(await evalJs(`document.querySelector('.accusation-form input[value="arya"]').checked`), 'Radio "Pak Arya" bisa dipilih dengan klik');
    await pilihTuduh('.accusation-form input[value="ev_buku_tamu"]');
    // Hanya satu bukti: ditolak.
    await click('.accusation-form button[type=submit]');
    check(await evalJs(`document.querySelector('.accusation-form .save-msg').textContent === 'Pilih sedikitnya 3 bukti yang kamu andalkan.'`), 'Tuduhan dengan satu bukti ditolak: sedikitnya tiga', await evalJs(`document.querySelector('.accusation-form .save-msg').textContent`));
    check(await evalJs(`document.querySelector('.accusation-form input[value="arya"]').checked && document.querySelector('.accusation-form input[value="ev_buku_tamu"]').checked`), 'Pilihan tersangka dan bukti tidak hilang setelah ditolak');
    await pilihTuduh('.accusation-form input[value="ev_pelat_nama"]');
    // Bukti ketiga lewat keyboard: fokus ke kotak centang, tekan Spasi.
    await evalJs(`document.querySelector('.accusation-form input[value="ev_pengakuan_hadi"]').focus()`);
    await key(' ');
    check(await evalJs(`document.querySelector('.accusation-form input[value="ev_pengakuan_hadi"]').checked`), 'Kotak centang bisa dipilih dengan keyboard (Spasi)');
    // Kirim lewat keyboard: fokus ke tombol, tekan Enter.
    await evalJs(`document.querySelector('.accusation-form button[type=submit]').focus()`);
    await enter();
    await waitFor(`document.querySelector('.accusation-result')`, 'hasil tuduhan');
    const hasil6 = await evalJs(`document.querySelector('.accusation-result').textContent`);
    check(hasil6.includes('Tuduhanmu: Pak Arya') && hasil6.includes('Kekuatan:') && !/\b(benar|salah|tepat|keliru)\b/i.test(hasil6), 'Hasil tuduhan menyebut tersangka dan kekuatan, tanpa membocorkan benar atau salahnya', hasil6);
    check(await evalJs(`document.querySelector('.accusation-form button[type=submit]').textContent === 'Ubah tuduhan' && document.querySelector('.accusation-form .save-msg').textContent.startsWith('Tuduhan dicatat: Pak Arya')`), 'Tombol menjadi "Ubah tuduhan" dan pesan aria-live menyebut tuduhan dicatat');
    check(await game(`g.flag('tuduhan_dibuat') === true && g.state.casebook.accusations.length === 1 && g.state.casebook.accusations[0].suspect === 'arya'`), 'Tuduhan tersimpan di casebook.accusations');
    check(await evalJs(`document.activeElement?.type === 'submit' && document.activeElement.closest('.accusation-form') !== null`), 'Fokus kembali ke tombol tuduhan sesudah panel digambar ulang (keyboard tidak kehilangan tempat)');
    await shot('110-tuduhan-dicatat');
    // Mengubah tuduhan: pindah ke Pak Hadi, lalu kembali.
    await pilihTuduh('.accusation-form input[value="hadi"]');
    await click('.accusation-form button[type=submit]');
    check(await evalJs(`document.querySelector('.accusation-result').textContent.includes('Tuduhanmu: Pak Hadi') && document.querySelector('.accusation').textContent.includes('Riwayat tuduhan')`), 'Tuduhan bisa diubah dan riwayat muncul');
    await pilihTuduh('.accusation-form input[value="arya"]');
    await click('.accusation-form button[type=submit]');
    check(await game(`g.state.casebook.accusations.length === 3 && g.state.casebook.accusations.at(-1).suspect === 'arya'`), 'Tuduhan terakhir yang berlaku: Pak Arya (tiga catatan di riwayat)');
    check(await game(`g.flag('tuntas_bab6') === true`), 'Semua tujuan Tahap A terpenuhi: Bab 6 Tahap A tuntas');
    check(await game(`!g.flag('keputusan_akhir') && !g.flag('ending')`), 'Tidak ada keputusan akhir atau ending yang terpasang');

    // Kartu akhir Bab 6: menutup Tahap A dan menawarkan keputusan terakhir di lobi (bukan bab berikutnya).
    check(!(await evalJs(`document.querySelector('#end-title')?.closest('dialog')?.open`)), 'Kartu akhir menunggu sampai Catatan Kasus ditutup');
    await key('Escape');
    // Chrome headless hanya memproses peristiwa "close" dialog pada bingkai gambar berikutnya. Di keadaan Bab 6 tidak ada
    // animasi yang berjalan, jadi bingkai itu dipancing dengan tangkapan layar kecil (peramban sungguhan menggambar terus).
    await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 10 });
    await waitFor(`document.querySelector('#end-title')?.closest('dialog')?.open`, 'kartu akhir Bab 6', 6000);
    check(await evalJs(`document.querySelector('#end-title').textContent === 'Akhir Bab 6'`), 'Kartu "Akhir Bab 6" tampil (bukan lagi potongan)', await evalJs(`document.querySelector('#end-title').textContent`));
    check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('Bu Ratna menunggumu di lobi') && document.querySelector('dialog[open]').textContent.includes('Sesudah itu tuduhan terkunci') && !document.querySelector('dialog[open]').textContent.includes('belum bisa dimainkan')`), 'Kartu akhir menyebut Bu Ratna menunggu dan tuduhan terkunci sesudah menjawab');
    check(await evalJs(`Boolean(${el('dialog[open] .btn-primary', 'Temui Bu Ratna di lobi')}) && !${el('dialog[open] .btn', 'Lanjut ke Bab')} && !/Sekarang kamu tahu|Kebenaran Terbuka|Keadilan Pahit|Hotel Menang/.test(document.body.innerText)`), 'Tombol utama "Temui Bu Ratna di lobi", tidak ada tombol Lanjut ke bab, tidak ada teks ending atau "Sekarang kamu tahu."');
    await shot('111-akhir-bab6');
    await click('dialog[open] .btn', 'Terus menjelajah');
    check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bu Ratna') && Boolean(${el('.hud-actions .hud-btn', 'Temui Bu Ratna di lobi')})`), 'HUD sesudah Tahap A: tujuan menyebut Bu Ratna dan ada tombol "Temui Bu Ratna di lobi"', await evalJs(`document.querySelector('.hud-objective').textContent`));
    check(await game(`g.pendingChapter() === null && g.pendingFinale()?.started === false && g.state.chapter === 6`), 'Tidak ada bab tertunda, keputusan akhir menunggu di lobi');

    }

    // Simpanan akhir Tahap A yang bersih. Pemeriksaan tata letak di bawah memasang flag langsung di state, jadi Tahap B nanti
    // dimainkan dari simpanan ini, bukan dari state yang sudah diubah.
    const simpananTahapA = DARI_BAB6B ? null : await evalJs(`(() => { window.__k307.game.autosave(); return localStorage.getItem('k307:save'); })()`);

    if (!DARI_BAB6B) {
    // ===== 11. Tata letak 360 piksel =====
    await viewport(360, 740);
    await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
    await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul 360');
    check(await evalJs(`document.documentElement.scrollWidth <= window.innerWidth`), 'Layar judul 360 piksel tanpa gulir samping');
    await shot('15-judul-360');
    await tekanJudul('.title-menu .btn', 'Lanjutkan');
    await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan 360');
    const bab6 = await game(`g.state.chapter >= 6`);
    for (const [id, name, prep] of [
      ['lobi', 'Lobi (Bab 5: gelap, pintu depan terkunci dari luar)'],
      ['lorong_3', 'Lorong (memanjang, lampu berkedip)'],
      ['kamar_307', 'Kamar'],
      ['ruang_arsip', 'Ruang arsip'],
      ['pelat_dinding', 'Pelat di dinding (Bab 3)'],
      ['ruang_rekam', 'Ruang rekam (Bab 3)'],
      ['tangga_servis', 'Tangga servis (Bab 4)'],
      ['kantor_ratna', 'Kantor Bu Ratna (Bab 4)'],
      ['gembok_utilitas', 'Gembok sandi (Bab 4)'],
      ['ruang_utilitas', 'Ruang utilitas (Bab 4)'],
      ['lorong_bawah', 'Lorong bawah (Bab 5)'],
      ['arsip_bawah', 'Arsip bawah (Bab 5)'],
      ['pintu_bawah', 'Pintu besi GUDANG (Bab 5, Bu Ratna menunggu)', `delete g.state.flags.ratna_ikut; delete g.state.flags.gembok_tua_terbuka; delete g.state.flags.gembok_baru_terbuka; delete g.state.flags.masuk_lorong_bawah;`],
      ['pintu_sel', 'Pintu sel ketujuh (Bab 5, tujuh pelat)', `delete g.state.flags.sel_terbuka;`],
      ['pintu_sel', 'Pintu sel ketujuh (Bab 5, terbuka)', `g.state.flags.sel_terbuka = true;`],
      ['sel_bima', 'Sel ketujuh (Bab 5, Bima di ranjang)', `delete g.state.flags.bima_naik; delete g.state.flags.bima_hilang;`],
      ['sel_bima', 'Sel ketujuh (Bab 5, kosong)', `g.state.flags.bima_hilang = true;`],
      ...(bab6 ? [
        ['lobi', 'Lobi (Bab 6: Dimas pergi, jam masih berhenti)', `delete g.state.flags.jam_berdetak;`],
        ['lobi', 'Lobi (Bab 6: jarum detik jam bergerak)', `g.state.flags.jam_berdetak = true;`],
        ['ruang_rekam', 'Ruang rekam (Bab 6: palka bergembok di lantai)', `g.state.flags.bima_hilang = true;`],
        ['ruang_rekam', 'Ruang rekam (Bab 6: tanpa palka)', `delete g.state.flags.bima_hilang;`],
        ['tangga_servis', 'Tangga servis (Bab 6: Pak Hadi mengaku)'],
        ['arsip_bawah', 'Arsip bawah (Bab 6: modem jalur 3)'],
        ['kantor_ratna', 'Kantor Bu Ratna (Bab 6)'],
        ['ruang_utilitas', 'Ruang utilitas (Bab 6: kaset sapaan malam)'],
        ['lobi', 'Lobi (Bab 6 Tahap B: Bu Ratna menunggu dengan kunci induk)', `g.state.flags.akhir_dimulai = true;`],
        ['lobi', 'Lobi (Tahap B: pintu terbuka, Kebenaran Terbuka)', `g.state.flags.akhir_pintu = true; g.state.flags.ending = 'kebenaran_terbuka';`],
        ['lobi', 'Lobi (Tahap B: pintu terbuka, Keadilan Pahit)', `g.state.flags.ending = 'keadilan_pahit';`],
        ['lobi', 'Lobi (Tahap B: pintu terbuka, Hotel Menang)', `g.state.flags.ending = 'hotel_menang';`],
        ['lobi', 'Lobi (Tahap B: pintu terbuka, Ending Rahasia)', `g.state.flags.ending = 'rahasia';`],
      ] : []),
    ]) {
      if (prep) await evalJs(`(() => { const g = window.__k307.game; ${prep} })()`);
      await evalJs(`(() => { const g = window.__k307.game; g.goTo(${JSON.stringify(id)}); })()`);
      await sleep(250);
      const layout = await evalJs(`(() => {
        const out = { overflow: document.documentElement.scrollWidth > window.innerWidth, small: [], covered: [] };
        for (const b of document.querySelectorAll('.hotspot')) {
          const r = b.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5) out.small.push(b.dataset.id + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          const owner = hit && hit.closest('.hotspot');
          if (!owner || owner !== b) out.covered.push(b.dataset.id + ' tertutup ' + (owner ? owner.dataset.id : (hit ? hit.className || hit.tagName : 'kosong')));
        }
        out.hud = [...document.querySelectorAll('.hud-actions .btn')].filter((b) => !b.hidden && b.offsetParent !== null).map((b) => Math.round(b.getBoundingClientRect().height));
        return out;
      })()`);
      check(!layout.overflow, `${name} 360 piksel: tanpa gulir samping`);
      check(layout.small.length === 0, `${name} 360 piksel: semua hotspot minimal 44 piksel`, layout.small);
      check(layout.covered.length === 0, `${name} 360 piksel: titik tengah tiap hotspot terjangkau sentuhan`, layout.covered);
      check(layout.hud.every((h) => h >= 44), `${name} 360 piksel: tombol HUD minimal 44 piksel tinggi`, layout.hud);
      await shot(`16-${id}-360`);
    }
    await evalJs(`(() => { const g = window.__k307.game; for (const k of ['akhir_dimulai', 'akhir_pintu', 'ending']) delete g.state.flags[k]; g.goTo('lobi'); })()`);
    await click('.hud-actions .hud-btn', 'Bukti');
    await waitFor(`document.querySelector('dialog[open] #ev-title')`, 'Bukti 360');
    check(await evalJs(`document.documentElement.scrollWidth <= window.innerWidth && document.querySelector('dialog[open]').getBoundingClientRect().width <= window.innerWidth`), 'Panel Bukti 360 piksel muat di layar');
    await shot('17-bukti-360');
    await key('Escape');
    await key('c');
    await waitFor(`document.querySelector('dialog[open] #cb-title')`, 'Catatan Kasus 360');
    await click('.tab', 'Linimasa');
    await waitFor(`document.querySelector('.tl-status')`, 'Linimasa 360');
    const tl360 = await evalJs(`(() => {
      const dlg = document.querySelector('dialog[open]');
      const bs = [...dlg.querySelectorAll('.tl-btn')].filter((b) => b.getClientRects().length);
      const tabs = [...dlg.querySelectorAll('.tab')];
      return {
        overflowPage: document.documentElement.scrollWidth > window.innerWidth,
        overflowDlg: dlg.scrollWidth > dlg.clientWidth + 1,
        buttons: bs.length,
        small: bs.filter((b) => { const r = b.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map((b) => b.getAttribute('aria-label')),
        clipped: bs.filter((b) => { const r = b.getBoundingClientRect(); return r.right > window.innerWidth || r.left < 0; }).length,
        tabsInside: tabs.every((t) => { const r = t.getBoundingClientRect(); return r.right <= window.innerWidth && r.left >= 0; }),
      };
    })()`);
    check(!tl360.overflowPage && !tl360.overflowDlg && tl360.buttons > 0 && tl360.small.length === 0 && tl360.clipped === 0 && tl360.tabsInside, 'Tab Linimasa 360 piksel: tanpa gulir samping, tombol minimal 44 piksel, tab muat', tl360);
    // Sentuh: Naik pada peristiwa kedua menukar dengan yang pertama, lalu Turun mengembalikannya.
    const orderBefore = await evalJs(`[...document.querySelectorAll('ol.tl-list .tl-item')].map((i) => i.dataset.item).join()`);
    await clickTl('naik', 'Hendra Pratama');
    check((await evalJs(`[...document.querySelectorAll('ol.tl-list .tl-item')].map((i) => i.dataset.item).join()`)) !== orderBefore, 'Tombol Naik (sentuh 360 piksel) menukar urutan');
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('keliru')`), 'Status linimasa melaporkan urutan keliru setelah ditukar');
    await clickTl('turun', 'Hendra Pratama');
    check(await evalJs(`document.querySelector('.tl-status').textContent.includes('masuk akal')`), 'Tombol Turun mengembalikan urutan yang benar');
    const hitungTl = () => evalJs(`[document.querySelectorAll('ol.tl-list .tl-item').length, document.querySelectorAll('ul.tl-list .tl-item').length]`);
    const [taruhSebelum, belumSebelum] = await hitungTl();
    await clickTl('lepas', 'Register mencatat');
    const [taruhSesudah, belumSesudah] = await hitungTl();
    check(taruhSesudah === taruhSebelum - 1 && belumSesudah === belumSebelum + 1, 'Tombol Lepas mengembalikan peristiwa ke daftar "Belum ditaruh"', [taruhSebelum, belumSebelum, taruhSesudah, belumSesudah]);
    await clickTl('tambah', 'Register mencatat');
    await shot('33-linimasa-360');
    if (bab6) {
      // Antarmuka tuduhan di 360 piksel: tanpa gulir samping, tiap pilihan dan tombol minimal 44 piksel.
      await click('.tab', 'Pembunuh Maya');
      await waitFor(`document.querySelector('.accusation-form')`, 'form tuduhan 360');
      const acc360 = await evalJs(`(() => {
        const dlg = document.querySelector('dialog[open]');
        const f = dlg.querySelector('.accusation-form');
        const controls = [...f.querySelectorAll('label.choice'), f.querySelector('button[type=submit]')];
        return {
          overflowPage: document.documentElement.scrollWidth > window.innerWidth,
          overflowDlg: dlg.scrollWidth > dlg.clientWidth + 1,
          n: controls.length,
          small: controls.filter((c) => c.getBoundingClientRect().height < 43.5).map((c) => c.textContent.trim().slice(0, 30)),
          clipped: controls.filter((c) => { const r = c.getBoundingClientRect(); return r.right > window.innerWidth + 0.5 || r.left < -0.5; }).length,
          tabsInside: [...dlg.querySelectorAll('.tab')].every((t) => { const r = t.getBoundingClientRect(); return r.right <= window.innerWidth && r.left >= 0; }),
        };
      })()`);
      check(!acc360.overflowPage && !acc360.overflowDlg && acc360.n >= 13 && acc360.small.length === 0 && acc360.clipped === 0 && acc360.tabsInside, 'Form tuduhan 360 piksel: tanpa gulir samping, tiap pilihan dan tombol minimal 44 piksel, tab muat', acc360);
      await shot('34-tuduhan-360');
    }
    await key('Escape');

    }

    // ===== 11b. Bab 6 Tahap B dari awal: dimainkan dari simpanan akhir Tahap A yang bersih, di layar 360 piksel =====
    if (!DARI_BAB6B) {
      await viewport(360, 740);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul sebelum Tahap B');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(simpananTahapA)}); localStorage.removeItem('k307:rewind')`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul dengan simpanan Tahap A');
      await tekanJudul('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan Tahap A');
      await tahapB({ pilih: KEPUTUSAN_UJI, lewati: LEWATI_UJI, ulang: ULANG_UJI, lebar: 360 });
    }

    // ===== 12. Semua resep sintesis menghasilkan bunyi =====
    const synth = await evalJs(`(async () => {
      const { RECIPES } = await import('/audio/synth.js');
      const out = [];
      for (const name of Object.keys(RECIPES)) {
        const ctx = new OfflineAudioContext(2, 22050 * 16, 22050);
        const master = ctx.createGain();
        master.connect(ctx.destination);
        const res = RECIPES[name](ctx, master, 0.1, {});
        const buf = await ctx.startRendering();
        let peak = 0, bad = 0, sum = 0, n = 0;
        for (let c = 0; c < buf.numberOfChannels; c++) {
          const d = buf.getChannelData(c);
          for (let i = 0; i < d.length; i += 1) { const v = d[i]; if (!Number.isFinite(v)) bad++; else { const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; n++; } }
        }
        out.push({ name, dur: Math.round(res.dur * 1000), peak: Number(peak.toFixed(3)), rms: Number(Math.sqrt(sum / n).toFixed(4)), bad });
      }
      return out;
    })()`);
    const silent = synth.filter((s) => s.peak < 0.005 || s.bad > 0 || s.peak > 1.5);
    check(synth.length === 35 && silent.length === 0, `Semua ${synth.length} resep sintesis menghasilkan bunyi (tidak senyap, tanpa NaN, tidak meledak)`, silent);
    await writeFile(join(OUT, 'sintesis.json'), JSON.stringify(synth, null, 1));

    // ===== 13. Ringkasan masalah =====
    check(problems.console.length === 0, 'Tidak ada galat atau peringatan konsol', problems.console);
    check(problems.exceptions.length === 0, 'Tidak ada pengecualian JavaScript', problems.exceptions);
    check(problems.network.length === 0, 'Tidak ada permintaan jaringan ke luar asal yang sama', problems.network);
    check(problems.failed.length === 0, 'Tidak ada permintaan yang gagal atau berstatus 4xx/5xx', problems.failed);
    check(problems.strayText.length === 0, 'Tidak ada teks null, undefined, NaN, atau [object Object] di layar', problems.strayText);
  } catch (e) {
    if (e === SELESAI) {
      /* selesai lebih awal sesuai --solo-rilis */
    } else {
    check(false, 'Skrip uji berhenti karena galat: ' + (e && e.message));
    console.error(e);
    try {
      const targets = await (await fetch(`http://127.0.0.1:${chrome.port}/json/list`)).json();
      console.error('Tab:', targets.map((t) => t.url));
    } catch (err) {
      /* abaikan */
    }
    }
  } finally {
    await cleanup();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} lulus, ${failed.length} gagal. Tangkapan layar: ${OUT}`);
  process.exit(failed.length ? 1 : 0);
}

main();
