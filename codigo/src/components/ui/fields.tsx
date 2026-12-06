import * as React from 'react'
import { Label as LabelPrimitive, Slider as SliderPrimitive, HoverCard as HoverCardPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

/* shadcn/ui input, label, slider and hover-card, restyled for the deep-water palette */

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-12 w-full rounded-md border border-ink/20 bg-white/70 px-4 text-base text-ink placeholder:text-graphite/70 transition-colors hover:border-ink/40 focus-visible:border-bic outline-none aria-invalid:border-[#c0392b]',
        className
      )}
      {...props}
    />
  )
}

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('text-sm font-semibold text-ink', className)}
      {...props}
    />
  )
}

function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn('relative flex h-11 w-full touch-none select-none items-center', className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-ink/15">
        <SliderPrimitive.Range className="absolute h-full bg-bic" />
      </SliderPrimitive.Track>
      {(props.value ?? props.defaultValue ?? [0]).map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={props['aria-label']}
          className="block size-6 cursor-grab rounded-full border-2 border-bic bg-white shadow-[0_0_0_6px_rgba(36,64,200,.15)] transition-transform hover:scale-110 active:cursor-grabbing"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

const HoverCard = HoverCardPrimitive.Root
const HoverCardTrigger = HoverCardPrimitive.Trigger

function HoverCardContent({ className, align = 'center', sideOffset = 10, ...props }: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'z-50 w-72 rounded-md border border-ink/10 bg-white p-4 text-ink shadow-2xl shadow-black/50 backdrop-blur data-[state=open]:animate-[pop_.18s_ease-out]',
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { Input, Label, Slider, HoverCard, HoverCardTrigger, HoverCardContent }
