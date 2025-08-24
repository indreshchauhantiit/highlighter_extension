export const saveHighlight = async (highlight) => {
  const { highlights = [] } = await chrome.storage.local.get("highlights");
  highlights.push({ id: Date.now(), text: highlight });
  await chrome.storage.local.set({ highlights });
};

export const getHighlights = async () => {
  const { highlights = [] } = await chrome.storage.local.get("highlights");
  return highlights;
};

export const deleteHighlight = async (id) => {
  const { highlights = [] } = await chrome.storage.local.get("highlights");
  const updated = highlights.filter((h) => h.id !== id);
  await chrome.storage.local.set({ highlights: updated });
};

export const saveApiKey = async (key, model) => {
  await chrome.storage.local.set({ openai_api_key: key, openai_model: model });
};

export const getApiKey = async () => {
  return await chrome.storage.local.get(["openai_api_key", "openai_model"]);
};
