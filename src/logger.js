// logger.js
// Simple logger that writes log records to localStorage under "url_shortener_logs".
// No use of console.* anywhere.

const LOG_KEY = "url_shortener_logs";
const MAX_LOGS = 1000;

function now() {
  return new Date().toISOString();
}

export const Logger = {
  _push(record) {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(record);
      if (arr.length > MAX_LOGS) arr.splice(0, arr.length - MAX_LOGS);
      localStorage.setItem(LOG_KEY, JSON.stringify(arr));
    } catch {
      // If localStorage unavailable, fail silently (required).
    }
  },

  info(tag, msg, meta = null) {
    this._push({ ts: now(), level: "info", tag, msg, meta });
  },

  warn(tag, msg, meta = null) {
    this._push({ ts: now(), level: "warn", tag, msg, meta });
  },

  error(tag, msg, meta = null) {
    this._push({ ts: now(), level: "error", tag, msg, meta });
  },

  getLogs() {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    } catch {
      return [];
    }
  },

  clear() {
    localStorage.removeItem(LOG_KEY);
  }
};
