const LAYERS = [
  ['Teclas de PBT', 'Dupla injeção: a legenda é plástico de outra cor, não tinta. Não apaga nem brilha com o uso.'],
  ['Switches trocáveis', 'Soquetes hot-swap de 3 e 5 pinos. Puxe com o extrator e encaixe outro, sem ferro de solda.'],
  ['Placa de alumínio', 'Segura os switches firmes no lugar, com um leve flexionar sob os dedos.'],
  ['Placa de circuito', 'Roda QMK e VIA: remapeie qualquer tecla pelo navegador, sem instalar nada.'],
  ['Espuma e gaxetas', 'Poron e silicone abafam o eco do gabinete e amaciam o fundo de cada tecla.'],
  ['Gabinete e peso de latão', 'Alumínio 6063 usinado em uma peça e 420 g de latão por baixo: 1,9 kg que não escorrega.'],
]

export function Layers() {
  return (
    <section id="camadas" aria-labelledby="ly-title" className="relative min-h-[200svh]">
      <span data-st="layers" aria-hidden className="pointer-events-none absolute inset-x-0 top-[25%] h-px" />
      <span data-st="layers" aria-hidden className="pointer-events-none absolute inset-x-0 top-[75%] h-px" />
      <div className="wrap grid min-h-[200svh] lg:grid-cols-2 lg:gap-x-6">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center py-24 max-lg:pt-[48svh]">
          <h2 id="ly-title" className="h2 max-w-[13ch]">Seis camadas dentro do Nanquim 75.</h2>
          <ul className="mt-10 border-t border-ink/15">
            {LAYERS.map(([name, text]) => (
              <li key={name} className="grid gap-1 border-b border-ink/15 py-4 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-6">
                <h3 className="text-[16px] font-semibold">{name}</h3>
                <p className="text-[15px] leading-relaxed text-graphite">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
