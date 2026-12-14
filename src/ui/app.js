/*
 * Perakit antarmuka: layar judul, layar bermain (HUD, panggung, narasi, dialog), panel, toast,
 * dan jembatan dari event bus ke tampilan. Semua keputusan cerita tetap di Game; berkas ini hanya
 * menggambar dan meneruskan klik.
 */
import { h, append } from './dom.js';
import { createStage } from './stage.js';
import { createNarrative } from './narrative.js';
import { createEvidencePanel } from './evidencePanel.js';
import { createCasebookPanel } from './casebookPanel.js';
import { createSettingsPanel } from './settingsPanel.js';
import { createEndingPanel } from './endingPanel.js';
import { createNicknameCard } from './nicknameCard.js';
import { createReviewForm } from './reviewForm.js';
import { createLocationCard } from './locationCard.js';
import { renderTitleArt } from './art.js';
import { captionLine, shortcutFor } from './model.js';
import { shouldReduceMotion } from '../core/settings.js';

const TOAST_MS = 5200;
const TOAST_MAX = 4;

export function createApp({ root, game, bus, settings, director, release }) {
  let screen = 'title';
  let lastHotspot = null;
  let roomChanged = false;
  let pendingEnd = null;
  let newEvidence = false;
  let newNotes = false;

  // ---------- Panel ----------
  const evidence = createEvidencePanel({ game });
  const casebook = createCasebookPanel({ game });
  // Standar rilis Ciptasa: kartu nama (wajib sebelum main), form review (dari Pengaturan), kartu lokasi (15 detik setelah main).
  const nicknameCard = createNicknameCard({ release });
  const reviewForm = createReviewForm({ release });
  const settingsPanel = createSettingsPanel({ settings, director, game, release, nicknameCard, reviewForm });
  const endCard = h('dialog', { class: 'panel', 'aria-labelledby': 'end-title' });
  const endingPanel = createEndingPanel({ game });
  const dialogs = [evidence.dialog, casebook.dialog, settingsPanel.dialog, endCard, endingPanel.dialog, nicknameCard.dialog, reviewForm.dialog];
  const anyDialogOpen = () => dialogs.some((d) => d.open);
  // Kartu lokasi hanya tampil saat tidak ada yang bisa terhalang: di layar bermain, tanpa dialog cerita, adegan, atau panel.
  const locationCard = createLocationCard({ release, canShow: () => screen === 'play' && game.started && !game.busy && !game.dialogue && !anyDialogOpen() });

  // ---------- Komponen bermain ----------
  const stage = createStage({ onHotspot });
  const narrative = createNarrative({
    onAdvance: () => game.advanceDialogue(),
    onChoose: (i) => game.chooseOption(i),
    onSkip: () => game.skipSequence(),
  });
  const toasts = h('div', { class: 'toasts', role: 'region', 'aria-label': 'Pemberitahuan', 'aria-live': 'polite' });

  const hudChapter = h('p', { class: 'hud-chapter' });
  const hudTime = h('p', { class: 'hud-time' });
  const hudObjective = h('span', { class: 'obj-text' });
  const btnEvidence = h('button', { type: 'button', class: 'btn hud-btn', 'aria-keyshortcuts': 'B', onclick: openEvidence }, 'Bukti');
  const btnCasebook = h('button', { type: 'button', class: 'btn hud-btn', 'aria-keyshortcuts': 'C', onclick: openCasebook }, 'Catatan');
  const btnSettingsPlay = h('button', { type: 'button', class: 'btn hud-btn', onclick: () => settingsPanel.open() }, 'Pengaturan');
  const btnTitle = h('button', { type: 'button', class: 'btn hud-btn btn-quiet', onclick: () => game.leave() }, 'Judul');
  // Muncul di akhir bab yang sudah tuntas, juga untuk simpanan lama yang sudah melewati akhir bab itu. Di Bab 6 yang tuntas
  // ia membuka keputusan akhir di lobi (Game.pendingFinale), di bab lain ia memulai bab berikutnya.
  const btnNext = h('button', { type: 'button', class: 'btn btn-primary hud-btn hud-next', hidden: true, onclick: () => (game.pendingFinale() ? onFinale() : onNextChapter()) }, 'Lanjut');

  const playScreen = h(
    'section',
    { class: 'screen play-screen', id: 'screen-play', hidden: true, 'aria-label': 'Permainan' },
    h(
      'header',
      { class: 'hud' },
      h('div', { class: 'hud-info' }, hudChapter, hudTime),
      h('p', { class: 'hud-objective' }, h('span', { class: 'lbl' }, 'Tujuan: '), hudObjective),
      h('nav', { class: 'hud-actions', 'aria-label': 'Menu permainan' }, btnEvidence, btnCasebook, btnSettingsPlay, btnTitle, btnNext),
    ),
    h('main', { class: 'play-main', id: 'main' }, stage.el, narrative.el),
  );

  // ---------- Layar judul ----------
  const titleMsg = h('p', { class: 'title-msg', role: 'status', 'aria-live': 'polite' });
  const overwrite = h('div', { class: 'overwrite', hidden: true, role: 'alert' });
  const btnStart = h('button', { type: 'button', class: 'btn btn-primary btn-big', onclick: onStart }, 'Mulai');
  const btnContinue = h('button', { type: 'button', class: 'btn btn-big', onclick: onContinue }, 'Lanjutkan');
  const btnSettingsTitle = h('button', { type: 'button', class: 'btn btn-big', onclick: () => settingsPanel.open() }, 'Pengaturan');
  const titleArt = h('div', { class: 'title-art', 'aria-hidden': 'true' });
  titleArt.innerHTML = renderTitleArt();
  const titleScreen = h(
    'section',
    { class: 'screen title-screen', id: 'screen-title', 'aria-labelledby': 'game-title' },
    titleArt,
    h(
      'div',
      { class: 'title-copy' },
      h('h1', { id: 'game-title' }, 'Kamar 307'),
      h('p', { class: 'tagline' }, 'Tujuh orang menginap di sana. Tidak ada yang pernah check-out.'),
      h('nav', { class: 'title-menu', 'aria-label': 'Menu utama' }, btnStart, btnContinue, btnSettingsTitle),
      overwrite,
      titleMsg,
      h(
        'p',
        { class: 'title-note' },
        'Game ini bermain dengan suara. Pakai headphone bila bisa. Ada bagian yang tiba-tiba hening. Cerita bernuansa horor psikologis, tanpa kejutan visual.',
      ),
    ),
  );

  root.append(titleScreen, playScreen, locationCard.el, toasts, ...dialogs);

  // ---------- Aksi ----------
  // Nama panggilan wajib sebelum main (Mulai, dan Lanjutkan bila belum ada nama). Simpanan permainan tidak disentuh.
  function ensureNickname(then) {
    if (!release.on('nickname') || release.nickname.load()) return then();
    nicknameCard.open({
      required: true,
      onDone: (saved) => {
        if (saved) then();
      },
    });
  }

  function onStart() {
    director.unlock();
    titleMsg.textContent = '';
    ensureNickname(startGame);
  }

  function startGame() {
    director.unlock();
    if (!game.hasSave()) return game.newGame();
    overwrite.hidden = false;
    overwrite.replaceChildren(
      h('p', null, 'Mulai baru akan menimpa simpananmu yang sekarang.'),
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn-danger',
          onclick: () => {
            overwrite.hidden = true;
            game.newGame();
          },
        },
        'Timpa dan mulai baru',
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn-quiet',
          onclick: () => {
            overwrite.hidden = true;
            btnStart.focus();
          },
        },
        'Batal',
      ),
    );
    overwrite.querySelector('button').focus();
  }

  function onContinue() {
    director.unlock();
    overwrite.hidden = true;
    ensureNickname(continueGame);
  }

  function continueGame() {
    director.unlock();
    const res = game.loadGame();
    if (!res.ok) {
      titleMsg.textContent = 'Simpanan tidak bisa dibaca. Mulai permainan baru, atau hapus simpanan di Pengaturan.';
      refreshTitle();
    }
  }

  function onHotspot(id) {
    lastHotspot = id;
    const res = game.interact(id);
    if (!res.ok && res.reason === 'sibuk') toast('Waktu sedang berjalan. Dengarkan, atau lewati adegan ini.', 'info');
  }

  // "Bab 2: Tiga Belas Menit" -> "Bab 2"
  const shortLabel = (label) => String(label).split(':')[0];
  const finaleLabel = (n) => (game.content.chapters.find((c) => c.n === n) || {}).finaleLabel || 'Keputusan terakhir';

  function onNextChapter() {
    director.unlock();
    lastHotspot = null;
    const res = game.beginNextChapter();
    if (!res.ok) toast('Selesaikan dulu adegan atau dialog yang sedang berjalan.', 'info');
  }

  // Keputusan akhir: Nara turun ke lobi, Bu Ratna menunggu dengan kunci induk (story/bab6/keputusan.js).
  function onFinale() {
    director.unlock();
    lastHotspot = null;
    const res = game.beginFinale();
    if (!res.ok) toast('Selesaikan dulu adegan atau dialog yang sedang berjalan.', 'info');
  }

  function openEvidence() {
    newEvidence = false;
    renderHud();
    evidence.open();
  }

  function openCasebook(tab) {
    newNotes = false;
    renderHud();
    casebook.open(typeof tab === 'string' ? tab : undefined);
  }

  // ---------- Tampilan ----------
  function showScreen(name) {
    screen = name;
    titleScreen.hidden = name !== 'title';
    playScreen.hidden = name !== 'play';
  }

  function refreshTitle() {
    const has = game.hasSave();
    btnContinue.hidden = !has;
    btnStart.textContent = has ? 'Mulai baru' : 'Mulai';
  }

  function showTitle() {
    showScreen('title');
    refreshTitle();
    stage.hideCaption();
    (game.hasSave() ? btnContinue : btnStart).focus();
  }

  function renderHud() {
    const view = game.roomView();
    hudChapter.textContent = view.chapterLabel;
    hudTime.textContent = view.time;
    const o = game.objective();
    const pending = game.pendingChapter();
    const finale = game.pendingFinale();
    const done = Boolean(game.state.flags[`tuntas_bab${game.state.chapter}`]);
    const part = (game.content.chapters.find((c) => c.n === game.state.chapter) || {}).partial;
    const closing = pending
      ? `Bab ${game.state.chapter} selesai. ${shortLabel(pending.label)} siap dimulai.`
      : game.state.flags.keputusan_akhir
        ? 'Keputusan terakhir sudah diambil.'
        : part
          ? `Potongan Bab ${game.state.chapter} selesai (${part}).`
          : `Bab ${game.state.chapter} selesai.`;
    hudObjective.textContent = o ? o.text : done ? closing : '-';
    btnNext.hidden = !(pending || finale) || game.busy || Boolean(game.dialogue);
    if (finale) btnNext.textContent = finale.started ? 'Kembali ke Bu Ratna' : finaleLabel(finale.n);
    else if (pending) btnNext.textContent = `Lanjut ke ${shortLabel(pending.label)}`;
    const count = game.evidenceList().length;
    btnEvidence.textContent = count ? `Bukti (${count})` : 'Bukti';
    btnEvidence.classList.toggle('has-new', newEvidence);
    btnCasebook.classList.toggle('has-new', newNotes);
    btnEvidence.setAttribute('aria-label', `Bukti, ${count} item${newEvidence ? ', ada yang baru' : ''}`);
    btnCasebook.setAttribute('aria-label', `Catatan kasus${newNotes ? ', ada yang baru' : ''}`);
  }

  function render() {
    if (screen !== 'play' || !game.started) return;
    const view = game.roomView();
    stage.render(view, { locked: game.busy || Boolean(game.dialogue) });
    narrative.setDescription(view.description);
    renderHud();
    if (roomChanged) {
      roomChanged = false;
      if (!game.dialogue) stage.focusTitle();
    }
  }

  function renderDialogue(focus = true) {
    narrative.renderDialogue(game.dialogueView(), { focus });
  }

  function toast(text, kind = 'info') {
    const t = h('p', { class: `toast k-${kind}` }, text);
    toasts.append(t);
    while (toasts.children.length > TOAST_MAX) toasts.firstElementChild.remove();
    setTimeout(() => t.remove(), TOAST_MS);
  }

  function applySettings() {
    const s = settings.get();
    const prefers = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.classList.toggle('reduce-motion', shouldReduceMotion(s, prefers));
    root.classList.toggle('big-text', s.bigText);
    root.classList.toggle('hint-hotspots', s.hintHotspots);
    if (!s.captions) stage.hideCaption();
  }

  function openEndCard(c) {
    if (anyDialogOpen()) {
      pendingEnd = c;
      return;
    }
    pendingEnd = null;
    const next = c.next;
    const playable = Boolean(next && next.playable);
    // append() melewati null (bab terakhir tidak punya "next").
    endCard.replaceChildren();
    append(endCard, [
      h('header', { class: 'panel-head' }, h('h2', { id: 'end-title' }, c.finale ? `Akhir Bab ${c.chapter}` : `Akhir potongan Bab ${c.chapter}${c.part ? ` (${c.part})` : ''}`)),
      h('p', null, `Kamu menyelesaikan ${c.part ? `${c.part} ` : ''}${c.label}. ${c.endText || ''}`.trim()),
      // Bab yang baru sebagian: keputusan akhir dan ending belum ada.
      c.part
        ? h('p', { class: 'muted' }, 'Keputusan terakhir belum bisa dimainkan di versi ini, dan belum ada ending. Kamu boleh terus menjelajah, menyusun ulang linimasa, atau mengubah tuduhanmu di Catatan Kasus.')
        : null,
      next
        ? h(
            'p',
            { class: 'muted' },
            playable
              ? `${next.label} sudah bisa dimainkan. Kamu boleh juga terus menjelajah dulu.`
              : `${next.label} belum bisa dimainkan. Potongan ini dibuat untuk menguji bab satu per satu: kamu boleh terus menjelajah, menyusun ulang linimasa, atau memperbaiki kesimpulanmu.`,
          )
        : null,
      h(
        'p',
        { class: 'muted' },
        `Bukti terkumpul: ${game.evidenceList().length}. Entri catatan kasus: ${game.state.casebook.entries.length}. Kamu boleh terus menjelajah dan memperbaiki kesimpulanmu di Catatan Kasus.`,
      ),
      c.finale
        ? h('p', { class: 'muted' }, 'Keputusan terakhir menutup ceritanya. Sebelum menjawab, periksa Bukti dan Catatan Kasus, dan ubah tuduhanmu bila perlu. Sesudah itu tuduhan terkunci.')
        : null,
      h(
        'div',
        { class: 'dlg-actions' },
        c.finale
          ? h(
              'button',
              {
                type: 'button',
                class: 'btn btn-primary',
                onclick: () => {
                  endCard.close();
                  onFinale();
                },
              },
              finaleLabel(c.chapter),
            )
          : null,
        playable
          ? h(
              'button',
              {
                type: 'button',
                class: 'btn btn-primary',
                onclick: () => {
                  endCard.close();
                  onNextChapter();
                },
              },
              `Lanjut ke ${shortLabel(next.label)}`,
            )
          : null,
        h('button', { type: 'button', class: `btn${playable || c.finale ? '' : ' btn-primary'}`, onclick: () => endCard.close() }, 'Terus menjelajah'),
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn-quiet',
            onclick: () => {
              endCard.close();
              game.leave();
            },
          },
          'Ke layar judul',
        ),
      ),
    ]);
    endCard.showModal();
  }

  // ---------- Event bus ke tampilan ----------
  bus.on('game:new', () => {
    narrative.clearLog();
    stage.resetSignature();
    newEvidence = false;
    newNotes = false;
    roomChanged = false;
    showScreen('play');
    locationCard.arm();
  });
  bus.on('game:loaded', () => {
    endingPanel.close();
    narrative.clearLog();
    stage.resetSignature();
    newEvidence = false;
    newNotes = false;
    roomChanged = false;
    showScreen('play');
    locationCard.arm();
  });
  bus.on('game:stop', () => {
    endingPanel.close();
    narrative.renderDialogue(null);
    narrative.setBusy(false, false);
    stage.setHush(false);
    showTitle();
  });
  bus.on('room:enter', (e) => {
    if (!e.restored) roomChanged = true;
  });
  bus.on('state:changed', () => {
    render();
    evidence.refresh();
    casebook.refresh();
  });
  bus.on('narrate', (line) => narrative.addLine(line));
  bus.on('toast', (t) => toast(t.text, t.kind));
  bus.on('time:changed', () => renderHud());
  bus.on('objective:changed', () => renderHud());
  bus.on('busy', (b) => {
    narrative.setBusy(b.busy, Boolean(b.skippable));
    render();
  });
  bus.on('dialogue:start', () => {
    render();
    renderDialogue();
  });
  bus.on('dialogue:update', () => renderDialogue());
  bus.on('dialogue:end', () => {
    narrative.renderDialogue(null);
    render();
    if (lastHotspot) stage.focusHotspot(lastHotspot);
  });
  bus.on('evidence:added', () => {
    if (!evidence.isOpen()) newEvidence = true;
    renderHud();
  });
  bus.on('casebook:entry', () => {
    if (!casebook.isOpen()) newNotes = true;
    renderHud();
  });
  bus.on('casebook:review', () => {
    newNotes = true;
    renderHud();
  });
  bus.on('audio:caption', (c) => {
    if (settings.get().captions && screen === 'play') stage.showCaption(captionLine(c), c.ms);
  });
  bus.on('audio:silence', (s) => stage.setHush(s.phase === 'start'));
  bus.on('chapter:complete', (c) => setTimeout(() => openEndCard(c), 800));
  // Layar ending: dibuka dari urutan ending (efek `ending`), dan lagi saat simpanan yang sudah mencapai ending dimuat.
  bus.on('ending:reached', (view) => {
    pendingEnd = null;
    if (endCard.open) endCard.close();
    endingPanel.open(view);
  });
  bus.on('settings:changed', applySettings);
  // Kartu lokasi menyesuaikan diri tiap keadaan yang menentukan boleh tidaknya ia tampil berubah.
  const LOCATION_SYNC = new Set(['game:new', 'game:loaded', 'game:stop', 'busy', 'dialogue:start', 'dialogue:end']);
  bus.onAny((type) => {
    if (LOCATION_SYNC.has(type)) locationCard.sync();
  });

  // ---------- Dokumen ----------
  document.addEventListener('k307:save-deleted', refreshTitle);
  // Dialog tidak punya peristiwa "terbuka": atribut `open` diamati supaya kartu lokasi tahu kapan harus menyingkir.
  const watchDialogs = typeof MutationObserver === 'function' ? new MutationObserver(() => locationCard.sync()) : null;
  for (const d of dialogs) {
    d.addEventListener('close', () => {
      if (pendingEnd && !anyDialogOpen()) openEndCard(pendingEnd);
      if (screen === 'title') refreshTitle();
      locationCard.sync();
    });
    if (watchDialogs) watchDialogs.observe(d, { attributes: true, attributeFilter: ['open'] });
  }

  const unlock = () => director.unlock();
  document.addEventListener('pointerdown', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? director.pause() : director.resume()));

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const typing = Boolean(t && (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button'].includes(t.type))));
    const action = shortcutFor(e, { inGame: screen === 'play', typing, modalOpen: anyDialogOpen(), options: narrative.optionCount() });
    if (!action) return;
    e.preventDefault();
    if (action.type === 'panel') (action.id === 'bukti' ? openEvidence : openCasebook)();
    else if (action.type === 'option') narrative.chooseByIndex(action.index);
  });

  if (typeof matchMedia === 'function') {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.addEventListener) mq.addEventListener('change', applySettings);
  }

  applySettings();
  showTitle();

  return {
    // Untuk pemeriksaan otomatis (tools/smoke.mjs): keadaan UI yang bisa dibaca dari luar.
    debug: () => ({ screen, hasSave: game.hasSave(), roomId: game.state.roomId }),
  };
}
