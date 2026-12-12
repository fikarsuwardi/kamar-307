#!/usr/bin/env node
/*
 * Uji asap di peramban sungguhan: Chrome tanpa kepala dengan profil sementara sendiri (bukan profil
 * Chrome siapa pun) dan port debug acak. Server statis kecil dijalankan dari skrip ini. Skrip memainkan
 * potongan Bab 1 lewat klik dan tombol sungguhan, lalu memeriksa:
 *   - tidak ada galat konsol, pengecualian, atau permintaan jaringan keluar
 *   - alur cerita, bukti, catatan kasus, pengaturan, simpan dan muat
 *   - suara benar-benar dibuat (AudioContext berjalan, kunci_berputar dimainkan) dan semua resep
 *     sintesis menghasilkan bunyi (OfflineAudioContext: tidak senyap, tidak NaN)
 *   - tata letak di lebar 360 piksel: tanpa gulir samping, target sentuh minimal 44 piksel, tiap hotspot terjangkau
 *
 * Pakai:  node tools/smoke.mjs            (butuh Google Chrome; lokasi lain: CHROME=/path/ke/chrome)
 * Hasil tangkapan layar: .scratch/smoke/*.png (diabaikan git).
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, '.scratch', 'smoke');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };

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
    check(true, 'Kartu "Akhir potongan Bab 1" tampil setelah Bab 1 selesai');
    await click('dialog[open] .btn-primary');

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

    // ===== 11. Tata letak 360 piksel =====
    await viewport(360, 740);
    await cdp.send('Page.navigate', { url: `${base}/index.html?debug` });
    await waitFor(`window.__k307 && !document.querySelector('#screen-title').hidden`, 'judul 360');
    check(await evalJs(`document.documentElement.scrollWidth <= window.innerWidth`), 'Layar judul 360 piksel tanpa gulir samping');
    await shot('15-judul-360');
    await click('.title-menu .btn', 'Lanjutkan');
    await waitFor(`!document.querySelector('#screen-play').hidden`, 'lanjutkan 360');
    for (const [id, name] of [
      ['lobi', 'Lobi'],
      ['lorong_3', 'Lorong'],
      ['kamar_307', 'Kamar'],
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
        out.hud = [...document.querySelectorAll('.hud-actions .btn')].map((b) => Math.round(b.getBoundingClientRect().height));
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
    check(synth.length === 21 && silent.length === 0, `Semua ${synth.length} resep sintesis menghasilkan bunyi (tidak senyap, tanpa NaN, tidak meledak)`, silent);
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
