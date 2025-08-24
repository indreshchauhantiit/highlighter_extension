// Utility: read & write highlights
async function getHighlights() {
  return new Promise((resolve) =>
    chrome.storage.local.get({ highlights: [] }, (res) => resolve(res.highlights))
  );
}
async function setHighlights(items) {
  return new Promise((resolve) => chrome.storage.local.set({ highlights: items }, resolve));
}

// Create the floating bubble once
const bubble = document.createElement("div");
bubble.id = "xh-highlight-bubble";
bubble.innerHTML = `
  <span>Save highlight?</span>
  <button id="xh-save">Save</button>
  <button class="close" id="xh-close" title="Dismiss">✕</button>
`;
document.documentElement.appendChild(bubble);

const saveBtn = bubble.querySelector("#xh-save");
const closeBtn = bubble.querySelector("#xh-close");

let lastSelectionText = "";
let lastRangeRect = null;

function hideBubble() {
  bubble.style.display = "none";
}

function showBubbleAtRect(rect) {
  const top = window.scrollY + rect.bottom + 8;
  const left = window.scrollX + rect.left;
  bubble.style.top = top + "px";
  bubble.style.left = left + "px";
  bubble.style.display = "flex";
}

function getSelectionRect() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  if (!rect || (rect.x === 0 && rect.y === 0 && rect.width === 0 && rect.height === 0)) {
    // Fallback for inline selections
    const span = document.createElement("span");
    span.appendChild(document.createTextNode("\u200b"));
    range.insertNode(span);
    const r = span.getBoundingClientRect();
    span.parentNode.removeChild(span);
    range.collapse(false);
    return r;
  }
  return rect;
}

// Detect selection
document.addEventListener("mouseup", () => {
  const sel = window.getSelection();
  if (!sel) return hideBubble();
  const text = sel.toString().trim();
  if (text.length < 1) return hideBubble();
  lastSelectionText = text;
  lastRangeRect = getSelectionRect();
  if (lastRangeRect) showBubbleAtRect(lastRangeRect);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideBubble();
});

closeBtn.addEventListener("click", hideBubble);

saveBtn.addEventListener("click", async () => {
  if (!lastSelectionText) return;
  const highlights = await getHighlights();
  const item = {
    id: crypto.randomUUID(),
    text: lastSelectionText,
    url: location.href,
    title: document.title,
    timestamp: Date.now(),
  };
  highlights.unshift(item);
  await setHighlights(highlights);

  saveBtn.textContent = "Saved!";
  setTimeout(() => {
    saveBtn.textContent = "Save";
    hideBubble();

    // flash effect
    const flash = document.createElement("div");
    flash.style.position = "fixed";
    flash.style.inset = "0";
    flash.style.background = "rgba(16,185,129,0.1)";
    flash.style.zIndex = "2147483646";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 250);
  }, 400);
});

// Hide bubble if click outside
document.addEventListener(
  "mousedown",
  (e) => {
    if (!bubble.contains(e.target)) hideBubble();
  },
  true
);
