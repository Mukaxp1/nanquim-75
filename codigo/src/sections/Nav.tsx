import { Button } from '@/components/ui/button'
import { Mark } from '@/sections/Mark'

export function Nav() {
  return (
      <header className="wrap absolute inset-x-0 top-0 z-20 flex h-20 items-center justify-between gap-6">
        <a href="#top" aria-label="Nanquim, início" className="flex min-h-11 items-center">
          <Mark />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-8 text-[15px] font-medium lg:flex">
          <a className="draw py-3" href="#camadas">Camadas</a>
          <a className="draw py-3" href="#som">Som</a>
          <a className="draw py-3" href="#cores">Cores</a>
          <a className="draw py-3" href="#ficha">Ficha técnica</a>
        </nav>
        <Button asChild size="sm">
          <a href="#comprar">Comprar o Nanquim 75</a>
        </Button>
      </header>
  )
}
