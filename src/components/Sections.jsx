import { useEffect, useState } from 'react'
import { AXES, ALL_TYPES, FAMILIES, TYPE_NAMES, TYPE_DESCRIPTIONS, familyOf, typeStyle } from '../lib/types.js'

export function Glyph({ path, size = 28, color = 'currentColor' }) {
  return (
    <svg className="glyph" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="blob blob-4" />
      <div className="blob blob-5" />
      <span className="float-letter" style={{ top: 120, left: '46%', fontSize: 34, animationDuration: '7s' }}>N</span>
      <span className="float-letter" style={{ top: 640, left: '6%', fontSize: 46, animationDuration: '9s' }}>J</span>
      <span className="float-letter" style={{ top: 700, right: '8%', fontSize: 40 }}>E</span>
    </div>
  )
}

function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  return (
    <button type="button" className="theme-btn" onClick={onToggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      )}
    </button>
  )
}

export function Header({ theme, onToggleTheme }) {
  return (
    <header className="container layer header">
      <a href="#" className="logo">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <circle cx="17" cy="17" r="16" fill="#4D0E12" />
          <path d="M9 14h16M9 19h11M9 24h7" stroke="#F9D8E1" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <span>Between the Lines</span>
      </a>
      <nav className="nav" aria-label="Main">
        <a href="#how">How it works</a>
        <a href="#types">Types</a>
        <a href="#method">Method</a>
        <a href="#about">About</a>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <a href="#test" className="pill">Take the test</a>
      </nav>
    </header>
  )
}

