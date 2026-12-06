const SPECS: [string, string][] = [
  ['Layout', 'ABNT2, 75%, 85 teclas'],
  ['Medidas', '322 × 136 × 31 mm'],
  ['Peso', '1,9 kg'],
  ['Inclinação', '6,5°'],
  ['Gabinete', 'Alumínio 6063 usinado, peso de latão'],
  ['Montagem', 'Gaxeta de silicone, espuma de poron'],
  ['Switches', 'Hot-swap, 3 e 5 pinos'],
  ['Teclas', 'PBT de dupla injeção, perfil Cherry'],
  ['Conexão', 'USB-C, Bluetooth 5.1 e 2,4 GHz'],
  ['Bateria', '4.000 mAh, cerca de 200 h sem luz'],
  ['Iluminação', 'RGB por tecla, 16,8 milhões de cores'],
  ['Firmware', 'QMK e VIA, 1.000 Hz no cabo'],
  ['Sistemas', 'Windows, macOS e Linux'],
]

export function Specs() {
  return (
    <section id="ficha" aria-labelledby="sp-title" className="on-night relative flex min-h-[100svh] flex-col justify-center py-24 text-paper">
      <span data-st="specs" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid lg:grid-cols-2 lg:gap-x-6 max-lg:pt-[42svh]">
        <div>
          <h2 id="sp-title" className="h2">Ficha técnica.</h2>
          <p className="lede mt-5 max-w-[40ch] text-fog">No escuro, a luz RGB por baixo das teclas acorda sozinha. Ela pisca branco em cada tecla que você aperta.</p>
          <dl className="mt-10 border-t border-white/15">
            {SPECS.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] gap-6 border-b border-white/15 py-3.5 text-[15px]">
                <dt className="text-fog">{k}</dt>
                <dd className="tnum">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
