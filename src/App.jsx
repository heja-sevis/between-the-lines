import { useEffect, useRef, useState } from 'react'
import Hero from './components/Hero.jsx'
import Result from './components/Result.jsx'
import Feedback from './components/Feedback.jsx'
import { Background, Header, AxesBand, Marquee, HowItWorks, Gallery, Method, Note, Footer } from './components/Sections.jsx'
import { classify } from './lib/classifier.js'
import { buildResult, SAMPLE_RESULT } from './lib/types.js'

export default function App() {
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | done
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [demo, setDemo] = useState(false)
  const [explanation, setExplanation] = useState({ status: 'idle' })
  const resultRef = useRef(null)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* storage unavailable */ }
  }, [theme])
  // Ticked by default (the owner's choice); visitors can untick it before predicting.
  const [saveConsent, setSaveConsent] = useState(true)

  function tryAgain() {
    document.getElementById('test')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => document.getElementById('entry')?.focus({ preventScroll: true }), 500)
  }

  async function handleSubmit() {
    setStatus('loading')
    setError(null)
    setProgress(null)
    try {
      const { scores, thresholds, demo } = await classify(text, setProgress)
      const r = buildResult(scores, thresholds)
      setResult(r)
      setDemo(demo)
      setStatus('done')
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      fetchExplanation(r).then((paragraphs) => {
        if (saveConsent) saveSubmission(r, scores, demo, paragraphs)
      })
    } catch (err) {
      console.error(err)
      setStatus('idle')
      setError('The model could not be loaded. Check your connection and try again.')
    }
  }

  async function fetchExplanation(r) {
    setExplanation({ status: 'loading' })
    const body = JSON.stringify({
      text,
      type: r.type,
      axes: r.axes.map((a) => ({ letter: a.letter, label: a.label, confidence: a.confidence })),
    })
    try {
      let data
      // The first request after a quiet period is sometimes slow on Gemini's side,
      // so one automatic retry saves the visitor from pressing anything.
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const res = await fetch('/api/explain', { method: 'POST', headers: { 'content-type': 'application/json' }, body })
          data = await res.json()
          if (!res.ok) throw new Error(data.error || 'Request failed')
          break
        } catch (err) {
          if (attempt === 2) throw err
          await new Promise((resolve) => setTimeout(resolve, 1500))
        }
      }
      setExplanation({ status: 'done', paragraphs: data.paragraphs, highlights: data.highlights })
      return data.paragraphs
    } catch (err) {
      console.error(err)
      setExplanation({ status: 'error', message: 'The explanation is not available right now. Your prediction above is still valid.' })
      return null
    }
  }

  // Stores the text, prediction and explanation (only when the visitor opted in).
  function saveSubmission(r, scores, demo, paragraphs) {
    fetch('/api/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ consent: true, demo, text, type: r.type, scores, explanation: paragraphs }),
    }).catch((err) => console.error('save failed', err))
  }

  return (
    <div className="page">
      <Background />
      <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <main>
        <Hero
          text={text}
          setText={setText}
          onSubmit={handleSubmit}
          status={status}
          progress={progress}
          error={error}
          saveConsent={saveConsent}
          setSaveConsent={setSaveConsent}
        />
        <AxesBand />
        <Result
          ref={resultRef}
          result={result || SAMPLE_RESULT}
          isSample={!result}
          demo={demo}
          explanation={explanation}
          onTryAgain={tryAgain}
          onReport={() => setFeedbackOpen(true)}
        />
        <Marquee />
        <HowItWorks />
        <Gallery myType={result?.type} />
        <Method />
        <Note />
      </main>
      <Footer onReport={() => setFeedbackOpen(true)} />
      <Feedback
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        context={result ? `Predicted ${result.type}${demo ? ' (demo mode)' : ''}` : 'No prediction yet'}
      />
    </div>
  )
}
