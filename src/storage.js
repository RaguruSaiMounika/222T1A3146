// storage.js
import { Logger } from "./logger";

const DB_KEY = "url_shortener_db";

// read DB (object of shortCode -> record)
function read() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY) || "{}");
  } catch {
    return {};
  }
}

function write(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (e) {
    Logger.error("Storage", "Failed to write DB", { error: String(e) });
  }
}

export const Storage = {
  get(code) {
    const db = read();
    return db[code] || null;
  },

  exists(code) {
    const db = read();
    return !!db[code];
  },

  create(code, longUrl, expiresAtIso) {
    const db = read();
    if (db[code]) {
      Logger.warn("Storage", "Create collision", { code });
      return false;
    }
    db[code] = {
      longUrl,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAtIso,
      clicks: 0,
      lastAccessed: null
    };
    write(db);
    Logger.info("Storage", "Created", { code, longUrl, expiresAtIso });
    return true;
  },

  recordHit(code) {
    const db = read();
    const row = db[code];
    if (!row) {
      Logger.warn("Storage", "recordHit: not found", { code });
      return false;
    }
    row.clicks = (row.clicks || 0) + 1;
    row.lastAccessed = new Date().toISOString();
    write(db);
    Logger.info("Storage", "Hit recorded", { code, clicks: row.clicks });
    return true;
  },

  delete(code) {
    const db = read();
    if (!db[code]) return false;
    delete db[code];
    write(db);
    Logger.info("Storage", "Deleted", { code });
    return true;
  },

  listAll() {
    return read();
  }
};
