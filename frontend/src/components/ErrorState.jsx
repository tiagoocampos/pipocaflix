import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/utils/helpers'

export function ErrorState({ error, onRetry, title = 'Não foi possível carregar' }) {
  const message = getErrorMessage(error)
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-12 text-center">
      <TriangleAlert className="size-10 text-destructive" aria-hidden />
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" className="h-11" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
