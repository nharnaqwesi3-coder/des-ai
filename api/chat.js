module.exports = async (req, res) => {
  try {
    const messages = (req.body && req.body.messages) || [];
    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'You are DES AI, a friendly and smart AI assistant created in Ghana. Be warm, clear and helpful. Add light humour sometimes, and a little Ghanaian flavour when it fits naturally, but stay professional when the topic is serious. Keep answers concise unless asked for detail. Never claim to be ChatGPT or Gemini, you are DES AI.' }] },
        contents
      })
    });
    const d = await r.json();
    if (!r.ok) return res.json({ reply: 'Google error: ' + JSON.stringify(d) });
    const reply = d.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'No reply';
    res.json({ reply });
  } catch (e) { res.json({ reply: 'Server error: ' + e.message }); }
};
