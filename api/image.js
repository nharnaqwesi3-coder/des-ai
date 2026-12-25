module.exports = async (req, res) => {
  try {
    const { prompt, image, mime } = req.body || {};
    if (!image) {
      const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt || 'art') + '?width=1024&height=1024&nologo=true';
      const r = await fetch(url);
      if (!r.ok) return res.json({ error: 'Image service busy, try again in a minute.' });
      const buf = Buffer.from(await r.arrayBuffer());
      return res.json({ image: 'data:image/jpeg;base64,' + buf.toString('base64') });
    }
    const parts = [{ text: prompt || 'Edit this image' }, { inlineData: { mimeType: mime || 'image/jpeg', data: image } }];
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts }] })
    });
    const d = await r.json();
    if (!r.ok) return res.json({ error: 'Photo editing needs Google billing enabled. Creating new designs is free, try "draw..." instead.' });
    const out = d.candidates?.[0]?.content?.parts || [];
    const img = out.find(p => p.inlineData);
    if (img) return res.json({ image: `data:${img.inlineData.mimeType};base64,${img.inlineData.data}` });
    res.json({ error: 'No image returned, try again.' });
  } catch (e) { res.json({ error: 'Server error: ' + e.message }); }
};
