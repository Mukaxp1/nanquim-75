import { lazy, Suspense, useEffect } from 'react'
import Lenis from 'lenis'
import { fx, setState } from '@/three/store'
import { Hero } from '@/sections/Hero'
import { Nav } from '@/sections/Nav'
import { Layers } from '@/sections/Layers'
import { Sound } from '@/sections/Sound'
import { Colors } from '@/sections/Colors'
import { Specs } from '@/sections/Specs'
import { Buy } from '@/sections/Buy'
import { Faq } from '@/sections/Faq'
import { Footer } from '@/sections/Footer'

const Scene = lazy(() => import('@/three/Scene').then((m) => ({ default: m.Scene })))

export default function App() {
  useEffect(() => {
    let lenis: Lenis | null = null
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.1, anchors: true })
      const raf = (t: number) => { lenis?.raf(t); requestAnimationFrame(raf) }
      requestAnimationFrame(raf)
    }
    // the specs band turns the ground to night
    const specs = document.getElementById('ficha')!
    const io = new IntersectionObserver(([e]) => {
      document.documentElement.style.setProperty('--ground', e.isIntersecting ? 'var(--color-night)' : 'var(--color-paper)')
      fx.backlight = e.isIntersecting ? 1 : 0
    }, { rootMargin: '-50% 0px -50% 0px' })
    io.observe(specs)
    const colors = document.getElementById('cores')!
    const io2 = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setState({ painting: false }) }, { rootMargin: '-20% 0px -20% 0px' })
    io2.observe(colors)
    return () => { io.disconnect(); io2.disconnect(); lenis?.destroy() }
  }, [])

  return (
    <>
      <a className="skip" href="#main">Pular para o conteúdo</a>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <div className="relative z-20"><Nav /></div>
      <main id="main" className="relative z-10">
        <Hero />
        <Layers />
        <Sound />
        <Colors />
        <Specs />
        <Buy />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
