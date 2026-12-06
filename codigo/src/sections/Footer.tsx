import { Button } from '@/components/ui/button'
import { Mark } from './Mark'

export function Footer() {
  return (
    <footer className="relative z-10 bg-ink pb-12 pt-24 text-paper on-night">
      <div className="wrap">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="h2 max-w-[16ch]">Seu próximo texto merece um teclado melhor.</p>
          <Button asChild className="self-start md:self-auto">
            <a href="#comprar">Comprar o Nanquim 75</a>
          </Button>
        </div>
        <div className="mt-20 grid gap-6 border-t border-white/15 pt-8 text-[15px] md:grid-cols-3">
          <div>
            <Mark size={26} />
            <p className="mt-3 text-fog">Oficina em Joinville, bairro Glória</p>
          </div>
          <div>
            <p className="font-semibold">Atendimento</p>
            <a className="draw mt-1 inline-flex min-h-11 items-center text-fog" href="mailto:oi@nanquim.example">oi@nanquim.example</a>
          </div>
          <nav aria-label="Rodapé" className="flex flex-col">
            <a className="draw self-start py-2.5 text-fog" href="#camadas">Camadas</a>
            <a className="draw self-start py-2.5 text-fog" href="#ficha">Ficha técnica</a>
            <a className="draw self-start py-2.5 text-fog" href="#perguntas">Perguntas</a>
          </nav>
        </div>
        <p className="mt-12 text-sm text-fog/80">Nanquim é uma marca fictícia, criada como conceito de site por MukaDev. O teclado é renderizado em 3D no seu navegador.</p>
      </div>
    </footer>
  )
}
