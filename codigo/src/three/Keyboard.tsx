import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three-stdlib'
import { KEYS, keyX, rowZ, type KeyDef } from './layout'
import { COLORWAYS, SWITCHES, getState, pressed, useStore, fx, paintKey } from './store'
import { press, release } from './sound'

/* ---------------- geometry ---------------- */

const CAP_H = 0.46
const CAP_D = 0.94
const CAP_Y = 0.32       // keycap bottom, at rest
const TRAVEL = 0.25      // 4 mm, a touch exaggerated so it reads on screen
const ROW_TILT = [-0.12, -0.09, -0.04, 0.02, 0.07, 0.07] // a sculpted profile, row by row

const capCache = new Map<number, THREE.BufferGeometry>()
function capGeometry(w: number) {
  const hit = capCache.get(w)
  if (hit) return hit
  const W = w - 0.06
  const g = new RoundedBoxGeometry(W, CAP_H, CAP_D, 4, 0.075)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    const t = (y + CAP_H / 2) / CAP_H           // 0 at the bottom, 1 on top
    p.setX(i, p.getX(i) * (1 - (0.26 * t) / W))  // a fixed 0.13 inset each side at the top
    p.setZ(i, p.getZ(i) * (1 - (0.26 * t) / CAP_D) - 0.03 * t)
  }
  g.translate(0, CAP_H / 2, 0)
  g.computeVertexNormals()
  capCache.set(w, g)
  return g
}

function caseGeometry() {
  const rr = (w: number, d: number, r: number) => {
    const s = new THREE.Shape()
    const x = -w / 2, y = -d / 2
    s.moveTo(x + r, y)
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r)
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
    return s
  }
  const outer = rr(16.9, 7.15, 0.34)
  const hole = rr(16.32, 6.57, 0.14)
  outer.holes.push(hole as unknown as THREE.Path)
  const g = new THREE.ExtrudeGeometry(outer, {
    depth: 1.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 14,
  })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -1.0, 0)
  return g
}

/* ---------------- textures ---------------- */

