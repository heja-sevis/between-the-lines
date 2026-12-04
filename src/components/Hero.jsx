import { MIN_CHARS } from '../lib/preprocess.js'

const IDEAS = [
  'What does your ideal weekend look like?',
  'How do you usually make a tough decision?',
  'What do you do when your plans suddenly change?',
  'What kind of people do you enjoy spending time with?',
  'How do you recharge after a long day?',
  'What have you been curious about lately?',
]

const DEFAULT_PLACEHOLDER =
  "e.g. On weekends I'd rather stay in with a book. Crowds wear me out, but I love long conversations with close friends…"

export default function Hero({ text, setText, onSubmit, status, progress, error, saveConsent, setSaveConsent }) {
  const length = text.trim().length
  const busy = status === 'loading'
  const enough = length >= MIN_CHARS

  function handleSubmit(e) {
    e.preventDefault()
    if (enough && !busy) onSubmit()
  }

  let buttonLabel = 'Predict my type'
  if (busy) buttonLabel = progress != null && progress < 100 ? `Loading model… ${Math.round(progress)}%` : 'Reading your text…'

  return (
    <section id="test" className="container layer hero">
      <div className="hero-copy">
        <p className="eyebrow" style={{ marginBottom: 18 }}>Personality prediction with NLP</p>
        <h1>Your words give you away.</h1>
        <svg className="wave" width="180" height="14" viewBox="0 0 180 14" aria-hidden="true">
          <path d="M2 7c11-8 22 8 33 0s22-8 33 0 22 8 33 0 22-8 33 0 22 8 33 0" fill="none" stroke="var(--strong)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="lead">
          Write a few paragraphs about yourself. Our model reads the clues in your text to predict your MBTI type, and a
          language model explains how it got there.
        </p>
        <div className="stats">
          <div><b>16</b>personality types</div>
          <div><b>4</b>separate axes</div>
          <div><b>1</b>language model that explains</div>
        </div>
      </div>

      <div className="form-wrap">
        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="entry">Tell us about yourself</label>
          <details className="inspire">
            <summary>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Need inspiration? <span>(optional)</span>
            </summary>
            <div className="inspire-body">
              You can write about anything. If you're not sure where to start, these might help. No need to answer them:
              <ul>
                {IDEAS.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          </details>
          <textarea
            id="entry"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={DEFAULT_PLACEHOLDER}
            aria-describedby="entry-count"
          />
          <div className="form-foot">
            <span id="entry-count" className={`count${enough ? ' ok' : ''}`}>
              {length} / at least {MIN_CHARS} characters
            </span>
            <button type="submit" className="submit" disabled={!enough || busy}>
              {buttonLabel}
              <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
                <path d="M1 7h17M12 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <label className="consent">
            <input type="checkbox" checked={saveConsent} onChange={(e) => setSaveConsent(e.target.checked)} />
            <span>
              Save my text and result anonymously to help improve this course project <em>(optional)</em>.{' '}
              <a href="#about">What is saved?</a>
            </span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
        <div className="badge" aria-hidden="true">16 TYPES<br />4 AXES<br />1 TEXT</div>
      </div>
    </section>
  )
}
