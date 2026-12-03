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

export const ALL_TYPES = Object.keys(TYPE_NAMES)

// scores: { I: 0.72, N: 0.81, T: 0.36, J: 0.42 } -> type + per-axis details
export function buildResult(scores) {
  const axes = AXES.map((axis) => {
    const p = Number(scores[axis.first] ?? 0.5)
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
  return { type, name: TYPE_NAMES[type], axes }
}

// Shown before the user submits anything (clearly labelled as sample data).
export const SAMPLE_RESULT = buildResult({ I: 0.72, N: 0.81, T: 0.36, J: 0.42 })
