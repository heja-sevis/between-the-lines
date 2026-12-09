// Runs the classifier off the main thread so the page never freezes.
// The ONNX Runtime files are served from this site instead of a CDN, so the
// version always matches the library and nothing depends on a third party.
import ortWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import ortMjsUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'

// Trained model on the Hugging Face Hub. Set VITE_MODEL_ID= (empty) to force demo mode.
const MODEL_ID = import.meta.env.VITE_MODEL_ID ?? 'bellaares/mbti-distilbert-onnx'

let classifierPromise = null

async function getClassifier() {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const { pipeline, env } = await import('@huggingface/transformers')
      env.backends.onnx.wasm.wasmPaths = { wasm: ortWasmUrl, mjs: ortMjsUrl }
      let modelId = MODEL_ID
      // A path such as "/models/mbti" loads the model from this site's own public/ folder
      // instead of the Hugging Face Hub.
      if (MODEL_ID.startsWith('/')) {
        const cut = MODEL_ID.lastIndexOf('/')
        env.allowLocalModels = true
        env.allowRemoteModels = false
        env.localModelPath = MODEL_ID.slice(0, cut + 1)
        modelId = MODEL_ID.slice(cut + 1)
      }
      return pipeline('text-classification', modelId, {
        dtype: 'q8',
        progress_callback: (p) => {
          if (p.status === 'progress' && String(p.file).endsWith('.onnx')) {
            self.postMessage({ type: 'progress', progress: p.progress })
          }
        },
      })
    })()
    classifierPromise.catch(() => { classifierPromise = null })
  }
  return classifierPromise
}

// Long texts are cut into pieces the size the model was trained on (256 tokens incl. [CLS]/[SEP]),
// so nothing the visitor wrote is ignored. A tiny last piece is dropped, as in training.
const CHUNK_TOKENS = 254
const MIN_CHUNK_TOKENS = 32
const MAX_CHUNKS = 8

function splitIntoChunks(tokenizer, text) {
  const ids = tokenizer.encode(text, { add_special_tokens: false })
  if (ids.length <= CHUNK_TOKENS) return [text]
  const pieces = []
  for (let i = 0; i < ids.length && pieces.length < MAX_CHUNKS; i += CHUNK_TOKENS) {
    pieces.push(ids.slice(i, i + CHUNK_TOKENS))
  }
  const kept = pieces.filter((p) => p.length >= MIN_CHUNK_TOKENS)
  return (kept.length ? kept : pieces.slice(0, 1)).map((p) => tokenizer.decode(p))
}

// Demo mode (no trained model yet): stable pseudo-random scores from the text.
function demoScores(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  const next = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507)) >>> 0) / 4294967296
  return { I: 0.2 + next() * 0.6, N: 0.2 + next() * 0.6, T: 0.2 + next() * 0.6, J: 0.2 + next() * 0.6 }
}

self.onmessage = async ({ data }) => {
  const { id, text } = data
  try {
    if (!MODEL_ID) {
      await new Promise((r) => setTimeout(r, 600))
      self.postMessage({ id, type: 'result', scores: demoScores(text), demo: true })
      return
    }
    const classifier = await getClassifier()
    const chunks = splitIntoChunks(classifier.tokenizer, text)
    // Score each chunk, then average the probabilities (as in the notebook's user-level test).
    const sums = {}
    for (const chunk of chunks) {
      const output = await classifier(chunk, { top_k: null })
      const list = Array.isArray(output[0]) ? output[0] : output
      for (const o of list) sums[o.label] = (sums[o.label] || 0) + o.score
    }
    const scores = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, v / chunks.length]))
    // Per-axis decision thresholds tuned in the notebook (saved in the model's config.json).
    const thresholds = classifier.model?.config?.mbti_thresholds || null
    self.postMessage({ id, type: 'result', scores, thresholds, chunks: chunks.length, demo: false })
  } catch (err) {
    self.postMessage({ id, type: 'error', message: String(err?.message || err) })
  }
}
