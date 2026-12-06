import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const QA = [
  ['O Ç e o acento ficam onde eu já estou acostumado?', 'Sim. O Nanquim 75 segue o ABNT2: Ç ao lado do L, acento agudo ao lado do P, Enter em L e a tecla de barra junto ao Shift direito. Funciona com o layout "Português (Brasil ABNT2)" que já vem no seu sistema.'],
  ['Funciona no Mac?', 'Funciona. Uma chave na lateral troca as teclas Win e Alt de lugar para virarem Command e Option, e as teclas de função controlam volume e brilho com o Fn.'],
  ['Posso trocar os switches depois?', 'Pode, quantas vezes quiser. Os soquetes aceitam qualquer switch MX de 3 ou 5 pinos. O extrator vem na caixa, junto com quatro switches de reserva.'],
  ['Quanto dura a bateria?', 'Cerca de 200 horas sem a luz de fundo e 40 horas com ela no máximo. Uma carga completa pelo USB-C leva umas 4 horas, e dá para usar no cabo enquanto carrega.'],
  ['Por que não tem teclado numérico?', 'O formato 75% guarda todas as teclas de função e setas, mas ocupa 10 cm a menos na mesa. O mouse fica mais perto e o ombro agradece.'],
  ['Como funciona a garantia?', 'Dois anos contra defeitos de fabricação. Se algo falhar, mandamos uma etiqueta de envio pré-paga e trocamos a peça ou o teclado.'],
]

export function Faq() {
  return (
    <section id="perguntas" aria-labelledby="fq-title" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <span data-st="away" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid gap-y-10 lg:grid-cols-2 lg:gap-x-6 lg:items-start">
        <div>
          <h2 id="fq-title" className="h2 max-w-[12ch]">Perguntas antes de comprar.</h2>
          <p className="lede mt-5 max-w-[36ch] text-graphite">Outra dúvida? Escreva para oi@nanquim.example e responde quem monta os teclados.</p>
          <Button asChild className="mt-8">
            <a href="#comprar">Comprar o Nanquim 75</a>
          </Button>
        </div>
        <Accordion type="single" collapsible defaultValue="q0" className="border-t border-ink/15">
          {QA.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
