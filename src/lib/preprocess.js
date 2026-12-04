// Must match the cleaning used when training the model (see the training notebook).
// Type names are masked so the model cannot "cheat" by reading "as an INFJ...".
const URL_RE = /https?:\/\/\S+|www\.\S+/gi
const TYPE_RE = /\b[IEX][NSX][TFX][JPX]s?\b/gi

export function preprocess(text) {
  return text
    .replace(URL_RE, ' <url> ')
    .replace(TYPE_RE, ' <type> ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const MIN_CHARS = 300
