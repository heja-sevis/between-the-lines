// Vercel serverless function: stores a submission (text + prediction + explanation)
// in a Postgres database (Neon, connected through Vercel → Storage).
// Only called when the visitor ticked the "save my text" box.
import { neon } from '@neondatabase/serverless'

const MAX_TEXT = 6000
let tableReady = false

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })
}

export async function POST(request) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!url) return json({ error: 'Database is not configured.' }, 500)

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  if (body.consent !== true) return json({ error: 'No consent given.' }, 400)
  if (body.demo === true) return json({ ok: true, skipped: 'demo mode' })

  const text = typeof body.text === 'string' ? body.text.slice(0, MAX_TEXT).trim() : ''
  const type = String(body.type || '')
  if (text.length < 50 || !/^[IE][NS][TF][JP]$/.test(type)) return json({ error: 'Invalid data.' }, 400)

  // Probability of the first letter of each axis (I, N, T, J), 0..1
  const scores = {}
  for (const k of ['I', 'N', 'T', 'J']) {
    const v = Number(body.scores?.[k])
    if (!Number.isFinite(v) || v < 0 || v > 1) return json({ error: 'Invalid scores.' }, 400)
    scores[k] = Math.round(v * 10000) / 10000
  }

  const explanation = Array.isArray(body.explanation)
    ? body.explanation.filter((p) => typeof p === 'string').slice(0, 3).map((p) => p.slice(0, 1500))
    : null

  try {
    const sql = neon(url)
    if (!tableReady) {
      await sql`
        CREATE TABLE IF NOT EXISTS submissions (
          id BIGSERIAL PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          text TEXT NOT NULL,
          predicted_type CHAR(4) NOT NULL,
          scores JSONB NOT NULL,
          explanation JSONB
        )`
      tableReady = true
    }
    await sql`
      INSERT INTO submissions (text, predicted_type, scores, explanation)
      VALUES (${text}, ${type}, ${JSON.stringify(scores)}::jsonb, ${explanation ? JSON.stringify(explanation) : null}::jsonb)`
    return json({ ok: true })
  } catch (err) {
    console.error('Database error', String(err?.message || err).slice(0, 300))
    return json({ error: 'Could not save.' }, 502)
  }
}
