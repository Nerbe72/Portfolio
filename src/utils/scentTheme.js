import { dispatchScentBlend } from './scentEvents.js'

export const SCENT_STORAGE_KEY = 'portfolio_scent_blend_v1'

export const SCENT_NOTES = [
  {
    key: 'bergamot',
    label: 'Bergamot',
    sub: '베르가못',
    rgbA: [0.98, 0.76, 0.28],
    rgbB: [0.88, 0.62, 0.18],
  },
  {
    key: 'fig',
    label: 'Fig Leaf',
    sub: '무화과 잎',
    rgbA: [0.30, 0.80, 0.56],
    rgbB: [0.18, 0.64, 0.44],
  },
  {
    key: 'iris',
    label: 'Iris',
    sub: '아이리스',
    rgbA: [0.68, 0.48, 0.96],
    rgbB: [0.50, 0.34, 0.82],
  },
  {
    key: 'sandalwood',
    label: 'Sandalwood',
    sub: '샌달우드',
    rgbA: [0.94, 0.44, 0.30],
    rgbB: [0.76, 0.30, 0.22],
  },
]

export const DEFAULT_SCENT_VALUES = {
  bergamot: 40,
  fig: 10,
  iris: 10,
  sandalwood: 60,
}

export function isDefaultScent(values) {
  return SCENT_NOTES.every((n) => values[n.key] === DEFAULT_SCENT_VALUES[n.key])
}

export function loadSavedScent() {
  try {
    const raw = localStorage.getItem(SCENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (SCENT_NOTES.every((n) => Number.isFinite(parsed[n.key]) && parsed[n.key] >= 0 && parsed[n.key] <= 100)) {
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return null
}

export function saveScent(values) {
  try {
    if (isDefaultScent(values)) {
      localStorage.removeItem(SCENT_STORAGE_KEY)
    } else {
      localStorage.setItem(SCENT_STORAGE_KEY, JSON.stringify(values))
    }
  } catch {
    // ignore storage errors
  }
}

export function computeScentBlend(values) {
  // Power-weighted blend so dominant notes shift hue decisively instead of muddying
  const weights = SCENT_NOTES.map((n) => Math.pow(values[n.key], 2.2))
  const totalW = weights.reduce((sum, w) => sum + w, 0) || 1
  const tintA = [0, 0, 0]
  const tintB = [0, 0, 0]

  SCENT_NOTES.forEach((n, idx) => {
    const w = weights[idx] / totalW
    for (let k = 0; k < 3; k++) {
      tintA[k] += n.rgbA[k] * w
      tintB[k] += n.rgbB[k] * w
    }
  })

  const rawTotal = SCENT_NOTES.reduce((sum, n) => sum + values[n.key], 0)
  const avg = rawTotal / (SCENT_NOTES.length * 100)
  const intensity = 0.52 + avg * 0.74
  const contour = 0.6 + (values.iris / 100) * 1.8 + (values.sandalwood / 100) * 0.4
  const motes = 0.5 + (values.bergamot / 100) * 1.4 + (values.fig / 100) * 1.0

  return { tintA, tintB, intensity, contour, motes }
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * 255)))
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  )
}

export function getBlendTitle(values) {
  if (SCENT_NOTES.every(n => values[n.key] === 0)) return 'Neutral'
  if (isDefaultScent(values)) return 'Atelier'
  const sorted = [...SCENT_NOTES].sort((a, b) => values[b.key] - values[a.key])
  const top1 = sorted[0]
  const top2 = sorted[1]
  const hash =
    values.bergamot * 3 +
    values.fig * 5 +
    values.iris * 7 +
    values.sandalwood * 11
  const num = String((Math.round(hash / 37) % 24) + 1).padStart(2, '0')
  if (values[top2.key] < 20) {
    return `No.${num} · Pure ${top1.label}`
  }
  return `No.${num} · ${top1.label} & ${top2.label}`
}

export function applyScentToSite(values, persist = true) {
  const blend = computeScentBlend(values)
  const neutral = isDefaultScent(values) || SCENT_NOTES.every(n => values[n.key] === 0)
  dispatchScentBlend(neutral ? null : blend)

  const root = document.documentElement
  if (neutral) {
    root.style.removeProperty('--accent')
    root.style.removeProperty('--accent-light')
    root.style.removeProperty('--border-hover')
  } else {
    const [r, g, b] = blend.tintA
    const accentHex = rgbToHex(r, g, b)
    const lightHex = rgbToHex(
      r + (1 - r) * 0.28,
      g + (1 - g) * 0.28,
      b + (1 - b) * 0.28
    )
    root.style.setProperty('--accent', accentHex)
    root.style.setProperty('--accent-light', lightHex)
    root.style.setProperty(
      '--border-hover',
      `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, 0.68)`
    )
  }

  if (persist) {
    saveScent(values)
  }
}

export const SCENT_WORLDS = [
  {key:'sandalwood', slug:'knight-ascendant-2', title:'Knight Ascendant 2', tone:'#ef9959', place:'황혼의 드래곤'},
  {key:'bergamot', slug:'dice-knight', title:'Dice Knight', tone:'#82abf8', place:'운명의 주사위'},
  {key:'fig', slug:'projectf', title:'ProjectF — 하루', tone:'#9dd7ae', place:'숲속의 집'},
  {key:'iris', slug:'non-euclidean', title:'비유클리드 공간', tone:'#ba97eb', place:'뫼비우스의 계단'},
  {key:'fig', pair:'sandalwood', slug:'procedural-gen', title:'절차적 생성 & 맞춤형 A*', tone:'#bbcf77', place:'미궁의 요새'},
  {key:'iris', pair:'bergamot', slug:'crystal-match', title:'CrystalMatch', tone:'#e6a1fc', place:'수정의 연쇄'},
  {key:'iris', pair:'sandalwood', slug:'hollow-knight', title:'Hollow Knight 모작', tone:'#93bce2', place:'심연에 잠긴 검'},
  {key:'fig', pair:'bergamot', slug:'rhythm-thief', title:'리듬괴도 R', tone:'#ff987b', place:'번역의 가면'},
]

export function worldIndex(values) {
  const [first, second] = [...SCENT_NOTES].reverse().sort((a,b)=>values[b.key]-values[a.key])
  const peak=values[first.key]
  if (!peak) return 0
  if (values[second.key]>=peak*.8) {
    const pair=[first.key,second.key]
    const match=SCENT_WORLDS.findIndex(w=>pair.includes(w.key)&&pair.includes(w.pair))
    if(match>=0)return match
  }
  return SCENT_WORLDS.findIndex(w=>w.key===first.key)
}

export function worldBlend(index) {
  const world = SCENT_WORLDS[index]
  const peak = 75 + Math.floor(Math.random() * 26)
  return Object.fromEntries(SCENT_NOTES.map(({key}) => {
    if (key === world.key) return [key, peak]
    if (key === world.pair) return [key, peak - 1 - Math.floor(Math.random() * 12)]
    return [key, Math.floor(Math.random() * 45)]
  }))
}
