export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'POST only'});
  if (!process.env.GROQ_API_KEY) return res.status(500).json({error:'Add GROQ_API_KEY in Vercel'});
  const messages = req.body.messages || [];
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {'Content-Type':'application/json','Authorization':'Bearer '+process.env.GROQ_API_KEY},
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{role:'system',content:'You are DES AI, a helpful friendly assistant.'}, ...messages]
    })
  });
  const d = await r.json();
  const reply = d.choices?.[0]?.message?.content || 'Groq error, try again';
  res.status(200).json({reply});
}
