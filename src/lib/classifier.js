import { preprocess } from './preprocess.js'

let worker = null
let nextId = 0
const pending = new Map()
let progressListener = null

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') {
        progressListener?.(data.progress)
        return
      }
      const job = pending.get(data.id)
      if (!job) return
      pending.delete(data.id)
      if (data.type === 'result') job.resolve({ scores: data.scores, thresholds: data.thresholds, demo: data.demo })
      else job.reject(new Error(data.message))
    }
  }
  return worker
}

export function classify(text, onProgress) {
  progressListener = onProgress
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    getWorker().postMessage({ id, text: preprocess(text) })
  })
}
