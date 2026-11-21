import { cn } from '@/utils/helpers'

/** Wordmark "Pipoca" (branco) + "Flix" (laranja) em Roboto Regular. Variante `icon`: monograma PF. */
export function Logo({ variant = 'full', className }) {
  if (variant === 'icon') {
    return (
      <span
        className={cn('inline-flex size-9 items-center justify-center rounded-lg bg-black text-lg font-normal tracking-normal ring-1 ring-border', className)}
        aria-label="PipocaFlix"
        role="img"
      >
        <span className="text-foreground">P</span>
        <span className="text-primary">F</span>
      </span>
    )
  }
  return (
    <span className={cn('text-2xl font-normal tracking-normal', className)} aria-label="PipocaFlix" role="img">
      <span className="text-foreground" aria-hidden>Pipoca</span>
      <span className="text-primary" aria-hidden>Flix</span>
    </span>
  )
}
