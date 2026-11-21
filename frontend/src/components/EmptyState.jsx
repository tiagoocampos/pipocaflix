import { cn } from '@/utils/helpers'

export function EmptyState({ icon: Icon, title, description, children, className }) {
  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center', className)}>
      {Icon && <Icon className="size-10 text-muted-foreground" aria-hidden />}
      <h2 className="text-lg font-medium">{title}</h2>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {children}
    </div>
  )
}
