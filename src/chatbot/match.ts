import type { BotConfig } from './types'

/** Lower case, with one space between words. */
export const plain = (text: string) =>
  ` ${text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()} `

/** True when one letter was added, missed, changed or swapped with the next. */
function nearly(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

function bestStep(config: BotConfig, text: string) {
  let best = ''
  let bestScore = 0
  for (const { words, step } of config.topics) {
    const score = words.reduce((sum, w) => {
      const found = w.endsWith('*') ? text.includes(` ${w.slice(0, -1)}`) : text.includes(` ${w} `)
      return found ? sum + w.length : sum
    }, 0)
    if (score > bestScore) [best, bestScore] = [step, score]
  }
  return best
}

/** Finds the step that best fits a typed question, or the fallback step. */
export function findStep(config: BotConfig, question: string): string {
  // A phone number means "call me"
  if (question.replace(/[\s()+.-]/g, '').match(/\d{10,}/)) return config.callback

  const text = plain(question)
  const found = bestStep(config, text)
  if (found) return found

  // Nothing fits, so allow for small spelling mistakes in longer words
  const known = [...new Set(config.topics.flatMap((t) => t.words.map((w) => w.replace('*', ''))))].filter(
    (w) => w.length > 4 && !w.includes(' '),
  )
  const fixed = text.replace(/\p{L}{5,}/gu, (word) => known.find((k) => nearly(word, k)) ?? word)
  return bestStep(config, fixed) || config.fallback
}
