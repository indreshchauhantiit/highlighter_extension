import React, { useEffect, useState } from "react";
import "./Popup.css";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  if (m > 0) return `${m}m ago`;
  return "just now";
}

export default function Popup() {
  const [highlights, setHighlights] = useState([]);

  useEffect(() => {
    chrome.storage.local.get({ highlights: [] }, (res) =>
      setHighlights(res.highlights)
    );
  }, []);

  const deleteHighlight = async (id) => {
    const newItems = highlights.filter((h) => h.id !== id);
    setHighlights(newItems);
    await chrome.storage.local.set({ highlights: newItems });
  };

  const summarize = async (id, text) => {
    const idx = highlights.findIndex((h) => h.id === id);
    const updated = [...highlights];
    updated[idx].loading = true;
    setHighlights(updated);

    const res = await chrome.runtime.sendMessage({ type: "summarize", text });
    updated[idx].loading = false;
    updated[idx].summary = res?.summary || res?.error;
    setHighlights(updated);
  };

  return (
    <div className="popup">
      <h2>Highlights</h2>
      {highlights.length === 0 ? (
        <p className="empty">No highlights yet.</p>
      ) : (
        <div className="list">
          {highlights.map((h) => (
            <div className="item" key={h.id}>
              <div className="meta">
                <a href={h.url} target="_blank" rel="noreferrer">
                  {h.title}
                </a>
                <span className="when">{timeAgo(h.timestamp)}</span>
              </div>
              <blockquote>{h.text}</blockquote>
              <div className="actions">
                <button
                  onClick={() => summarize(h.id, h.text)}
                  disabled={h.loading}
                >
                  {h.loading ? "Summarizing..." : "Summarize"}
                </button>
                <button onClick={() => deleteHighlight(h.id)}>Delete</button>
              </div>
              {h.summary && <div className="summary">{h.summary}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
