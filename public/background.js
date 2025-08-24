// Background service worker (MV3) – handles OpenAI calls
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SUMMARIZE') {
    chrome.storage.local.get(['openai_api_key', 'openai_model'], async (res) => {
      const apiKey = res.openai_api_key;
      const model = res.openai_model || 'gpt-4o-mini';
      if (!apiKey) {
        sendResponse({ error: 'No API key set in Options.' });
        return;
      }
      try {
        const body = {
          model,
          messages: [
            { role: 'system', content: 'You are a concise summarizer.' },
            { role: 'user', content: `Summarize clearly in 1-2 sentences:\n\n${message.payload}` }
          ],
          temperature: 0.2,
          max_tokens: 120
        };
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify(body)
        });
        if (!resp.ok) {
          const text = await resp.text();
          sendResponse({ error: `OpenAI API error: ${text.slice(0,300)}` });
          return;
        }
        const data = await resp.json();
        const summary = data?.choices?.[0]?.message?.content?.trim() || 'No summary.';
        sendResponse({ summary });
      } catch (err) {
        sendResponse({ error: 'OpenAI request failed.' });
      }
    });
    return true; // keep channel open
  }
});
