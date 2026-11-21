import { Star } from 'lucide-react'
import { formatRating } from '@/utils/helpers'

// Nota do TMDB (média de votos)
export function RatingBadge({ rating }) {
  const value = formatRating(rating)
  if (!value) return null
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" title="Nota do TMDB">
      <Star className="size-3.5 fill-primary text-primary" aria-hidden />
      <span className="sr-only">Nota do TMDB:</span>
      {value}
    </span>
  )
}
