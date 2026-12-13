import { cn } from '@/utils/helpers'

/** Wordmark "Pipoca" (branco) + "Flix" (laranja) em Bricolage Grotesque. Variante `icon`: monograma PF. */
export function Logo({ variant = 'full', className }) {
  if (variant === 'icon') {
    return (
      <span
        className={cn('inline-flex size-9 items-center justify-center rounded-lg bg-black font-heading text-lg font-bold tracking-tight ring-1 ring-border', className)}
        aria-label="PipocaFlix"
        role="img"
      >
        <span className="text-foreground">P</span>
        <span className="text-primary">F</span>
      </span>
    )
  }
  return (
    <span className={cn('font-heading text-2xl font-bold tracking-tight', className)} aria-label="PipocaFlix" role="img">
      <span className="text-foreground" aria-hidden>Pipoca</span>
      <span className="text-primary" aria-hidden>Flix</span>
    </span>
  )
}
