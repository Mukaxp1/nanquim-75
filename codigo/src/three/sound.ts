import { getState, pressed, type SwitchId } from './store'

/** Every keystroke is synthesised: filtered noise for the impact, a short sine for the body. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null

function ac() {
  if (!ctx) {
    ctx = new AudioContext()
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(comp).connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function burst(t: number, type: BiquadFilterType, freq: number, q: number, gain: number, decay: number) {
  const c = ctx!
  const src = c.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.9 + Math.random() * 0.2
  const f = c.createBiquadFilter()
  f.type = type; f.frequency.value = freq; f.Q.value = q
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
  src.connect(f).connect(g).connect(master!)
  src.start(t); src.stop(t + decay + 0.02)
}

function body(t: number, f0: number, f1: number, gain: number, decay: number, wave: OscillatorType = 'sine') {
  const c = ctx!
  const o = c.createOscillator()
  o.type = wave
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + decay)
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.003)
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
  o.connect(g).connect(master!)
  o.start(t); o.stop(t + decay + 0.02)
}

export function keySound(code: string, up = false, sw: SwitchId = getState().switchId) {
  try {
    const c = ac()
    const t = c.currentTime + 0.005
    const j = 0.94 + Math.random() * 0.12
    const big = code === 'Space' || code === 'Enter' || code === 'Backspace' || code.startsWith('Shift')
    if (up) {
      burst(t, 'bandpass', 2600 * j, 0.9, 0.18, 0.035)
      if (sw === 'anil') burst(t, 'highpass', 4200, 0.7, 0.22, 0.012)
      return
    }
    if (sw === 'cafe') burst(t, 'bandpass', 1100 * j, 1.4, 0.22, 0.018)
    if (sw === 'anil') {
      burst(t, 'highpass', 3800 * j, 0.8, 0.55, 0.014)
      body(t, 2600 * j, 1800, 0.08, 0.012, 'square')
    }
    const hit = t + (sw === 'grafite' ? 0 : 0.018)
    burst(hit, 'lowpass', (big ? 1300 : 1900) * j, 0.8, big ? 0.7 : 0.55, big ? 0.09 : 0.055)
    body(hit, (big ? 150 : 230) * j, big ? 70 : 120, big ? 0.55 : 0.4, big ? 0.13 : 0.07)
    if (big) burst(hit + 0.02, 'bandpass', 600, 2, 0.12, 0.06) // the stabiliser's soft rattle
  } catch { /* audio refused: the keys still move */ }
}

export function press(code: string) {
  if (pressed.has(code)) return
  pressed.add(code)
  keySound(code)
}
export function release(code: string) {
  if (!pressed.has(code)) return
  pressed.delete(code)
  keySound(code, true)
}

/** Types a word on the 3D board, key by key, with sound. */
const CODE_FOR: Record<string, string> = { ' ': 'Space', 'ç': 'Semicolon', ',': 'Comma', '.': 'Period' }
let typing = 0
export function ghostType(text: string, sw?: SwitchId) {
  const id = ++typing
  let t = 0
  for (const ch of text.toLowerCase()) {
    const code = CODE_FOR[ch] ?? (/[a-z]/.test(ch) ? 'Key' + ch.toUpperCase() : /[0-9]/.test(ch) ? 'Digit' + ch : null)
    if (!code) continue
    t += 95 + Math.random() * 70
    const at = t
    setTimeout(() => { if (id === typing) { pressed.add(code); keySound(code, false, sw) } }, at)
    setTimeout(() => { if (pressed.delete(code)) keySound(code, true, sw) }, at + 70 + Math.random() * 40)
  }
}
