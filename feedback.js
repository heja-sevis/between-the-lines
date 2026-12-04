// Vercel serverless function: emails a problem report to the site owner via Resend.
// The owner's address stays on the server (CONTACT_EMAIL), visitors never see it.
const MAX_MESSAGE = 3000
const MAX_IMAGE_BASE64 = 3_000_000 // ~2.2 MB image; Vercel bodies are capped at 4.5 MB

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })
}

function clip(value, max) {
  return typeof value === 'string' ? value.slice(0, max).trim() : ''
}

export async function POST(request) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_EMAIL
  if (!apiKey || !to) return json({ error: 'The contact form is not configured yet.' }, 500)

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  // Honeypot: real visitors never fill this hidden field, bots usually do.
  if (body.website) return json({ ok: true })

  const message = clip(body.message, MAX_MESSAGE)
  const replyTo = clip(body.email, 200)
  const context = clip(body.context, 500)
  if (message.length < 5) return json({ error: 'Please describe the problem.' }, 400)
  if (replyTo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) return json({ error: 'That email address does not look right.' }, 400)

  const attachments = []
  const shot = body.screenshot
  if (shot && typeof shot.content === 'string') {
    if (shot.content.length > MAX_IMAGE_BASE64) return json({ error: 'The screenshot is too large.' }, 413)
    if (!/^[A-Za-z0-9+/=]+$/.test(shot.content)) return json({ error: 'Invalid screenshot.' }, 400)
    attachments.push({ filename: 'screenshot.jpg', content: shot.content })
  }

  const text = [
    message,
    '',
    '---',
    replyTo ? `Reply to: ${replyTo}` : 'Reply to: (not given)',
    context ? `Context: ${context}` : '',
    `Sent: ${new Date().toISOString()}`,
  ].filter(Boolean).join('\n')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: 'Between the Lines <onboarding@resend.dev>',
      to: [to],
      subject: `Problem report: ${message.slice(0, 60).replace(/\s+/g, ' ')}`,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
      ...(attachments.length ? { attachments } : {}),
    }),
  })

  if (!res.ok) {
    console.error('Resend error', res.status, (await res.text()).slice(0, 300))
    return json({ error: 'Your message could not be sent right now. Please try again later.' }, 502)
  }
  return json({ ok: true })
}
