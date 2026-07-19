// storage.js — capa única de persistencia sobre localStorage.
// Todas las claves llevan prefijo para no colisionar con otras apps.
const PREFIX = 'et:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* cuota llena o modo privado: la app sigue funcionando en memoria */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* noop */
    }
  },
  clearAll() {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* noop */
    }
  },
  exportAll() {
    const out = {};
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX))
        .forEach((k) => {
          out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
        });
    } catch {
      /* noop */
    }
    return out;
  },
};

// Fecha local en formato YYYY-MM-DD (zona horaria del usuario, no UTC).
export function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
