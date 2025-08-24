import React, { useEffect, useState } from "react";

export default function Options() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load saved values from chrome.storage
    chrome.storage.local.get(["openai_api_key", "openai_model"], (res) => {
      if (res.openai_api_key) setApiKey(res.openai_api_key);
      if (res.openai_model) setModel(res.openai_model);
    });
  }, []);

  const saveOptions = () => {
    chrome.storage.local.set(
      { openai_api_key: apiKey.trim(), openai_model: model.trim() },
      () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }
    );
  };

  return (
    <div className="p-6 max-w-lg mx-auto text-gray-800 font-sans">
      <h1 className="text-xl font-semibold mb-4">⚙️ Extension Options</h1>

      <label className="block mb-2 text-sm font-medium">OpenAI API Key</label>
      <input
        type="password"
        className="w-full border rounded-lg p-2 mb-4 focus:outline-none focus:ring focus:border-emerald-500"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder="sk-xxxxxxxx..."
      />

      <label className="block mb-2 text-sm font-medium">Model</label>
      <input
        type="text"
        className="w-full border rounded-lg p-2 mb-4 focus:outline-none focus:ring focus:border-emerald-500"
        value={model}
        onChange={(e) => setModel(e.target.value)}
        placeholder="e.g. gpt-4o-mini"
      />

      <button
        className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2"
        onClick={saveOptions}
      >
        Save
      </button>

      {saved && <p className="text-emerald-600 mt-2">✅ Saved!</p>}
    </div>
  );
}