const CELL = 128, COLS = 16
function legendAtlas() {
  const c = document.createElement('canvas')
  c.width = c.height = CELL * COLS
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.textBaseline = 'middle'
  KEYS.forEach((k, i) => {
    if (!k.base) return
    const cx = (i % COLS) * CELL, cy = Math.floor(i / COLS) * CELL
    if (k.kind === 'alpha' && !k.top && k.base.length === 1) {
      x.font = '600 58px Schibsted, Arial'; x.textAlign = 'center'
      x.fillText(k.base, cx + CELL / 2, cy + CELL / 2 + 2)
    } else if (k.top) {
      x.font = '600 40px Schibsted, Arial'; x.textAlign = 'center'
      x.fillText(k.top, cx + CELL / 2, cy + CELL * 0.32)
      x.fillText(k.base, cx + CELL / 2, cy + CELL * 0.7)
    } else {
      const long = k.base.length > 3
      x.font = `600 ${long ? 28 : 34}px Schibsted, Arial`; x.textAlign = 'left'
      x.fillText(k.base, cx + 18, cy + 34)
    }
  })
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function pcbTexture() {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 400
  const x = c.getContext('2d')!
  x.fillStyle = '#16233a'; x.fillRect(0, 0, c.width, c.height)
  x.strokeStyle = 'rgba(214,170,90,.55)'; x.lineWidth = 2
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 160; i++) {
    let px = rnd() * c.width, py = rnd() * c.height
    x.beginPath(); x.moveTo(px, py)
    for (let s = 0; s < 4; s++) {
      if (rnd() > 0.5) px += (rnd() - 0.5) * 220; else py += (rnd() - 0.5) * 120
      x.lineTo(px, py)
    }
    x.stroke()
    x.fillStyle = 'rgba(230,190,110,.8)'
    x.beginPath(); x.arc(px, py, 3, 0, 6.28); x.fill()
  }
  // switch footprints
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1.5
  KEYS.forEach((k) => {
    if (k.part === 'enter-bottom') return
    const u = (keyX(k) + 8.1) / 16.2, v = (rowZ(k.row) + 3.225) / 6.45
    x.strokeRect(u * c.width - 18, v * c.height - 18, 36, 36)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, 8, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** dark legend on light keys, light legend on dark keys */
const legendFor = (hex: string) => {
  const c = new THREE.Color(hex)
  const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
  return l > 0.45 ? '#1b1e25' : '#f2f2ee'
}

/* ---------------- the board ---------------- */

type Props = { explode: { current: number } }

export function Keyboard({ explode }: Props) {
  const [atlas, setAtlas] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let live = true
    document.fonts.load('600 40px Schibsted').finally(() => { if (live) setAtlas(legendAtlas()) })
    return () => { live = false }
  }, [])

  const custom = useStore((s) => s.custom)
  const caseGeo = useMemo(caseGeometry, [])
  const glowMap = useMemo(glowTexture, [])
  const glowMat = useMemo(() => new THREE.MeshBasicMaterial({
    map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [glowMap])
  const glow = useRef<THREE.InstancedMesh>(null)
  const backlight = useRef(0)
  const customMats = useRef(new Map<string, { cap: THREE.MeshStandardMaterial; leg: THREE.MeshStandardMaterial }>())
  const pcbMap = useMemo(pcbTexture, [])
  const legendGeos = useMemo(() => KEYS.map((_, i) => {
    const g = new THREE.PlaneGeometry(0.6, 0.6)
    g.rotateX(-Math.PI / 2)
    const uv = g.attributes.uv
    const u0 = (i % COLS) / COLS, v0 = 1 - (Math.floor(i / COLS) + 1) / COLS
    for (let j = 0; j < uv.count; j++) uv.setXY(j, u0 + uv.getX(j) / COLS, v0 + uv.getY(j) / COLS)
    return g
  }), [])

  const mats = useMemo(() => {
    const cw = COLORWAYS[0]
    const cap = () => new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 })
    const leg = () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    const m = {
      case: new THREE.MeshPhysicalMaterial({ color: cw.case, metalness: 0.55, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
      cap: cap(), mod: cap(), accent: cap(),
      legend: leg(), modLegend: leg(), accentLegend: leg(),
      brass: new THREE.MeshStandardMaterial({ color: '#b98a3e', metalness: 1, roughness: 0.26 }),
      foam: new THREE.MeshStandardMaterial({ color: '#d9d5cc', roughness: 1 }),
      pcb: new THREE.MeshStandardMaterial({ map: pcbMap, roughness: 0.6, metalness: 0.1 }),
      plate: new THREE.MeshStandardMaterial({ color: '#b7bbbf', metalness: 0.8, roughness: 0.42 }),
      housing: new THREE.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.32, transparent: true, opacity: 0.88 }),
      stem: new THREE.MeshStandardMaterial({ color: SWITCHES[0].stem, roughness: 0.5 }),
    }
    m.cap.color.set(cw.cap); m.mod.color.set(cw.mod); m.accent.color.set(cw.accent)
    m.legend.color.set(cw.legend); m.modLegend.color.set(cw.modLegend); m.accentLegend.color.set(cw.accentLegend)
    return m
  }, [pcbMap])

  useEffect(() => {
    if (!atlas) return
    for (const m of [mats.legend, mats.modLegend, mats.accentLegend]) { m.map = atlas; m.needsUpdate = true }
  }, [atlas, mats])

  const customMat = (hex: string) => {
    let m = customMats.current.get(hex)
    if (!m) {
      const leg = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: legendFor(hex) })
      m = { cap: new THREE.MeshStandardMaterial({ roughness: 0.62, color: hex }), leg }
      customMats.current.set(hex, m)
    }
    if (atlas && m.leg.map !== atlas) { m.leg.map = atlas; m.leg.needsUpdate = true }
    return m
  }

  // refs to move
  const keyRefs = useRef<(THREE.Group | null)[]>([])
  const amount = useRef(new Float32Array(KEYS.length))
  const layers = useRef<Record<string, THREE.Object3D | null>>({})
  const housing = useRef<THREE.InstancedMesh>(null)
  const stems = useRef<THREE.InstancedMesh>(null)
  const switchKeys = useMemo(() => KEYS.filter((k) => k.part !== 'enter-bottom'), [])
  const start = useRef(performance.now())
  const tmp = useMemo(() => new THREE.Object3D(), [])
  const target = useMemo(() => new THREE.Color(), [])

  useFrame((_, dt) => {
    const e = explode.current
    const t = (performance.now() - start.current) / 1000
    const wave = -11 + t * 16 // the load ripple runs left to right once
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

    // colours ease towards the chosen colourway
    const { colorway, switchId } = getState()
    const cw = COLORWAYS.find((c) => c.id === colorway)!
    const k = 1 - Math.pow(0.002, dt)
    const ease = (m: THREE.MeshStandardMaterial, hex: string) => m.color.lerp(target.set(hex), k)
    ease(mats.case, cw.case); ease(mats.cap, cw.cap); ease(mats.mod, cw.mod); ease(mats.accent, cw.accent)
    ease(mats.legend, cw.legend); ease(mats.modLegend, cw.modLegend); ease(mats.accentLegend, cw.accentLegend)
    ease(mats.stem, SWITCHES.find((s) => s.id === switchId)!.stem)

    // keys
    KEYS.forEach((key, i) => {
      const g = keyRefs.current[i]
      if (!g) return
      const down = pressed.has(key.code) ? 1 : 0
      const a = amount.current
      a[i] += (down - a[i]) * (down ? 0.6 : 0.28)
      const x = keyX(key)
      const ripple = reduce ? 0 : Math.exp(-((x - wave) ** 2) / 1.2) * 0.12
      g.position.y = CAP_Y + 5.2 * e - a[i] * TRAVEL - ripple
    })

    // layers
    const L = layers.current
    if (L.weight) L.weight.position.y = -0.83 - 1.9 * e
    if (L.foam) L.foam.position.y = -0.6 + 0.95 * e
    if (L.pcb) L.pcb.position.y = -0.35 + 1.95 * e
    if (L.plate) L.plate.position.y = -0.02 + 2.95 * e

    // switches follow their keys
    switchKeys.forEach((key, i) => {
      const ki = KEYS.indexOf(key)
      const a = amount.current[ki]
      tmp.position.set(keyX(key), 0.12 + 3.95 * e, rowZ(key.row))
      tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix()
      housing.current?.setMatrixAt(i, tmp.matrix)
      tmp.position.y = 0.36 + 3.95 * e - a * TRAVEL * 0.9
      tmp.updateMatrix()
      stems.current?.setMatrixAt(i, tmp.matrix)
    })
    // RGB backlight: a rainbow that drifts across the board, white flash on a pressed key
    backlight.current += (fx.backlight - backlight.current) * (1 - Math.pow(0.02, dt))
    const bl = backlight.current
    const gm = glow.current
    if (gm) {
      gm.visible = bl > 0.01
      if (!gm.visible) for (const m of [mats.legend, mats.modLegend, mats.accentLegend]) m.emissive.setRGB(0, 0, 0)
      if (gm.visible) {
        const col = target
        switchKeys.forEach((key, i) => {
          const ki = KEYS.indexOf(key)
          const x = keyX(key)
          tmp.position.set(x, 0.3 + 3.95 * e, rowZ(key.row) + (key.part === 'enter-top' ? 0.5 : 0))
          tmp.rotation.set(-Math.PI / 2, 0, 0)
          tmp.scale.set(key.w * 1.45, key.part === 'enter-top' ? 2.6 : 1.45, 1)
          tmp.updateMatrix()
          gm.setMatrixAt(i, tmp.matrix)
          const hue = (((x + 8) / 16) * 0.8 + rowZ(key.row) * 0.03 - t * 0.12) % 1
          col.setHSL((hue + 1) % 1, 1, 0.5)
          const a = amount.current[ki]
          col.lerp(new THREE.Color(1, 1, 1), a * 0.8).multiplyScalar(bl * (1.05 + a * 1.8))
          gm.setColorAt(i, col)
        })
        gm.instanceMatrix.needsUpdate = true
        // shine-through legends glow with the wave
        const legHue = ((-t * 0.12) % 1 + 1) % 1
        const glowCol = new THREE.Color().setHSL(legHue, 1, 0.5).multiplyScalar(bl * 1.8)
        for (const m of [mats.legend, mats.modLegend, mats.accentLegend, ...[...customMats.current.values()].map((c) => c.leg)]) m.emissive.copy(glowCol)
        if (gm.instanceColor) gm.instanceColor.needsUpdate = true
      }
    }
    if (housing.current) housing.current.instanceMatrix.needsUpdate = true
    if (stems.current) stems.current.instanceMatrix.needsUpdate = true
  })

  useEffect(() => {
    const gm = glow.current
    if (!gm) return
    const black = new THREE.Color(0, 0, 0)
    for (let i = 0; i < switchKeys.length; i++) gm.setColorAt(i, black)
    if (gm.instanceColor) gm.instanceColor.needsUpdate = true
  }, [switchKeys])

  const capMat = (k: KeyDef) => custom[k.code] ? customMat(custom[k.code]).cap : (k.kind === 'accent' ? mats.accent : k.kind === 'mod' ? mats.mod : mats.cap)
  const legMat = (k: KeyDef) => custom[k.code] ? customMat(custom[k.code]).leg : (k.kind === 'accent' ? mats.accentLegend : k.kind === 'mod' ? mats.modLegend : mats.legend)

  const over = () => { document.body.style.cursor = 'pointer' }
  const out = (code: string) => { document.body.style.cursor = ''; release(code) }

  return (
    <group>
      <group rotation-x={0.1}>
        {/* case: a machined tub and its floor */}
        <mesh geometry={caseGeo} material={mats.case} />
        <RoundedBox args={[16.8, 0.14, 7.05]} radius={0.06} position={[0, -0.98, 0]} material={mats.case} />
        {/* brass weight */}
        <RoundedBox ref={(r) => { layers.current.weight = r }} args={[9.2, 0.1, 2.6]} radius={0.04} position={[0, -0.83, 0.6]} material={mats.brass} />
        {/* gasket foam, PCB, plate */}
        <mesh ref={(r) => { layers.current.foam = r }} position={[0, -0.6, 0]} material={mats.foam}>
          <boxGeometry args={[16.22, 0.2, 6.47]} />
        </mesh>
        <mesh ref={(r) => { layers.current.pcb = r }} position={[0, -0.35, 0]} material={mats.pcb}>
          <boxGeometry args={[16.22, 0.06, 6.47]} />
        </mesh>
        <mesh ref={(r) => { layers.current.plate = r }} position={[0, -0.02, 0]} material={mats.plate}>
          <boxGeometry args={[16.22, 0.05, 6.47]} />
        </mesh>
        {/* RGB backlight under the keys */}
        <instancedMesh ref={glow} args={[undefined, undefined, switchKeys.length]} material={glowMat} visible={false} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
        </instancedMesh>
        {/* switches */}
        <instancedMesh ref={housing} args={[undefined, undefined, switchKeys.length]} material={mats.housing}>
          <boxGeometry args={[0.6, 0.32, 0.6]} />
        </instancedMesh>
        <instancedMesh ref={stems} args={[undefined, undefined, switchKeys.length]} material={mats.stem}>
          <boxGeometry args={[0.17, 0.2, 0.17]} />
        </instancedMesh>
        {/* keycaps */}
        {KEYS.map((key, i) => (
          <group
            key={key.code + key.row}
            ref={(r) => { keyRefs.current[i] = r }}
            position={[keyX(key), CAP_Y, rowZ(key.row)]}
            rotation-x={ROW_TILT[key.row]}
          >
            <mesh
              geometry={capGeometry(key.w)}
              material={capMat(key)}
              onPointerDown={(ev) => { ev.stopPropagation(); if (getState().painting) paintKey(key.code); press(key.code) }}
              onPointerUp={() => release(key.code)}
              onPointerOver={over}
              onPointerOut={() => out(key.code)}
            />
            {key.base && (
              <mesh
                geometry={legendGeos[i]}
                material={legMat(key)}
                position={[key.w > 1.2 ? -(key.w - 0.06) / 2 + 0.47 : 0, CAP_H + 0.004, -0.03]}
              />
            )}
          </group>
        ))}
      </group>
    </group>
  )
}
