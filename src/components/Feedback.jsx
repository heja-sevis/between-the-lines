import { useEffect, useRef, useState } from 'react'

// Shrinks the screenshot in the browser so the upload stays small.
async function compressImage(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
  return dataUrl.split(',')[1]
}

export default function Feedback({ open, onClose, context }) {
  const dialogRef = useRef(null)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [file, setFile] = useState(null)
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  function reset() {
    setMessage(''); setEmail(''); setFile(null); setWebsite(''); setStatus('idle'); setError('')
  }

  function close() {
    if (status === 'sent') reset()
    onClose()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (message.trim().length < 5) return
    setStatus('sending')
    setError('')
    try {
      let screenshot = null
      if (file) screenshot = { content: await compressImage(file) }
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, email, website, screenshot, context: `${context} | ${navigator.userAgent}` }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong.')
      setStatus('sent')
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }

  return (
    <dialog ref={dialogRef} className="dialog" onClose={close} aria-labelledby="fb-title">
      <div className="dialog-head">
        <h2 id="fb-title">Something not working?</h2>
        <button type="button" className="icon-btn" onClick={close} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>

      {status === 'sent' ? (
        <div className="dialog-body">
          <p className="fb-done">Thank you! Your message has been sent. We'll look into it.</p>
          <button type="button" className="submit" onClick={close}>Close</button>
        </div>
      ) : (
        <form className="dialog-body" onSubmit={handleSubmit}>
          <p className="fb-intro">Tell us what happened and, if you can, add a screenshot. It really helps.</p>

          <label className="fb-label" htmlFor="fb-message">What went wrong?</label>
          <textarea id="fb-message" className="fb-input" rows={5} required minLength={5} maxLength={3000}
            value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. The explanation box stays empty after I press Predict…" />

          <label className="fb-label" htmlFor="fb-shot">Screenshot <span>(optional)</span></label>
          <input id="fb-shot" className="fb-file" type="file" accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)} />

          <label className="fb-label" htmlFor="fb-email">Your email <span>(optional, only if you'd like a reply)</span></label>
          <input id="fb-email" className="fb-input" type="email" maxLength={200}
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />

          {/* Honeypot for bots, hidden from people and screen readers */}
          <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1} autoComplete="off" aria-hidden="true" className="visually-hidden" />

          <p className="fb-note">We'll also receive your predicted type and browser name, never the text you wrote.</p>
          {status === 'error' && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="submit" disabled={status === 'sending' || message.trim().length < 5}>
            {status === 'sending' ? 'Sending…' : 'Send'}
          </button>
        </form>
      )}
    </dialog>
  )
}
