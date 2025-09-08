// Redirect.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Storage } from "../storage";
import { isExpired } from "../utils";
import { Logger } from "../logger";

export default function Redirect() {
  const { code } = useParams();
  const [status, setStatus] = useState("loading"); // loading, notfound, expired, redirecting

  useEffect(() => {
    Logger.info("Redirect", "Incoming redirect", { code });
    const row = Storage.get(code);
    if (!row) {
      Logger.warn("Redirect", "Shortcode not found", { code });
      setStatus("notfound");
      return;
    }
    if (isExpired(row)) {
      Logger.info("Redirect", "Shortcode expired", { code, expiresAt: row.expiresAt });
      setStatus("expired");
      return;
    }

    // update analytics
    Storage.recordHit(code);
    setStatus("redirecting");

    // small delay so UI shows a message before browser navigates
    const t = setTimeout(() => {
      Logger.info("Redirect", "Performing redirect", { to: row.longUrl });
      window.location.href = row.longUrl;
    }, 300);

    return () => clearTimeout(t);
  }, [code]);

  if (status === "loading") return <div style={{ padding: 16 }}>Looking up short link...</div>;
  if (status === "redirecting") return <div style={{ padding: 16 }}>Redirecting… If blocked, <a href="#" onClick={(e) => { e.preventDefault(); const r = Storage.get(code); if (r) window.location.href = r.longUrl; }}>click here</a>.</div>;
  if (status === "notfound") return <div style={{ padding: 16 }}>Short link not found: <strong>{code}</strong></div>;
  if (status === "expired") return <div style={{ padding: 16 }}>Short link <strong>{code}</strong> has expired.</div>;
  return null;
}
