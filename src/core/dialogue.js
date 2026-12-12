/*
 * Runner dialog (murni, tanpa DOM).
 *
 * Data dialog:
 * {
 *   id, start: 'nodeId', onEnd?: [efek],
 *   nodes: {
 *     nodeId: {
 *       lines?: [{ who, text, when? }],     satu baris ditampilkan per langkah
 *       effects?: [efek],                   dijalankan saat node dimasuki
 *       options?: [{ id?, text, when?, once?, goto?, effects?, end? }],
 *       next?: 'nodeId',                    dipakai bila tidak ada opsi yang tampil
 *       end?: true
 *     }
 *   }
 * }
 *
 * `io` dari Game: check(cond), apply(effects), seen(key), markSeen(key).
 * Kunci "sudah dilihat": `${dialogId}:${nodeId}` dan `${dialogId}:${nodeId}#${optionId}`.
 */
export function createDialogueRunner(def, io) {
  let nodeId = null;
  let lines = [];
  let lineIndex = 0;
  let phase = 'lines'; // 'lines' | 'options' | 'done'
  let visibleOptions = [];
  let lastLine = null;

  function nodeKey(id) {
    return `${def.id}:${id}`;
  }

  function optionKey(node, opt, index) {
    return `${def.id}:${nodeId}#${opt.id || 'o' + index}`;
  }

  function finish() {
    if (phase === 'done') return;
    phase = 'done';
    io.apply(def.onEnd || []);
  }

  function enter(id) {
    const node = def.nodes[id];
    if (!node) throw new Error(`Dialog ${def.id}: node tidak ada (${id})`);
    nodeId = id;
    io.markSeen(nodeKey(id));
    lines = (node.lines || []).filter((l) => io.check(l.when));
    lineIndex = 0;
    phase = 'lines';
    io.apply(node.effects || []);
    // Efek bisa memulai urutan lain atau menutup dialog; jangan lanjut bila sudah selesai.
    if (phase === 'done') return;
    if (lines.length === 0) afterLines();
    else lastLine = lines[0];
  }

  function afterLines() {
    const node = def.nodes[nodeId];
    visibleOptions = (node.options || [])
      .map((opt, index) => ({ opt, index }))
      .filter(({ opt, index }) => io.check(opt.when) && !(opt.once && io.seen(optionKey(node, opt, index))));
    if (visibleOptions.length > 0) {
      phase = 'options';
      return;
    }
    if (node.next) enter(node.next);
    else finish();
  }

  function advance() {
    if (phase !== 'lines') return;
    lineIndex += 1;
    if (lineIndex >= lines.length) afterLines();
    else lastLine = lines[lineIndex];
  }

  function choose(i) {
    if (phase !== 'options') return false;
    const picked = visibleOptions[i];
    if (!picked) return false;
    const { opt, index } = picked;
    const node = def.nodes[nodeId];
    io.markSeen(optionKey(node, opt, index));
    io.apply(opt.effects || []);
    if (phase === 'done') return true;
    if (opt.end) finish();
    else if (opt.goto) enter(opt.goto);
    else if (node.next) enter(node.next);
    else finish();
    return true;
  }

  function view() {
    if (phase === 'done') return { id: def.id, done: true };
    if (phase === 'lines') {
      const line = lines[lineIndex];
      return {
        id: def.id,
        done: false,
        node: nodeId,
        kind: 'line',
        who: line.who,
        text: line.text,
        options: [],
        progress: { index: lineIndex + 1, total: lines.length },
      };
    }
    return {
      id: def.id,
      done: false,
      node: nodeId,
      kind: 'options',
      who: lastLine ? lastLine.who : null,
      text: lastLine ? lastLine.text : '',
      options: visibleOptions.map(({ opt }, i) => ({ index: i, text: opt.text })),
    };
  }

  enter(def.start);

  return {
    id: def.id,
    advance,
    choose,
    view,
    isDone: () => phase === 'done',
  };
}
