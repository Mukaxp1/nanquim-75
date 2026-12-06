import * as React from 'react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

function Accordion(props: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn('border-b border-current/15', className)}
      {...props}
    />
  )
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group flex flex-1 items-center justify-between gap-6 py-6 text-left text-xl font-semibold transition-colors hover:text-bic cursor-pointer outline-none focus-visible:outline-2',
          className
        )}
        {...props}
      >
        {children}
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-current/20 transition-[border-color,background-color] duration-300 group-hover:border-bic group-data-[state=open]:border-bic group-data-[state=open]:bg-bic group-data-[state=open]:text-white">
          <Plus className="size-4 group-data-[state=open]:hidden" aria-hidden />
          <Minus className="hidden size-4 group-data-[state=open]:block" aria-hidden />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden opacity-80 data-[state=closed]:animate-[acc-up_.25s_ease-out] data-[state=open]:animate-[acc-down_.3s_ease-out]"
      {...props}
    >
      <div className={cn('max-w-[62ch] pb-6 text-base leading-relaxed', className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
