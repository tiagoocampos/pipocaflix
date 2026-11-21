import { Check, Circle } from 'lucide-react'
import { cn, PASSWORD_RULES } from '@/utils/helpers'

// Lista que marca em tempo real quais regras da senha já foram cumpridas
export function PasswordChecklist({ password }) {
  return (
    <ul className="grid gap-1 text-sm sm:grid-cols-2" aria-label="Requisitos da senha">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password)
        return (
          <li key={rule.label} className={cn('flex items-center gap-2', ok ? 'text-foreground' : 'text-muted-foreground')}>
            {ok ? <Check className="size-4 text-primary" aria-hidden /> : <Circle className="size-4" aria-hidden />}
            {rule.label}
            <span className="sr-only">{ok ? ' (atendido)' : ' (pendente)'}</span>
          </li>
        )
      })}
    </ul>
  )
}
