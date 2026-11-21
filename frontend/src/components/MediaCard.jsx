import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PosterImage } from '@/components/PosterImage'
import { RatingBadge } from '@/components/RatingBadge'
import { cn, getYear, mediaPath, MEDIA_TYPE_LABEL, STATUSES } from '@/utils/helpers'

// Card de um filme/série. Se vier "item" (da biblioteca), mostra a minha nota e o status.
// O Link cobre o card inteiro; os botões (favoritar e "actions") ficam FORA do <a>, sobre o pôster.
export function MediaCard({ media, item, onToggleFavorite, actions }) {
  const status = item ? STATUSES.find((entry) => entry.value === item.status) : null

  return (
    <article className="group relative">
      <Link
        to={mediaPath(media)}
        className="block rounded-lg outline-offset-4 transition-transform duration-200 sm:group-hover:-translate-y-1"
      >
        <PosterImage
          path={media.posterPath}
          title={media.title}
          className="transition-shadow duration-200 sm:group-hover:shadow-[0_0_24px_rgba(255,105,0,0.35)]"
        />
        <div className="mt-2 space-y-1">
          <h3 className="line-clamp-2 text-sm leading-snug font-medium">{media.title}</h3>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span>{MEDIA_TYPE_LABEL[media.mediaType]}</span>
            {getYear(media.releaseDate) && <span>{getYear(media.releaseDate)}</span>}
            {item?.rating ? (
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5 fill-primary text-primary" aria-hidden />
                <span className="sr-only">Minha nota:</span>
                {item.rating}
              </span>
            ) : (
              <RatingBadge rating={media.rating} />
            )}
          </p>
          {status && (
            <Badge variant="secondary" className={cn(item.status === 'DROPPED' && 'text-muted-foreground')}>
              <status.icon className="size-3" aria-hidden />
              {status.label}
            </Badge>
          )}
        </div>
      </Link>
      {(onToggleFavorite || actions) && (
        <div className="absolute top-1 right-1 flex flex-col gap-1">
          {onToggleFavorite && (
            <Button
              variant="secondary"
              size="icon"
              className="size-11 rounded-full bg-black/70 hover:bg-black/90"
              aria-label={item?.isFavorite ? `Remover ${media.title} dos favoritos` : `Favoritar ${media.title}`}
              aria-pressed={Boolean(item?.isFavorite)}
              onClick={onToggleFavorite}
            >
              <Star className={cn('size-5', item?.isFavorite && 'fill-primary text-primary')} />
            </Button>
          )}
          {actions}
        </div>
      )}
    </article>
  )
}
