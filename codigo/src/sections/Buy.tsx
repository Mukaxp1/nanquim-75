import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { COLORWAYS, SWITCHES, useStore } from '@/three/store'
import { Minus, Plus } from 'lucide-react'

const PRICE = 1490
const EMAIL = 'pedidos@nanquim.example'
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export function Buy() {
  const cwId = useStore((s) => s.colorway)
  const swId = useStore((s) => s.switchId)
  const cw = COLORWAYS.find((c) => c.id === cwId)!
  const sw = SWITCHES.find((s) => s.id === swId)!
  const custom = useStore((s) => s.custom)
  const painted = Object.keys(custom).length
  const [qty, setQty] = useState(1)
  const [tried, setTried] = useState(false)

  const order = () => {
    const body = `Nanquim 75\nCor: ${cw.name}\nSwitch: ${sw.name} (${sw.kind})\nTeclas pintadas: ${painted ? Object.entries(custom).map(([k, v]) => `${k} ${v}`).join(', ') : 'nenhuma'}\nQuantidade: ${qty}\nTotal: ${brl(PRICE * qty)}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Pedido: Nanquim 75 ' + cw.name)}&body=${encodeURIComponent(body)}`
    setTried(true)
  }

  return (
    <section id="comprar" aria-labelledby="by-title" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <span data-st="buy" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid lg:grid-cols-2 lg:gap-x-6 max-lg:pt-[40svh]">
        <div className="lg:col-start-2">
          <h2 id="by-title" className="h2">Monte o seu Nanquim 75.</h2>
          <p className="lede mt-5 max-w-[44ch] text-graphite">
            A cor e o switch que você escolheu acima já estão aqui. Frete grátis para todo o Brasil,
            saindo de Joinville, e dois anos de garantia.
          </p>
          <div className="mt-8 rounded-3xl border border-ink/12 bg-white/70 p-6 backdrop-blur sm:p-8">
            <dl className="grid gap-4 text-[15px] sm:grid-cols-2">
              <div>
                <dt className="text-graphite">Cor</dt>
                <dd className="mt-1 flex items-center gap-2 font-semibold">
                  <span aria-hidden className="size-4 rounded-full" style={{ background: cw.case }} />{cw.name}
                </dd>
              </div>
              <div>
                <dt className="text-graphite">Switch</dt>
                <dd className="mt-1 flex items-center gap-2 font-semibold">
                  <span aria-hidden className="size-3.5 rounded-[4px]" style={{ background: sw.stem }} />{sw.name}, {sw.kind.toLowerCase()}
                </dd>
              </div>
            </dl>
            {painted > 0 && (
              <p className="mt-4 flex items-center gap-2 text-[15px] font-semibold">
                <span aria-hidden className="flex -space-x-1">
                  {[...new Set(Object.values(custom))].slice(0, 5).map((h) => (
                    <span key={h} className="size-4 rounded-[4px] border border-white" style={{ background: h }} />
                  ))}
                </span>
                {painted} {painted === 1 ? 'tecla pintada' : 'teclas pintadas'} por você
              </p>
            )}
            <p className="mt-5 text-sm text-graphite">
              <a href="#cores" className="draw font-semibold text-ink">Trocar a cor</a> ou{' '}
              <a href="#som" className="draw font-semibold text-ink">trocar o switch</a>
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ink/12 pt-6">
              <div className="flex items-center gap-3">
                <span id="qty-label" className="text-[15px] text-graphite">Quantidade</span>
                <div role="group" aria-labelledby="qty-label" className="flex items-center rounded-full border border-ink/20">
                  <button type="button" aria-label="Menos um" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center rounded-full hover:bg-ink/5 cursor-pointer"><Minus className="size-4" aria-hidden /></button>
                  <span className="w-6 text-center font-semibold tnum" aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Mais um" onClick={() => setQty((q) => Math.min(5, q + 1))} className="grid size-11 place-items-center rounded-full hover:bg-ink/5 cursor-pointer"><Plus className="size-4" aria-hidden /></button>
                </div>
              </div>
              <p className="text-2xl font-bold tnum">{brl(PRICE * qty)}</p>
            </div>
            <Button className="mt-6 w-full" onClick={order}>Comprar o Nanquim 75</Button>
            <p className="mt-3 text-center text-sm text-graphite" aria-live="polite">
              {tried
                ? `Tentamos abrir seu e-mail com o pedido pronto. Se não abriu, escreva para ${EMAIL}.`
                : 'Ou em até 10 vezes sem juros. Na caixa: cabo USB-C, receptor, extratores e 4 switches de reserva.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
