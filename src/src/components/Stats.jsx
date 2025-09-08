// Stats.jsx
import React, { useEffect, useState } from "react";
import { Storage } from "../storage";
import { isExpired } from "../utils";
import { Logger } from "../logger";

export default function Stats({ code, onClose }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    setInfo(Storage.get(code));
  }, [code]);

  if (!code) return null;
  if (!info) return <div style={{ padding: 12 }}>Not found: {code}</div>;

  const expired = isExpired(info);

  return (
    <div style={{ padding: 12, background: "#eef6ff", borderRadius: 6, marginTop: 12 }}>
      <h4>Stats for {code}</h4>
      <div><strong>Original URL:</strong> <a href={info.longUrl} target="_blank" rel="noreferrer">{info.longUrl}</a></div>
      <div><strong>Created:</strong> {new Date(info.createdAt).toLocaleString()}</div>
      <div><strong>Expires:</strong> {info.expiresAt ? new Date(info.expiresAt).toLocaleString() : "Never"}</div>
      <div><strong>Expired?</strong> {expired ? "Yes" : "No"}</div>
      <div><strong>Clicks:</strong> {info.clicks || 0}</div>
      <div><strong>Last accessed:</strong> {info.lastAccessed ? new Date(info.lastAccessed).toLocaleString() : "Never"}</div>

      <div style={{ marginTop: 8 }}>
        <button onClick={() => { Storage.delete(code); Logger.info("Stats", "Deleted via UI", { code }); setInfo(null); }}>Delete</button>
        <button onClick={() => setInfo(Storage.get(code))} style={{ marginLeft: 8 }}>Refresh</button>
        {onClose && <button onClick={onClose} style={{ marginLeft: 8 }}>Close</button>}
      </div>
    </div>
  );
}
