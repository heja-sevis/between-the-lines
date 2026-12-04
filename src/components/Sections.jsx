import { AXES, ALL_TYPES } from '../lib/types.js'

export function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="blob blob-4" />
      <div className="blob blob-5" />
      <span className="float-letter" style={{ top: 120, left: '46%', fontSize: 34, color: 'var(--sceptre)', animationDuration: '7s' }}>N</span>
      <span className="float-letter" style={{ top: 640, left: '6%', fontSize: 46, color: 'var(--cherry)', animationDuration: '9s' }}>J</span>
      <span className="float-letter" style={{ top: 700, right: '8%', fontSize: 40, color: 'var(--soil)' }}>E</span>
    </div>
  )
}

export function Header() {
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
        <a href="#method">Method</a>
        <a href="#about">About</a>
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
        <article className="card" style={{ background: 'var(--rose)' }}>
          <span className="kicker" style={{ color: 'var(--cherry)' }}>Baseline</span>
          <h3>TF-IDF + Logistic Regression</h3>
          <p style={{ color: 'var(--soil)' }}>A classic approach built on word frequencies; the reference point for comparison.</p>
          <div className="metric">Macro F1: <b>{METRICS.baseline}</b></div>
        </article>
        <article className="card" style={{ background: 'var(--cerulean)' }}>
          <span className="kicker">Fine-tuned</span>
          <h3>DistilBERT</h3>
          <p>A transformer trained with a separate output for each axis; it powers the predictions on this site.</p>
          <div className="metric">Macro F1: <b>{METRICS.distilbert}</b></div>
        </article>
        <article className="card" style={{ background: 'var(--soil)', color: 'var(--cream)' }}>
          <span className="kicker" style={{ color: 'var(--rose)' }}>Zero-shot</span>
          <h3>Large language model</h3>
          <p>Predicts a type from instructions alone, with no training, and explains its answer.</p>
          <div className="metric" style={{ borderTopColor: 'rgba(245,239,198,.25)' }}>Macro F1: <b>{METRICS.llm}</b></div>
        </article>
      </div>
    </section>
  )
}

export function Note() {
  return (
    <section id="about" className="container layer note">
      <div className="note-box">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ flex: 'none' }}>
          <circle cx="22" cy="22" r="20" fill="none" stroke="#4C0220" strokeWidth="2.2" />
          <path d="M22 13v12M22 30v1" stroke="#4C0220" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <p>
          <b>A quick note:</b> MBTI is a scientifically contested model, and this site is not a psychological assessment.
          It's a course project exploring how much personality signal can be read from text. The classifier runs in your
          browser. To write the explanation, your text is sent once to Google's Gemini. Your text is saved only if you
          tick the "save" box: then your text, the predicted type and the explanation are stored without your name,
          email or IP address, used only for this course project and deleted when it ends.
        </p>
      </div>
    </section>
  )
}

export function Footer({ onReport }) {
  return (
    <footer className="footer layer">
      <div className="container footer-inner">
        <span><b>Between the Lines</b> · A Natural Language Processing course project</span>
        <button type="button" className="link-btn" onClick={onReport}>Report a problem</button>
        <span>By Heja · 2026</span>
      </div>
    </footer>
  )
}
