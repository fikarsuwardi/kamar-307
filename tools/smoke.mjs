#!/usr/bin/env node
/*
 * Uji asap di peramban sungguhan: Chrome tanpa kepala dengan profil sementara sendiri (bukan profil
 * Chrome siapa pun) dan port debug acak. Server statis kecil dijalankan dari skrip ini. Skrip memainkan
 * potongan Bab 1, Bab 2, dan Bab 3 (sampai kartu akhir Bab 3) lewat klik dan tombol sungguhan, lalu memeriksa:
 *   - tidak ada galat konsol, pengecualian, atau permintaan jaringan keluar
 *   - alur cerita, bukti, catatan kasus, pengaturan, simpan dan muat
 *   - suara benar-benar dibuat (AudioContext berjalan, kunci_berputar dimainkan) dan semua resep
 *     sintesis menghasilkan bunyi (OfflineAudioContext: tidak senyap, tidak NaN)
 *   - tata letak di lebar 360 piksel: tanpa gulir samping, target sentuh minimal 44 piksel, tiap hotspot terjangkau,
 *     termasuk ruang arsip, lorong yang memanjang, dan tab Linimasa
 *   - Bab 2: rekaman dengan suara berganti, keheningan, keputusan pemain, lewati adegan, linimasa disusun dengan klik dan keyboard
 *   - Bab 3: teka-teki pelat dengan klik dan keyboard (salah, petunjuk, benar), dinding terbuka, ruang rekam, mesin ketik,
 *     Bu Ratna, keputusan simpan atau serahkan, perbandingan bukti, linimasa, kartu akhir Bab 3
 *
 * Pakai:  node tools/smoke.mjs            (butuh Google Chrome; lokasi lain: CHROME=/path/ke/chrome)
 *         node tools/smoke.mjs --dari bab3                  mulai dari simpanan sungguhan akhir Bab 2 (test/fixtures), lewati Bab 1 dan 2
 *         node tools/smoke.mjs --dari bab3 --biarkan        memakai simpanan akhir Bab 2 jalur "biarkan" (bawaan: "hentikan")
 *         node tools/smoke.mjs --serahkan                   di Bab 3 menyerahkan isi ruang rekam ke Bu Ratna (bawaan: menyimpan dan menyalin)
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

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, '.scratch', 'smoke');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };

// Mode: --dari bab3 memuat simpanan sungguhan akhir Bab 2 dan langsung masuk Bab 3.
const argv = process.argv.slice(2);
const DARI_BAB3 = argv.includes('--dari') && argv[argv.indexOf('--dari') + 1] === 'bab3';
const FIXTURE = argv.includes('--biarkan') ? 'save-v1-bab2-selesai-biarkan.json' : 'save-v1-bab2-selesai-hentikan.json';
const SERAHKAN = argv.includes('--serahkan');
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
  send(method, params = {}) {
    const id = ++this.nextId;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, reject) => this.pending.set(id, { resolve: ok, reject }));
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
    const page = targets.find((t) => t.type === 'page');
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
      const vk = { Escape: 27, Enter: 13 }[k] ?? (k.length === 1 ? k.toUpperCase().charCodeAt(0) : 0);
      const base = { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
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

    async function playDialogue(picks) {
      for (let i = 0; i < 80; i++) {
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

    if (!DARI_BAB3) {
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
      await click('.title-menu .btn-primary');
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
      await playDialogue(['Kamar 307.', 'Adik saya', 'Saya tidak menanyakan kamar lain', 'Telepon dia']);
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
      check(!(await evalJs(`document.querySelector('.release-slot') && !document.querySelector('.release-slot').hidden`)), 'Slot rilis kosong dan tersembunyi (tidak ada tombol palsu)');
      await shot('14-pengaturan');
      await key('Escape');

      // ===== 10. Muat ulang dan lanjutkan =====
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul setelah muat ulang');
      check(await evalJs(`Boolean(${el('.title-menu .btn', 'Lanjutkan')})`), 'Setelah muat ulang, tombol Lanjutkan muncul');
      await click('.title-menu .btn', 'Lanjutkan');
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

    } else {
      // Mulai dari simpanan sungguhan akhir Bab 2 (test/fixtures), lewati Bab 1 dan Bab 2.
      await viewport(1100, 800);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'layar judul');
      const raw = await readFile(join(ROOT, 'test', 'fixtures', FIXTURE), 'utf8');
      await evalJs(`localStorage.setItem('k307:save', ${JSON.stringify(raw)})`);
      await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
      await waitFor(`document.querySelector('#screen-title') && !document.querySelector('#screen-title').hidden && window.__k307`, 'judul dengan simpanan');
      await click('.title-menu .btn', 'Lanjutkan');
      await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan simpanan akhir Bab 2');
      await installEvents();
      check(await game(`g.pendingChapter()?.n === 3 && g.state.chapter === 2`), `Simpanan ${FIXTURE} (direkam sebelum Bab 3 ada) terbaca dan menawarkan Bab 3`);
      check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Bab 3 siap dimulai')`), 'Tujuan HUD menyebut Bab 3 siap dimulai', await evalJs(`document.querySelector('.hud-objective').textContent`));
      await shot('20-bab2-selesai-dimuat');
      await click('.hud-actions .hud-btn', 'Lanjut ke Bab 3');
    }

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
    check(await evalJs(`document.querySelector('dialog[open]').textContent.includes('Kamar 307 tidak dikutuk') && document.querySelector('dialog[open]').textContent.includes('Bab 4: Tamu yang Tidak Pernah Keluar belum bisa dimainkan')`), 'Kartu akhir Bab 3 memuat penutup bab dan menyebut Bab 4 belum bisa dimainkan');
    check(await evalJs(`!${el('dialog[open] .btn', 'Lanjut ke Bab')}`), 'Tidak ada tombol Lanjut ke Bab 4 (belum bisa dimainkan)');
    await shot('57-akhir-bab3');
    await click('dialog[open] .btn-primary');
    check(await evalJs(`document.querySelector('.hud-objective').textContent.includes('Potongan Bab 3 selesai') && ${el('.hud-actions .hud-btn', 'Lanjut ke Bab')} === null`), 'HUD setelah Bab 3: "Potongan Bab 3 selesai", tanpa tombol lanjut', await evalJs(`document.querySelector('.hud-objective').textContent`));

    // ===== 11. Tata letak 360 piksel =====
    await viewport(360, 740);
    await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
    await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul 360');
    check(await evalJs(`document.documentElement.scrollWidth <= window.innerWidth`), 'Layar judul 360 piksel tanpa gulir samping');
    await shot('15-judul-360');
    await click('.title-menu .btn', 'Lanjutkan');
    await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan 360');
    for (const [id, name] of [
      ['lobi', 'Lobi (Bab 2)'],
      ['lorong_3', 'Lorong (memanjang, lampu berkedip)'],
      ['kamar_307', 'Kamar'],
      ['ruang_arsip', 'Ruang arsip'],
      ['pelat_dinding', 'Pelat di dinding (Bab 3)'],
      ['ruang_rekam', 'Ruang rekam (Bab 3)'],
    ]) {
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
    await clickTl('lepas', 'Register mencatat');
    check(await evalJs(`document.querySelectorAll('ol.tl-list .tl-item').length === 7 && document.querySelectorAll('ul.tl-list .tl-item').length === 1`), 'Tombol Lepas mengembalikan peristiwa ke daftar "Belum ditaruh"');
    await clickTl('tambah', 'Register mencatat');
    await shot('33-linimasa-360');
    await key('Escape');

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
    check(synth.length === 27 && silent.length === 0, `Semua ${synth.length} resep sintesis menghasilkan bunyi (tidak senyap, tanpa NaN, tidak meledak)`, silent);
    await writeFile(join(OUT, 'sintesis.json'), JSON.stringify(synth, null, 1));

    // ===== 13. Ringkasan masalah =====
    check(problems.console.length === 0, 'Tidak ada galat atau peringatan konsol', problems.console);
    check(problems.exceptions.length === 0, 'Tidak ada pengecualian JavaScript', problems.exceptions);
    check(problems.network.length === 0, 'Tidak ada permintaan jaringan ke luar asal yang sama', problems.network);
    check(problems.failed.length === 0, 'Tidak ada permintaan yang gagal atau berstatus 4xx/5xx', problems.failed);
    check(problems.strayText.length === 0, 'Tidak ada teks null, undefined, NaN, atau [object Object] di layar', problems.strayText);
  } catch (e) {
    check(false, 'Skrip uji berhenti karena galat: ' + (e && e.message));
    console.error(e);
    try {
      const targets = await (await fetch(`http://127.0.0.1:${chrome.port}/json/list`)).json();
      console.error('Tab:', targets.map((t) => t.url));
    } catch (err) {
      /* abaikan */
    }
  } finally {
    await cleanup();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} lulus, ${failed.length} gagal. Tangkapan layar: ${OUT}`);
  process.exit(failed.length ? 1 : 0);
}

main();
