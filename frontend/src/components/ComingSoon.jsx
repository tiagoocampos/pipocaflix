import { cn } from '@/utils/helpers'

// Selo "Em breve" para coisas que ainda não têm backend
export function ComingSoon({ className }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary', className)}>
      Em breve
    </span>
  )
}
