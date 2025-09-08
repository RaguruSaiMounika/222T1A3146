// Results.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Results({ data, onViewStats }) {
  if (!data) return null;
  const host = window.location.origin;
  const short = `${host}/${data.code}`;
  const nav = useNavigate();

  return (
    <div style={{ background: "#f6ffed", padding: 12, borderRadius: 6, marginBottom: 12 }}>
      <div><strong>Short link created:</strong></div>
      <div style={{ marginTop: 6 }}>
        <a href={short} onClick={(e) => { e.preventDefault(); nav(`/${data.code}`); }}>{short}</a>
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={() => nav(`/stats/${data.code}`)}>Open statistics page</button>
        <button onClick={() => onViewStats && onViewStats()} style={{ marginLeft: 8 }}>Show stats inline</button>
      </div>
    </div>
  );
}
