import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { Keyboard } from './Keyboard'

/**
 * One fixed canvas behind the page. Markers in the DOM ([data-st]) name a pose;
 * the board eases between the poses of the markers above and below the middle of the screen.
 */
type Pose = { p: [number, number, number]; r: [number, number, number]; s: number; e: number }

const DESKTOP: Record<string, Pose> = {
  hero:    { p: [5.3, -1.5, 0],  r: [0.9, -0.42, 0.1],   s: 0.74, e: 0 },
  layers:  { p: [5.4, -0.7, 0],  r: [0.36, -0.62, 0.02], s: 0.6,  e: 1 },
  sound:   { p: [0.3, -6.0, 2],  r: [1.18, 0.06, 0],     s: 1.4,  e: 0 },
  colors:  { p: [0, -0.3, 0],    r: [1.3, 0, 0],         s: 0.8,  e: 0 },
  specs:   { p: [5.4, -0.4, 0],  r: [0.5, -0.85, 0.02],  s: 0.8,  e: 0 },
  buy:     { p: [-5.6, -0.4, 0], r: [0.82, 0.48, -0.08], s: 0.62, e: 0 },
  away:    { p: [-5.6, -16, 0],  r: [0.82, 0.48, -0.08], s: 0.62, e: 0 },
}
const PHONE: Record<string, Pose> = {
  hero:    { p: [0, -6.9, 0],    r: [0.95, -0.25, 0.08], s: 0.44, e: 0 },
  layers:  { p: [0, 3.0, 0],     r: [0.36, -0.62, 0.02], s: 0.3,  e: 1 },
  sound:   { p: [1.2, -7.6, 2],  r: [1.12, 0.08, 0],     s: 0.8,  e: 0 },
  colors:  { p: [0, 4.0, 0],     r: [1.3, 0, 0],         s: 0.39, e: 0 },
  specs:   { p: [0, 4.3, 0],     r: [0.5, -0.85, 0.02],  s: 0.42, e: 0 },
  buy:     { p: [0, 4.1, 0],     r: [0.82, 0.48, -0.08], s: 0.34, e: 0 },
  away:    { p: [0, 16, 0],      r: [0.82, 0.48, -0.08], s: 0.34, e: 0 },
}

const smooth = (t: number) => t * t * (3 - 2 * t)

function readPose(phone: boolean): Pose {
  const set = phone ? PHONE : DESKTOP
  const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-st]'))
  if (!marks.length) return set.hero
  const mid = scrollY + innerHeight * 0.5
  const pts = marks.map((m) => {
    const r = m.getBoundingClientRect()
    return { y: r.top + scrollY + r.height / 2, pose: set[m.dataset.st!] ?? set.hero }
  })
  pts[0].y = Math.min(pts[0].y, innerHeight * 0.5)
  if (mid <= pts[0].y) return pts[0].pose
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]
    if (mid < b.y) {
      const t = smooth((mid - a.y) / (b.y - a.y))
      const L = (x: number, y: number) => x + (y - x) * t
      return {
        p: [L(a.pose.p[0], b.pose.p[0]), L(a.pose.p[1], b.pose.p[1]), L(a.pose.p[2], b.pose.p[2])],
        r: [L(a.pose.r[0], b.pose.r[0]), L(a.pose.r[1], b.pose.r[1]), L(a.pose.r[2], b.pose.r[2])],
        s: L(a.pose.s, b.pose.s),
        e: L(a.pose.e, b.pose.e),
      }
    }
  }
  return pts[pts.length - 1].pose
}

function Rig() {
  const group = useRef<THREE.Group>(null)
  const explode = useRef(0)
  const { size, camera } = useThree()
  const phone = size.width / size.height < 0.8 || size.width < 1024
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = phone ? 34 : 26
    cam.updateProjectionMatrix()
  }, [phone, camera])

  useEffect(() => {
    const on = (e: PointerEvent) => { pointer.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 } }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [])

  // enter from below, already turning
  const first = useRef(true)
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const pose = readPose(phone)
    if (first.current) {
      first.current = false
      g.position.set(pose.p[0], pose.p[1] - 7, pose.p[2])
      g.rotation.set(pose.r[0] + 0.5, pose.r[1] - 0.9, pose.r[2])
      g.scale.setScalar(pose.s * 0.9)
    }
    const k = 1 - Math.pow(0.0009, dt)    // frame-rate independent easing
    const px = phone ? 0 : pointer.current.x * 0.08
    const py = phone ? 0 : pointer.current.y * 0.05
    g.position.x += (pose.p[0] - g.position.x) * k
    g.position.y += (pose.p[1] - g.position.y) * k
    g.position.z += (pose.p[2] - g.position.z) * k
    g.rotation.x += (pose.r[0] + py - g.rotation.x) * k
    g.rotation.y += (pose.r[1] + px - g.rotation.y) * k
    g.rotation.z += (pose.r[2] - g.rotation.z) * k
    const s = g.scale.x + (pose.s - g.scale.x) * k
    g.scale.setScalar(s)
    explode.current += (pose.e - explode.current) * k
  })

  return (
    <group ref={group}>
      <Keyboard explode={explode} />
    </group>
  )
}

export function Scene() {
  const [source, setSource] = useState<HTMLElement | undefined>()
  useEffect(() => { setSource(document.getElementById('root') ?? undefined) }, [])
  const gl = useMemo(() => ({ antialias: true, alpha: true, powerPreference: 'high-performance' as const }), [])
  if (!source) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.75]}
        gl={gl}
        camera={{ position: [0, 0, 32], fov: 26, near: 1, far: 100 }}
        eventSource={source}
        eventPrefix="client"
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[6, 14, 10]} intensity={1.5} />
        <directionalLight position={[-10, 4, -6]} intensity={0.4} color="#c9d4ff" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.4} position={[0, 8, 3]} rotation-x={Math.PI / 2} scale={[16, 6, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[-9, 2, 2]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[9, 3, -1]} rotation-y={-Math.PI / 2} scale={[10, 1.4, 1]} />
          <Lightformer form="ring" intensity={0.8} position={[0, 2, 9]} scale={4} />
          <Lightformer form="rect" intensity={1.4} position={[0, 3, -9]} scale={[22, 3, 1]} color="#b9c6ff" />
        </Environment>
        <Rig />
      </Canvas>
    </div>
  )
}
