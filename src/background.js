chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "summarize") {
    (async () => {
      const { openai_api_key, openai_model } = await chrome.storage.local.get({
        openai_api_key: "",
        openai_model: "gpt-4o-mini",
      });

      if (!openai_api_key) {
        sendResponse({ ok: false, error: "No API key set." });
        return;
      }

      try {
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + openai_api_key,
          },
          body: JSON.stringify({
            model: openai_model,
            messages: [
              { role: "system", content: "Summarize text clearly." },
              { role: "user", content: msg.text },
            ],
          }),
        });

        const data = await resp.json();
        sendResponse({
          ok: true,
          summary: data.choices?.[0]?.message?.content?.trim(),
        });
      } catch (e) {
        sendResponse({ ok: false, error: e.message });
      }
    })();

    return true;
  }
});
