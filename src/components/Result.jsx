import { forwardRef, useState } from 'react'
import { drawResultImage } from '../lib/shareImage.js'
import { typeStyle } from '../lib/types.js'
import { Glyph } from './Sections.jsx'

// Wraps the phrases the language model quoted in <mark>.
function highlight(paragraph, phrases) {
  if (!phrases.length) return paragraph
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(${escaped.join('|')})`, 'gi')
  return paragraph.split(re).map((part, i) => {
    const idx = phrases.findIndex((p) => p.toLowerCase() === part.toLowerCase())
    if (idx === -1) return part
    return <mark key={i} className={idx % 2 ? 'alt' : ''}>“{part}”</mark>
  })
}

const SAMPLE_EXPLANATION = {
  paragraphs: [
    'Phrases like crowds wear me out point toward introversion. You talk more about possibilities than events, and often wonder what if, which strengthens the intuitive side.',
    'When you describe decisions, you focus on how people will feel, which supports Feeling (F). Taking changed plans in stride supports Perceiving (P).',
  ],
  highlights: ['crowds wear me out', 'what if'],
}

const Result = forwardRef(function Result({ result, isSample, demo, explanation, onTryAgain, onReport }, ref) {
  const exp = isSample ? { status: 'done', ...SAMPLE_EXPLANATION } : explanation
  const st = typeStyle(result.type)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const shareText = `I got ${result.type} (${result.name}) on Between the Lines. What does your writing say about you?`
  const fileName = `between-the-lines-${result.type}.png`

  async function download() {
    setBusy(true)
    try {
      const blob = await drawResultImage(result)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } finally {
      setBusy(false)
    }
  }

  async function share() {
    setBusy(true)
    const url = window.location.origin
    try {
      if (navigator.share) {
        const blob = await drawResultImage(result)
        const file = new File([blob], fileName, { type: 'image/png' })
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], text: `${shareText} ${url}` })
        } else {
          await navigator.share({ title: 'Between the Lines', text: shareText, url })
        }
      } else {
        await navigator.clipboard.writeText(`${shareText} ${url}`)
        flash('Copied! Paste it anywhere to share.')
      }
    } catch (err) {
      if (err?.name !== 'AbortError') flash('Sharing is not available here. Try “Download image” instead.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section ref={ref} id="result" className="container layer result" aria-live="polite">
      <div className="result-head">
        <p className="eyebrow">{isSample ? 'Sample result' : 'Your result'}</p>
        <h2 className="h2">{isSample ? "Here's what your result card looks like." : 'This is what we read between your lines.'}</h2>
      </div>

      <div className="type-card" key={result.type + (isSample ? '-s' : '')} style={{ '--card-bg': st.bg, '--card-accent': st.accent }}>
        <div className="type-top">
          <div>
            <div className="family"><Glyph path={st.glyph} size={22} color={st.accent} />{st.family}</div>
            <div className="type-kicker" style={{ marginTop: 14 }}>Predicted type</div>
            <div className="type-code">{result.type}</div>
            <div className="type-name">{result.name}</div>
            <p className="type-desc">{result.description}</p>
          </div>
          {(isSample || demo) && <span className="tag">{isSample ? 'Sample data' : 'Demo mode'}</span>}
        </div>
        <div className="bars">
          {result.axes.map((a) => {
            const pct = Math.round(a.confidence * 100)
            return (
              <div key={a.first}>
                <div className="bar-labels">
                  {a.firstWins ? (
                    <>
                      <span><b>{a.first}</b> · {a.firstLabel} {pct}%</span>
                      <span>{a.secondLabel} · {a.second}</span>
                    </>
                  ) : (
                    <>
                      <span>{a.firstLabel} · {a.first}</span>
                      <span><b>{a.second}</b> · {a.secondLabel} {pct}%</span>
                    </>
                  )}
                </div>
                <div className={`bar-track${a.firstWins ? '' : ' right'}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${a.label} ${pct}%`}>
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
        {!isSample && (
          <div className="actions">
            <button type="button" className="action primary" onClick={share} disabled={busy}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2v9M5 6l4-4 4 4M3 10v5h12v-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Share
            </button>
            <button type="button" className="action" onClick={download} disabled={busy}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2v9M5 7l4 4 4-4M3 15h12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Download image
            </button>
            <button type="button" className="action" onClick={onTryAgain}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9a6 6 0 1 0 2-4.5M3 2v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Try again
            </button>
          </div>
        )}
        <div className="toast" role="status" aria-live="polite">{toast}</div>
      </div>

      <div className="explain" key={'e-' + result.type + (isSample ? '-s' : '')}>
        <div className="explain-head">
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect x="1" y="1" width="34" height="34" rx="10" fill={st.accent} />
            <path d="M11 13h14M11 18h10M11 23h6" stroke="#231815" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <h3>Why did the model say that?</h3>
        </div>

        {exp.status === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-label="Writing the explanation">
            <p className="explain-wait">The language model is writing your explanation. This can take up to a minute…</p>
            <div className="skeleton" style={{ width: '95%' }} />
            <div className="skeleton" style={{ width: '88%' }} />
            <div className="skeleton" style={{ width: '70%' }} />
          </div>
        )}
        {exp.status === 'error' && <p>{exp.message}</p>}
        {exp.status === 'done' && exp.paragraphs.map((p, i) => <p key={i}>{highlight(p, exp.highlights)}</p>)}

        <div className="explain-foot">
          Explanation generated by a language model{isSample ? ' · sample text' : ''}
        </div>
      </div>

      {!isSample && (
        <p className="report-line">
          Something look off?{' '}
          <button type="button" className="link-btn" onClick={onReport}>Let us know</button>
        </p>
      )}
    </section>
  )
})

export default Result
