import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { MediaCard } from '@/components/MediaCard'
import { MediaGrid } from '@/components/MediaGrid'

// Grade de resultados com carregando, erro e vazio.
// Usada em Explorar e Buscar.
export function MediaResults({ items, loading, error, onRetry, emptyTitle = 'Nada por aqui', emptyDescription }) {
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (items.length === 0 && loading) {
    return (
      <MediaGrid aria-busy="true">
        {Array.from({ length: 12 }, (_, index) => (
          <Skeleton key={index} className="aspect-[2/3] w-full" />
        ))}
      </MediaGrid>
    )
  }
  if (items.length === 0) {
    return (
      <EmptyState icon={SearchX} title={emptyTitle} description={emptyDescription}>
        <Button asChild className="h-11 px-6"><Link to="/explorar">Explorar títulos</Link></Button>
      </EmptyState>
    )
  }
  return (
    <MediaGrid>
      {items.map((media) => (
        <MediaCard key={`${media.mediaType}-${media.tmdbId}`} media={media} />
      ))}
    </MediaGrid>
  )
}
