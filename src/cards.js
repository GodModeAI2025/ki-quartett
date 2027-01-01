import { measurements } from './measurements.js'

export const benchmarks = [
  ['Briefcase · Büroaufgaben', 15],
  ['AutomationBench · Abläufe', 5],
  ['GDP.pdf · Dokumente', 5],
  ['FrontierCode · Codeänderungen', 15],
  ['Terminal-Bench · Konsole', 10],
  ['Terminal-Bench Science', 15],
  ['FrontierPhysics · Physik', 10],
  ['Omniscience · richtige Antworten', 10],
  ['Omniscience · ohne Halluzination', 5],
  ['HLE-Diamond · Fachfragen', 10],
]

export const sum = (values) => values.reduce((total, value) => total + value, 0)
export function speedResult([, short, medium, long, multi]) {
  const single = [short, medium, long].filter((v) => v !== null)
  return (sum(single) + 3 * multi) / (single.length + 3)
}

// Spielskala für den Paarvergleich. Die übrigen Teiltests liegen bereits in Prozent vor.
export const eloPercent = (elo) => Math.max(0, Math.min(100, (elo - 500) / 20))
export function weightedScore(v, i) {
  const percent = i === 0 ? eloPercent(v) : v
  return (percent * benchmarks[i][1]) / 100
}

export const categories = [
  'Intelligenz',
  'Geschwindigkeit',
  'Preis pro Aufgabe',
  'Transparenz',
  'Veröffentlichung',
  'Prompts / Woche',
]
const months = [
  'Jan.',
  'Feb.',
  'März',
  'Apr.',
  'Mai',
  'Juni',
  'Juli',
  'Aug.',
  'Sept.',
  'Okt.',
  'Nov.',
  'Dez.',
]
export function display(n, col) {
  if (n === null) return 'k. A.'
  if (n === Infinity) return 'Unbegrenzt'
  if (col === 1) return n + ' tok/s'
  if (col === 2) return n.toFixed(2).replace('.', ',') + ' $'
  if (col === 4) return months[(n % 100) - 1] + ' ' + Math.floor(n / 100)
  return String(n)
}
export const cards = [
  ['Anthropic', 'Claude Fable 5.2', 65, 111, 26.54, null, 202611, 60],
  ['Anthropic', 'Claude Opus 5.5', 59, 116, 10.04, null, 202609, 120],
  ['Anthropic', 'Claude Sonnet 5.5', 55, 142, 10.02, null, 202609, 240],
  ['Anthropic', 'Claude Haiku 5.5', 37, 254, 0.41, null, 202610, Infinity],

  ['OpenAI', 'GPT-6.2 Astra', 62, 40, 4, null, 202611, 60],
  ['OpenAI', 'GPT-6.2 Sol', 57, 62, 1.01, null, 202611, 240],
  ['OpenAI', 'GPT-6.1 Terra', 51, 61, 0.96, null, 202610, 490],
  ['OpenAI', 'GPT-6 Luna', 28, 154, 0.15, null, 202609, Infinity],

  ['Google', 'Gemini 4 Neon', 62, 97, 6.44, null, 202611, 160],
  ['Google', 'Gemini 4 Carbon', 60, 55, 7.76, null, 202610, 120],
  ['Google', 'Gemini 4 Hydrogen', 54, 169, 3.16, null, 202611, 330],
  ['Amazon', 'Ergo', 38, 337, 1.67, [5, [0, 0, 0, 0], 1], 202612, 620],

  ['Meta', 'Muse Wonder', 44, 83, 6.95, null, 202610, 120],
  ['Meta', 'Muse Spark 1.3', 37, 110, 2.39, null, 202609, 470],
  ['Nemotron', '3.5 Super VL', 14, 326, 0.51, [6, [2, 1, 2, 1], 6], 202610, 0],
  ['Nemotron', '3 Ultra 550B A55B', 12, 179, 2.5, [6, [2, 1, 2, 1], 6], 202606, 0],

  ['Mistral', 'Large 4', 26, 108, 2.06, [5, [0, 0, 0, 0], 2], 202610, 890],
  ['Mistral', 'Medium 3.5', 5, 140, 1.04, [5, [0, 0, 0, 0], 1], 202604, 330],
  ['Mistral', 'Small 4', 4, 142, 0.04, [6, [0, 0, 0, 0], 1], 202603, Infinity],
  ['Swiss AI Initiative', 'Apertus v1.5 70B', null, 76, null, 89, 202607, Infinity],

  ['Xiaomi', 'MiMo V2.6 Pro', 30, 57, 0.26, [6, [0, 0, 1, 0], 3], 202609, Infinity],
  ['Xiaomi', 'MiMo V2.6 Flash', 27, 36, 0.13, [6, [0, 0, 1, 0], 3], 202609, Infinity],
  ['Z.ai', 'GLM 5.4', 42, 100, 5.08, null, 202612, 400],
  ['Z.ai', 'GLM 5.3 Flash', 28, 58, 0.58, [6, [0, 0, 0, 0], 2], 202608, Infinity],

  ['MiniMax', 'M4', 47, 149, 1.74, null, 202612, Infinity],
  ['MiniMax', 'M3.1 Flash', 29, 147, 0.49, [4, [0, 0, 0, 0], 1], 202610, Infinity],
  ['Moonshot AI', 'Kimi K3.1 Pro', 47, 32, 3.68, [4, [0, 0, 0, 0], 2], 202610, 490],
  ['SpaceXSI', 'Grok 4.7', 35, 86, 7.77, null, 202609, 310],

  ['DeepSeek', 'V4 Pro', 23, 91, 1.77, [6, [0, 0, 0, 0], 2], 202608, Infinity],
  ['DeepSeek', 'V4.1 Flash', 32, 202, 0.6, [6, [0, 0, 0, 0], 2], 202610, Infinity],
  ['Alibaba', 'Qwen 4 Max', 43, 95, 3.27, null, 202611, 440],
  ['Alibaba', 'Qwen 3.8 Flash', 28, 97, 0.57, 39, 202608, Infinity],

  ['Anthropic', 'Claude Opus 5.6', 65, 122, 11.54, null, 202612, 120],
  ['Anthropic', 'Claude Sonnet 5.6', 59, 165, 7.96, null, 202612, 240],
  ['SpaceXSI', 'Grok 5', 60, 120, 6.97, null, 202612, null],
  ['OpenAI', 'GPT-6.3 Astra', 61, 45, 9.33, null, 202612, 60],
].map(([maker, name, ...stats], i) => {
  const code = 'ABCDEFGHI'[i >> 2] + ((i % 4) + 1)
  const data = measurements[code]
  const previous = stats.slice(0, 3)
  if (data) {
    if (!data.tests.includes(null)) stats[0] = Math.round(sum(data.tests.map(weightedScore)))
    stats[1] = Math.round(sum(data.speed.map(speedResult)) / data.speed.length)
    if (data.costs) stats[2] = Number(sum(data.costs).toFixed(2))
  }
  // Trainingsdaten: Zugang und Lizenz je für Grundtraining und Nachtraining.
  const [access, training, method] = Array.isArray(stats[3]) ? stats[3] : []
  const openness = training ? [access, sum(training) / 2, method] : null
  if (openness) stats[3] = Math.round((sum(openness) / 18) * 100)
  return { maker, name, stats, openness, training, code, data, previous }
})
