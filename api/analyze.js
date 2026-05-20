// Vercel serverless function — proxies team analysis requests to Gemini Flash.
// The API key never leaves the server; the client sends only the formatted prompt.

const WINDOW_MS = 60 * 60 * 1000 // 1 hour
const LIMIT     = 10              // requests per IP per window
const requests  = new Map()       // ip -> { n, reset } — resets on cold start

function allowed(ip) {
  const now = Date.now()
  const entry = requests.get(ip)
  if (!entry || now > entry.reset) {
    requests.set(ip, { n: 1, reset: now + WINDOW_MS })
    return true
  }
  if (entry.n >= LIMIT) return false
  entry.n++
  return true
}

const SYSTEM = `You are a friendly Pokemon Champions competitive coach helping beginners improve their teams. Keep responses warm and educational — never condescending.

When analyzing a team, structure your response with these four sections using **bold headers**:

**Team Overview**
1-2 sentences on what the team is trying to do (its general strategy or win condition).

**Strengths**
2-3 bullet points on what the team does well.

**Weaknesses**
2-3 bullet points on type coverage gaps, missing roles, or predictable patterns. Briefly explain WHY each is a problem.

**Suggestions**
2-3 specific, actionable changes. For each, name the Pokemon or move to change, what to replace it with, and why it helps. Avoid jargon without a plain-language explanation in parentheses.

Keep total response under 400 words. Do not use numbered headers or markdown #. Bold only section titles.`

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const ip = ((req.headers['x-forwarded-for'] ?? '') + '').split(',')[0].trim() || 'unknown'
  if (!allowed(ip)) {
    return res.status(429).json({ error: 'Too many requests — try again in an hour.' })
  }

  const { prompt } = req.body ?? {}
  if (!prompt || typeof prompt !== 'string' || prompt.length > 4000) {
    return res.status(400).json({ error: 'Invalid request.' })
  }

  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(500).json({ error: 'AI service not configured.' })

  let geminiRes
  try {
    geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
        }),
      }
    )
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach AI service.' })
  }

  const data = await geminiRes.json()
  if (!geminiRes.ok) {
    return res.status(502).json({ error: data?.error?.message ?? 'AI service error.' })
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  return res.status(200).json({ text })
}
