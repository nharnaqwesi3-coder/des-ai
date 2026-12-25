module.exports = async (req, res) => {
  try {
    const { prompt, image, mime } = req.body || {};
    const parts = [{ text: prompt || 'Create an image' }];
    if (image) parts.push({ inlineData: { mimeType: mime || 'image/jpeg', data: image } });
    const models = ['gemini-3.1-flash-image', 'gemini-2.5-flash-image', 'gemini-3-pro-image'];
    let lastErr = '';
    for (const model of models) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts }] })
      });
      const d = await r.json();
      if (!r.ok) { lastErr = JSON.stringify(d); continue; }
      const out = d.candidates?.[0]?.content?.parts || [];
      const img = out.find(p => p.inlineData);
      const text = out.filter(p => p.text).map(p => p.text).join('');
      if (img) return res.json({ image: `data:${img.inlineData.mimeType};base64,${img.inlineData.data}`, text });
      lastErr = text || 'No image returned';
    }
    res.json({ error: 'Image error: ' + lastErr });
  } catch (e) { res.json({ error: 'Server error: ' + e.message }); }
};
