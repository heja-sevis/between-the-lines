// The four MBTI axes. The model outputs one probability per axis:
// the probability of the FIRST letter (I, N, T, J).
export const AXES = [
  { first: 'I', second: 'E', firstLabel: 'Introverted', secondLabel: 'Extraverted', question: 'Introverted or extraverted?' },
  { first: 'N', second: 'S', firstLabel: 'Intuitive', secondLabel: 'Sensing', question: 'Intuition or sensing?' },
  { first: 'T', second: 'F', firstLabel: 'Thinking', secondLabel: 'Feeling', question: 'Thinking or feeling?' },
  { first: 'J', second: 'P', firstLabel: 'Judging', secondLabel: 'Perceiving', question: 'Planning or going with the flow?' },
]

export const TYPE_NAMES = {
  INTJ: 'The Architect', INTP: 'The Logician', ENTJ: 'The Commander', ENTP: 'The Debater',
  INFJ: 'The Advocate', INFP: 'The Mediator', ENFJ: 'The Protagonist', ENFP: 'The Campaigner',
  ISTJ: 'The Logistician', ISFJ: 'The Defender', ESTJ: 'The Executive', ESFJ: 'The Consul',
  ISTP: 'The Virtuoso', ISFP: 'The Adventurer', ESTP: 'The Entrepreneur', ESFP: 'The Entertainer',
}

// Short, original one-line summaries shown under the type name.
export const TYPE_DESCRIPTIONS = {
  INTJ: 'A strategic planner who likes to understand the system before improving it.',
  INTP: 'A curious analyst who enjoys taking ideas apart to see how they work.',
  ENTJ: 'A decisive organizer who turns goals into plans and plans into action.',
  ENTP: 'A quick-witted explorer of ideas who loves a good debate.',
  INFJ: 'A quiet idealist guided by strong values and a sense of meaning.',
  INFP: 'An imaginative soul who cares deeply about authenticity and people.',
  ENFJ: 'A warm motivator who brings people together and helps them grow.',
  ENFP: 'An enthusiastic free spirit who sees possibilities everywhere.',
  ISTJ: 'A dependable realist who values facts, order and keeping promises.',
  ISFJ: 'A caring protector who quietly looks after the people around them.',
  ESTJ: 'A practical organizer who likes clear rules and getting things done.',
  ESFJ: 'A sociable helper who keeps traditions and makes everyone feel included.',
  ISTP: 'A calm problem-solver who learns best by taking things into their own hands.',
  ISFP: 'A gentle artist who lives in the moment and follows their own values.',
  ESTP: 'An energetic doer who thrives on action and thinks on their feet.',
  ESFP: 'A spontaneous entertainer who brings energy and fun to every room.',
}

export const ALL_TYPES = Object.keys(TYPE_NAMES)

// Rescales p so that the axis threshold t sits at 50%: the shown percentage
// then always agrees with the chosen letter.
function rescale(p, t) {
  if (!(t > 0 && t < 1)) return p
  return p >= t ? 0.5 + (0.5 * (p - t)) / (1 - t) : (0.5 * p) / t
}

// scores: { I: 0.72, N: 0.81, T: 0.36, J: 0.42 } -> type + per-axis details
// thresholds (optional): per-axis decision thresholds tuned on validation data.
export function buildResult(scores, thresholds = null) {
  const axes = AXES.map((axis) => {
    const raw = Number(scores[axis.first] ?? 0.5)
    const p = rescale(raw, Number(thresholds?.[axis.first] ?? 0.5))
    const firstWins = p >= 0.5
    return {
      ...axis,
      p,
      firstWins,
      letter: firstWins ? axis.first : axis.second,
      label: firstWins ? axis.firstLabel : axis.secondLabel,
      confidence: firstWins ? p : 1 - p,
    }
  })
  const type = axes.map((a) => a.letter).join('')
  return { type, name: TYPE_NAMES[type], description: TYPE_DESCRIPTIONS[type], axes }
}

// Shown before the user submits anything (clearly labelled as sample data).
export const SAMPLE_RESULT = buildResult({ I: 0.72, N: 0.81, T: 0.36, J: 0.42 })

// Four families (by the 2nd and 3rd/4th letters), each with its own colours and symbol.
export const FAMILIES = {
  NT: {
    name: 'Analysts', accent: '#A5BCD6',
    glyph: 'M24 4 L42 14 L42 34 L24 44 L6 34 L6 14 Z M30 24 A6 6 0 1 1 18 24 A6 6 0 1 1 30 24 Z',
  },
  NF: {
    name: 'Diplomats', accent: '#F9D8E1',
    glyph: 'M30 24 A12 12 0 1 1 6 24 A12 12 0 1 1 30 24 Z M42 24 A12 12 0 1 1 18 24 A12 12 0 1 1 42 24 Z',
  },
  SJ: {
    name: 'Sentinels', accent: '#EBD9A9',
    glyph: 'M24 4 L40 10 V24 C40 34 33 41 24 44 C15 41 8 34 8 24 V10 Z M17 24 L22 29 L31 19',
  },
  SP: {
    name: 'Explorers', accent: '#B9DCCF',
    glyph: 'M42 24 A18 18 0 1 1 6 24 A18 18 0 1 1 42 24 Z M24 10 L28 24 L24 38 L20 24 Z',
  },
}

// Each type gets its own shade within its family colour.
export const TYPE_COLORS = {
  INTJ: '#1E2A44', INTP: '#24324D', ENTJ: '#2A2A4F', ENTP: '#1F3550',
  INFJ: '#3F0A2A', INFP: '#4C0220', ENFJ: '#55102A', ENFP: '#4A0F38',
  ISTJ: '#3B2620', ISFJ: '#4A2E27', ESTJ: '#42291C', ESFJ: '#4F3024',
  ISTP: '#173533', ISFP: '#1F3B3A', ESTP: '#1B3A2E', ESFP: '#24403A',
}

export function familyOf(type) {
  if (type[1] === 'N') return type[2] === 'T' ? 'NT' : 'NF'
  return type[3] === 'J' ? 'SJ' : 'SP'
}

export function typeStyle(type) {
  const fam = FAMILIES[familyOf(type)]
  return { bg: TYPE_COLORS[type], accent: fam.accent, family: fam.name, glyph: fam.glyph }
}
