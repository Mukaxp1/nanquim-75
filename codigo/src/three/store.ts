import { useSyncExternalStore } from 'react'

export type ColorwayId = 'nanquim' | 'papel' | 'bic' | 'ipe'
export type SwitchId = 'grafite' | 'cafe' | 'anil'

export type Colorway = {
  id: ColorwayId
  name: string
  note: string
  case: string
  cap: string
  mod: string
  accent: string
  legend: string
  modLegend: string
  accentLegend: string
  swatch: [string, string, string]
}

export const COLORWAYS: Colorway[] = [
  { id: 'nanquim', name: 'Nanquim', note: 'Alumínio anodizado quase preto, teclas grafite e Esc e Enter em azul.',
    case: '#20252e', cap: '#2a2d33', mod: '#3a3e46', accent: '#2440c8', legend: '#e9eae6', modLegend: '#c9ccc6', accentLegend: '#ffffff',
    swatch: ['#20252e', '#3a3e46', '#2440c8'] },
  { id: 'papel', name: 'Papel', note: 'Alumínio natural jateado e teclas brancas com legendas em tinta.',
    case: '#c3c6c8', cap: '#efeee9', mod: '#d3d5d0', accent: '#1b1e25', legend: '#1b1e25', modLegend: '#3a3e46', accentLegend: '#efeee9',
    swatch: ['#c3c6c8', '#efeee9', '#1b1e25'] },
  { id: 'bic', name: 'Bic', note: 'O azul da caneta no gabinete, teclas brancas e modificadores azuis.',
    case: '#2440c8', cap: '#f0f0ec', mod: '#3552dc', accent: '#10131a', legend: '#1a2a7a', modLegend: '#ffffff', accentLegend: '#ffffff',
    swatch: ['#2440c8', '#f0f0ec', '#10131a'] },
  { id: 'ipe', name: 'Ipê', note: 'Gabinete amarelo de ipê florido, teclas grafite com legendas douradas.',
    case: '#d8a326', cap: '#2b2d32', mod: '#3b3e45', accent: '#e8b630', legend: '#f2dc9b', modLegend: '#e8c766', accentLegend: '#1b1e25',
    swatch: ['#d8a326', '#2b2d32', '#e8b630'] },
]

export const SWITCHES: { id: SwitchId; name: string; kind: string; force: string; stem: string; text: string }[] = [
  { id: 'grafite', name: 'Grafite', kind: 'Linear', force: '45 g', stem: '#5b616b', text: 'Desce liso, sem degrau. O som é grave e curto, o mais discreto dos três.' },
  { id: 'cafe', name: 'Café', kind: 'Tátil', force: '55 g', stem: '#7a4a2a', text: 'Um degrau leve no meio do curso avisa que a tecla registrou antes de bater no fundo.' },
  { id: 'anil', name: 'Anil', kind: 'Clique', force: '60 g', stem: '#2d5bd8', text: 'Estalo nítido em cada tecla. Bom para quem digita muito e gosta de ouvir cada letra.' },
]

/* ---------- tiny external store for the React UI ---------- */
type State = { colorway: ColorwayId; switchId: SwitchId; painting: boolean; paint: string; custom: Record<string, string> }
let state: State = { colorway: 'nanquim', switchId: 'grafite', painting: false, paint: '#e8b630', custom: {} }
const subs = new Set<() => void>()
export const setState = (p: Partial<State>) => { state = { ...state, ...p }; subs.forEach((f) => f()) }
export const getState = () => state
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(state))
}

/* ---------- key presses, read every frame by the 3D scene ---------- */
export const pressed = new Set<string>()

/** paint colours offered for single keys */
export const PAINTS = ['#e8b630', '#2440c8', '#e0442e', '#3fae6a', '#f0f0ec', '#1b1e25', '#ff7ab6', '#7fd4d9']

/** scene effects driven by the page (the night band turns the backlight on) */
export const fx = { backlight: 0 }

export function paintKey(code: string) {
  const s = getState()
  const custom = { ...s.custom }
  if (custom[code] === s.paint) delete custom[code]
  else custom[code] = s.paint
  setState({ custom })
}
