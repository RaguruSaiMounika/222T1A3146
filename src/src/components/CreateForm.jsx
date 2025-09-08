// CreateForm.jsx
import React, { useState } from "react";
import { validateUrl, validateCustomShortcode, DEFAULT_VALIDITY_MINUTES, minutesFromNowIso, generateUniqueShortcode } from "../utils";
import { Storage } from "../storage";
import { Logger } from "../logger";

export default function CreateForm({ onCreated }) {
  const [longUrl, setLongUrl] = useState("");
  const [custom, setCustom] = useState("");
  const [validity, setValidity] = useState(""); // minutes
  const [error, setError] = useState(null);
  const [working, setWorking] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setWorking(true);

    // validate long URL
    if (!validateUrl(longUrl)) {
      setError("Enter a valid URL (include http:// or https://)");
      Logger.warn("CreateForm", "Invalid URL", { longUrl });
      setWorking(false);
      return;
    }

    // parse validity
    let minutes = DEFAULT_VALIDITY_MINUTES;
    if (validity.trim() !== "") {
      const n = Number(validity);
      if (!Number.isInteger(n) || n <= 0) {
        setError("Validity must be a positive integer (minutes).");
        Logger.warn("CreateForm", "Invalid validity", { validity });
        setWorking(false);
        return;
      }
      minutes = n;
    }

    // custom code handling
    let codeToUse = null;
    if (custom.trim() !== "") {
      if (!validateCustomShortcode(custom)) {
        setError("Custom shortcode invalid — 4-20 alphanumeric characters.");
        Logger.warn("CreateForm", "Bad custom code", { custom });
        setWorking(false);
        return;
      }
      if (Storage.exists(custom)) {
        setError("Custom shortcode already taken. Pick another.");
        Logger.warn("CreateForm", "Custom code collision", { custom });
        setWorking(false);
        return;
      }
      codeToUse = custom;
    } else {
      try {
        codeToUse = generateUniqueShortcode(6);
      } catch (err) {
        setError("Failed to make unique shortcode. Try again.");
        Logger.error("CreateForm", "generateUniqueShortcode failed", { err: String(err) });
        setWorking(false);
        return;
      }
    }

    const expiresAt = minutesFromNowIso(minutes);
    const ok = Storage.create(codeToUse, longUrl, expiresAt);
    if (!ok) {
      setError("Failed to create link (collision). Try again.");
      Logger.error("CreateForm", "Storage.create returned false", { codeToUse });
      setWorking(false);
      return;
    }

    Logger.info("CreateForm", "Created short link", { codeToUse, longUrl, expiresAt });
    setWorking(false);
    onCreated && onCreated({ code: codeToUse, longUrl, expiresAt });
    // clear fields
    setLongUrl("");
    setCustom("");
    setValidity("");
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
      <div>
        <label>Long URL</label><br />
        <input value={longUrl} onChange={e => setLongUrl(e.target.value)} placeholder="https://example.com/very/long/url" style={{ width: "80%" }} />
      </div>

      <div style={{ marginTop: 8 }}>
        <label>Custom shortcode (optional)</label><br />
        <input value={custom} onChange={e => setCustom(e.target.value)} placeholder="abcd1234" />
        <small style={{ marginLeft: 8 }}>alphanumeric, 4-20 chars</small>
      </div>

      <div style={{ marginTop: 8 }}>
        <label>Validity (minutes, optional — defaults to 30)</label><br />
        <input value={validity} onChange={e => setValidity(e.target.value)} placeholder="30" />
      </div>

      {error && <div role="alert" style={{ color: "crimson", marginTop: 8 }}>{error}</div>}

      <div style={{ marginTop: 12 }}>
        <button type="submit" disabled={working}>{working ? "Creating…" : "Create short link"}</button>
      </div>
    </form>
  );
}
