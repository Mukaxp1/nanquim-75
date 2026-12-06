import { SWITCHES, setState, useStore, type SwitchId } from '@/three/store'
import { ghostType } from '@/three/sound'
import { cn } from '@/lib/utils'

export function Sound() {
  const current = useStore((s) => s.switchId)
  const pick = (id: SwitchId) => {
    setState({ switchId: id })
    ghostType('nanquim 75', id)
  }
  return (
    <section id="som" aria-labelledby="sd-title" className="relative flex min-h-[100svh] flex-col">
      <span data-st="sound" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap pt-28">
        <div className="grid gap-y-6 lg:grid-cols-2 lg:gap-x-6 lg:items-start">
          <h2 id="sd-title" className="h2 max-w-[14ch]">Escolha o som de cada tecla.</h2>
          <p className="lede max-w-[44ch] text-graphite">
            Três switches, todos lubrificados à mão na fábrica. Toque em um para ouvir o Nanquim
            digitar com ele.
          </p>
        </div>
        <div role="radiogroup" aria-label="Switch" className="mt-10 grid gap-3 sm:grid-cols-3">
          {SWITCHES.map((s) => {
            const on = s.id === current
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(s.id)}
                className={cn(
                  'group rounded-2xl border p-5 text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 cursor-pointer',
                  on ? 'border-bic bg-white' : 'border-ink/15 bg-white/85 backdrop-blur hover:border-ink/40'
                )}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span aria-hidden className="size-3.5 rounded-[4px]" style={{ background: s.stem }} />
                    <span className="h3">{s.name}</span>
                  </span>
                  <span className="text-sm text-graphite tnum">{s.kind}, {s.force}</span>
                </span>
                <span className="mt-3 block text-[15px] leading-relaxed text-graphite">{s.text}</span>
                <span className={cn('mt-4 inline-flex items-center gap-2 text-sm font-semibold', on ? 'text-bic' : 'text-ink')}>
                  <span aria-hidden className={cn('size-2 rounded-full', on ? 'bg-bic' : 'bg-ink/30')} />
                  {on ? 'Selecionado' : 'Ouvir'}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