export function AxesBand() {
  return (
    <section className="band layer">
      <div className="container band-grid">
        {AXES.map((a) => (
          <div className="band-item" key={a.first}>
            <b>{a.first} / {a.second}</b>
            <span>{a.question}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

const MARQUEE_COLORS = ['var(--rose)', 'var(--cerulean)', 'var(--cream)']
const ORDER = ['INFP', 'ENTJ', 'ISFJ', 'ESTP', 'INTJ', 'ENFP', 'ISTP', 'ESFJ', 'INFJ', 'ENTP', 'ISTJ', 'ESFP', 'INTP', 'ENFJ', 'ISFP', 'ESTJ']

export function Marquee() {
  const list = ORDER.filter((t) => ALL_TYPES.includes(t))
  return (
    <div className="marquee layer" aria-hidden="true">
      <div className="marquee-track">
        {[...list, ...list].map((t, i) => (
          <span key={i} style={{ color: MARQUEE_COLORS[i % 3] }}>{t}</span>
        ))}
      </div>
    </div>
  )
}

export function HowItWorks() {
  const steps = [
    { n: '01', title: 'Write', color: 'var(--rose)', text: 'A few paragraphs about yourself, your days or the way you make decisions.' },
    { n: '02', title: 'Analyze', color: 'var(--cerulean)', text: 'A fine-tuned DistilBERT model predicts each of the four axes separately, right in your browser.' },
    { n: '03', title: 'Explain', color: 'var(--cream)', text: 'A language model explains the result, pointing to concrete phrases from your text.' },
  ]
  return (
    <section id="how" className="how layer">
      <div className="container how-inner">
        <h2 className="h2">Three steps to your result.</h2>
        <div className="steps">
          {steps.map((s) => (
            <div className="step" key={s.n} style={{ borderColor: s.color }}>
              <div className="step-num" style={{ color: s.color }}>{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const FAMILY_ORDER = ['NT', 'NF', 'SJ', 'SP']
const FAMILY_BLURBS = {
  NT: 'Logic, systems and big ideas.',
  NF: 'Values, meaning and people.',
  SJ: 'Duty, structure and reliability.',
  SP: 'Action, freedom and the present moment.',
}

export function Gallery({ myType }) {
  const [open, setOpen] = useState({})

  // After a prediction, open the family that contains the visitor's type.
  useEffect(() => {
    if (myType) setOpen((o) => ({ ...o, [familyOf(myType)]: true }))
  }, [myType])

  return (
    <section id="types" className="container layer gallery">
      <div className="gallery-head">
        <p className="eyebrow">All 16 types</p>
        <h2 className="h2">Four families, sixteen types.</h2>
        <p>Each type belongs to one of four families, based on its middle letters. Open a family to see its types. Your predicted type is highlighted after you take the test.</p>
      </div>
      <div className="fam-list">
        {FAMILY_ORDER.map((fk) => {
          const fam = FAMILIES[fk]
          const types = ALL_TYPES.filter((t) => familyOf(t) === fk)
          const isOpen = !!open[fk]
          return (
            <details
              className="fam"
              key={fk}
              open={isOpen}
              onToggle={(e) => {
                const now = e.currentTarget.open
                if (now !== isOpen) setOpen((o) => ({ ...o, [fk]: now }))
              }}
            >
              <summary className="fam-title">
                <span className="fam-name">{fam.name}</span>
                <span className="fam-blurb">{FAMILY_BLURBS[fk]}</span>
                <span className="fam-codes">{types.join(' · ')}</span>
                <svg className="fam-chevron" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 7l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </summary>
              <div className="fam-grid">
                {types.map((t) => {
                  const st = typeStyle(t)
                  const mine = t === myType
                  return (
                    <article key={t} className={`tcard${mine ? ' mine' : ''}`} style={{ '--card-bg': st.bg, '--card-accent': st.accent }}>
                      <div className="tcard-code">{t}</div>
                      <div className="tcard-name">{TYPE_NAMES[t]}</div>
                      <p>{TYPE_DESCRIPTIONS[t]}</p>
                      {mine && <span className="tcard-you">Your result</span>}
                    </article>
                  )
                })}
              </div>
            </details>
          )
        })}
      </div>
    </section>
  )
}

// Mean macro F1 over the four axes, on the same 100 test users (see notebooks/mbti_training.ipynb).
const METRICS = { baseline: '0.73', distilbert: '0.68', llm: '0.80' }

export function Method() {
  return (
    <section id="method" className="container layer method">
      <div className="method-head">
        <div>
          <p className="eyebrow">Method</p>
          <h2 className="h2">Three models, one question.</h2>
        </div>
        <p>
          How does a small model fine-tuned on the Kaggle MBTI dataset compare with a large language model that was never
          trained for the task?
        </p>
      </div>
      <div className="cards">
        <article className="card card-1">
          <span className="kicker">Baseline</span>
          <h3>TF-IDF + Logistic Regression</h3>
          <p>A classic approach built on word frequencies; the reference point for comparison.</p>
          <div className="metric">Macro F1: <b>{METRICS.baseline}</b></div>
        </article>
        <article className="card card-2">
          <span className="kicker">Fine-tuned</span>
          <h3>DistilBERT</h3>
          <p>A transformer trained with a separate output for each axis; it powers the predictions on this site.</p>
          <div className="metric">Macro F1: <b>{METRICS.distilbert}</b></div>
        </article>
        <article className="card card-3">
          <span className="kicker">Zero-shot</span>
          <h3>Large language model</h3>
          <p>Predicts a type from instructions alone, with no training, and explains its answer.</p>
          <div className="metric">Macro F1: <b>{METRICS.llm}</b></div>
        </article>
      </div>
    </section>
  )
}

export function Note() {
  return (
    <section id="about" className="container layer note">
      <div className="note-box">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ flex: 'none', color: 'var(--band-strong)' }}>
          <circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M22 13v12M22 30v1" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <p>
          <b>A quick note:</b> MBTI is a scientifically contested model, and this site is not a psychological assessment.
          It's a Course Project exploring how much personality signal can be read from text. The classifier runs in your
          browser. To write the explanation, your text is sent once to Google's Gemini. Unless you untick the "save"
          box under the form, your text, the predicted type and the explanation are stored without your name, email or
          IP address, used only for this Course Project and deleted when it ends.
        </p>
      </div>
    </section>
  )
}

export function Footer({ onReport }) {
  return (
    <footer className="footer layer">
      <div className="container footer-inner">
        <span><b>Between the Lines</b> · A Natural Language Processing Course Project</span>
        <button type="button" className="link-btn" onClick={onReport}>Report a problem</button>
        <span>By Heja · 2026</span>
      </div>
    </footer>
  )
}
