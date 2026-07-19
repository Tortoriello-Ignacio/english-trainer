// bus.js — pub/sub mínimo para desacoplar módulos (progreso ↔ calendario ↔ árbol).
const listeners = new Map();

export const bus = {
  on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event)?.delete(fn);
  },
  emit(event, payload) {
    listeners.get(event)?.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[bus] listener error on "${event}"`, err);
      }
    });
  },
};
