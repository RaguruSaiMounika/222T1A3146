// utils.js
import { Storage } from "./storage";
import { Logger } from "./logger";

export const DEFAULT_VALIDITY_MINUTES = 30;

export function validateUrl(input) {
  try {
    const u = new URL(input);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

// custom shortcode must be alphanumeric, 4-20 chars
export function validateCustomShortcode(s) {
  if (!s || typeof s !== "string") return false;
  return /^[0-9a-zA-Z]{4,20}$/.test(s);
}

// base62-ish generator
const ALPH = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function randChar() {
  return ALPH[Math.floor(Math.random() * ALPH.length)];
}
export function generateShortcode(len = 6) {
  let out = "";
  for (let i = 0; i < len; i++) out += randChar();
  return out;
}

// ensure uniqueness (tries up to maxAttempts)
export function generateUniqueShortcode(len = 6, maxAttempts = 1000) {
  for (let i = 0; i < maxAttempts; i++) {
    const c = generateShortcode(len);
    if (!Storage.exists(c)) {
      Logger.info("Utils", "Generated unique shortcode", { c, attempt: i });
      return c;
    }
  }
  Logger.error("Utils", "Could not generate unique shortcode");
  throw new Error("Unable to generate unique shortcode");
}

export function minutesFromNowIso(minutes) {
  return new Date(Date.now() + minutes * 60 * 1000).toISOString();
}

export function isExpired(row) {
  if (!row) return true;
  if (!row.expiresAt) return false;
  return new Date(row.expiresAt) <= new Date();
}
