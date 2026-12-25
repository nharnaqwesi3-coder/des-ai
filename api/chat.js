export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'POST only'});
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({error:'Add GEMINI_API_KEY in Vercel'});
  const messages = req.body.messages || [];
  const contents = messages.map(m => ({role: m.role === 'assistant' ? 'model' : 'user', parts:[{text:m.content}]}));
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},
    body: JSON.stringify({systemInstruction:{parts:[{text:'You are DES AI, a helpful friendly assistant.'}]}, contents})
  });
  const d = await r.json();
  const reply = d.candidates?.[0]?.content?.parts?.[0]?.text || d.error?.message || 'Gemini error, try again';
  res.status(200).json(reply);
}
