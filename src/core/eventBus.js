/*
 * Event bus kecil: jembatan dari logika permainan ke UI dan mesin audio.
 * Logika tidak pernah memanggil UI atau audio langsung, ia hanya emit.
 * Kesalahan di satu pendengar tidak boleh merusak permainan: dicatat di `errors`
 * (supaya tes bisa memastikan kosong) dan ditulis ke console.
 */
export function createBus() {
  const byType = new Map();
  const anyHandlers = new Set();
  const errors = [];

  function report(error, type) {
    errors.push({ type, error });
    if (typeof console !== 'undefined') console.error('[bus] ' + type, error);
  }

  function on(type, fn) {
    let set = byType.get(type);
    if (!set) {
      set = new Set();
      byType.set(type, set);
    }
    set.add(fn);
    return () => set.delete(fn);
  }

  function once(type, fn) {
    const off = on(type, (payload, t) => {
      off();
      fn(payload, t);
    });
    return off;
  }

  function onAny(fn) {
    anyHandlers.add(fn);
    return () => anyHandlers.delete(fn);
  }

  function emit(type, payload) {
    const set = byType.get(type);
    if (set) {
      for (const fn of [...set]) {
        try {
          fn(payload, type);
        } catch (e) {
          report(e, type);
        }
      }
    }
    for (const fn of [...anyHandlers]) {
      try {
        fn(type, payload);
      } catch (e) {
        report(e, type);
      }
    }
  }

  return { on, once, onAny, emit, errors };
}
