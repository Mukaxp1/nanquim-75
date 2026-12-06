import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { press, release } from '@/three/sound'

export function Hero() {
  const [typed, setTyped] = useState('')
  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col">
      <span data-st="hero" className="pointer-events-none absolute inset-x-0 top-1/2 h-px" aria-hidden />

      <div className="wrap relative z-10 grid flex-1 content-start gap-y-8 pt-[calc(80px+clamp(24px,7vh,72px))] lg:grid-cols-2 lg:gap-x-6">
        <div>
          <h1 id="hero-title" className="h1 animate-enter" style={{ animationDelay: '150ms' }}>
            O teclado mecânico de alumínio feito para o ABNT2.
          </h1>
          <p className="lede mt-6 max-w-[46ch] text-graphite animate-enter" style={{ animationDelay: '320ms' }}>
            Nanquim 75: gabinete usinado em uma peça, montagem em gaxeta e switches que você troca sem solda.
            R$ 1.490, com envio em 2 dias úteis.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-enter" style={{ animationDelay: '460ms' }}>
            <Button asChild>
              <a href="#comprar">Comprar o Nanquim 75</a>
            </Button>
            <Button asChild variant="outline">
              <a href="#som">Ouvir os switches</a>
            </Button>
          </div>
        <div className="mt-10 hidden lg:block animate-enter" style={{ animationDelay: '600ms' }}>
            <label className="block w-full max-w-[440px]">
              <span className="text-sm font-semibold">Teste aqui: digite e ouça cada tecla</span>
              <span className="mt-3 flex h-14 items-center rounded-full border border-ink/20 bg-white/60 px-5 backdrop-blur focus-within:border-bic">
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value.slice(-40))}
                  onKeyDown={(e) => press(e.code)}
                  onKeyUp={(e) => release(e.code)}
                  placeholder="Olá, Nanquim"
                  aria-describedby="type-hint"
                  className="w-full bg-transparent text-lg outline-none placeholder:text-graphite/60"
                  autoComplete="off"
                  spellCheck={false}
                />
              </span>
              <span id="type-hint" className="mt-2 block text-sm text-graphite">As teclas do 3D descem junto com as suas. Clique nelas também.</span>
            </label>
          </div>
        </div>
      </div>
    </section>
  )
}
