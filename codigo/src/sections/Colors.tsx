import { COLORWAYS, PAINTS, setState, useStore } from '@/three/store'
import { cn } from '@/lib/utils'
import { Brush, RotateCcw } from 'lucide-react'

const PAINT_NAMES: Record<string, string> = {
  '#e8b630': 'Amarelo ipê', '#2440c8': 'Azul Bic', '#e0442e': 'Vermelho', '#3fae6a': 'Verde',
  '#f0f0ec': 'Branco', '#1b1e25': 'Preto', '#ff7ab6': 'Rosa', '#7fd4d9': 'Água',
}

export function Colors() {
  const current = useStore((s) => s.colorway)
  const painting = useStore((s) => s.painting)
  const paint = useStore((s) => s.paint)
  const custom = useStore((s) => s.custom)
  const cw = COLORWAYS.find((c) => c.id === current)!
  const count = Object.keys(custom).length

  return (
    <section id="cores" aria-labelledby="cl-title" className="relative flex min-h-[100svh] flex-col justify-between py-24">
      <span data-st="colors" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap">
        <div className="grid gap-y-4 lg:grid-cols-2 lg:gap-x-6 lg:items-start">
          <h2 id="cl-title" className="h2 max-w-[16ch]">Quatro cores, ou a sua tecla por tecla.</h2>
          <p className="lede max-w-[42ch] text-graphite" aria-live="polite">
            {painting
              ? 'Clique nas teclas do teclado para pintar. Clique de novo na mesma cor para desfazer.'
              : <><span className="font-semibold text-ink">{cw.name}.</span> {cw.note}</>}
          </p>
        </div>
      </div>
      <div className="wrap max-lg:mt-[44svh]">
        <div className="flex flex-col gap-4">
          <div role="radiogroup" aria-label="Cor do teclado" className="flex flex-wrap gap-3">
            {COLORWAYS.map((c) => {
              const on = c.id === current
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setState({ colorway: c.id })}
                  className={cn(
                    'flex h-12 items-center gap-3 rounded-full border pl-2 pr-5 text-[15px] font-semibold transition-[border-color,transform] duration-200 hover:-translate-y-0.5 cursor-pointer',
                    on ? 'border-bic bg-white/85' : 'border-ink/15 bg-white/50 hover:border-ink/40'
                  )}
                >
                  <span aria-hidden className="flex -space-x-1.5">
                    {c.swatch.map((h, i) => (
                      <span key={i} className="size-7 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(16,19,26,.15)]" style={{ background: h }} />
                    ))}
                  </span>
                  {c.name}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={painting}
              onClick={() => setState({ painting: !painting })}
              className={cn(
                'flex h-12 items-center gap-2 rounded-full border px-5 text-[15px] font-semibold transition-[border-color,background-color,color,transform] duration-200 hover:-translate-y-0.5 cursor-pointer',
                painting ? 'border-bic bg-bic text-white' : 'border-ink/15 bg-white/50 hover:border-ink/40'
              )}
            >
              <Brush className="size-4" aria-hidden />
              {painting ? 'Pintando: clique nas teclas' : 'Pintar teclas uma a uma'}
            </button>
            {painting && (
              <div role="radiogroup" aria-label="Cor da tinta" className="flex flex-wrap items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 p-1.5">
                {PAINTS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    role="radio"
                    aria-checked={paint === h}
                    aria-label={PAINT_NAMES[h]}
                    onClick={() => setState({ paint: h })}
                    className={cn(
                      'grid size-11 place-items-center rounded-full transition-transform hover:scale-105 cursor-pointer',
                      paint === h && 'ring-2 ring-bic ring-offset-2 ring-offset-white'
                    )}
                  >
                    <span className="size-8 rounded-full shadow-[inset_0_0_0_1px_rgba(16,19,26,.18)]" style={{ background: h }} />
                  </button>
                ))}
              </div>
            )}
            {count > 0 && (
              <button
                type="button"
                onClick={() => setState({ custom: {} })}
                className="flex h-12 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-graphite hover:text-ink cursor-pointer"
              >
                <RotateCcw className="size-4" aria-hidden />
                Limpar {count} {count === 1 ? 'tecla' : 'teclas'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
