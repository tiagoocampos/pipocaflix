import { Film } from 'lucide-react'
import { imageSrcSet, imageUrl } from '@/services/tmdbService'
import { cn } from '@/utils/helpers'

const POSTER_SIZES = [['w185', 185], ['w342', 342], ['w500', 500]]

export function PosterImage({ path, title, size = 'w342', sizes = '(min-width: 1280px) 190px, (min-width: 768px) 20vw, 45vw', className }) {
  const src = imageUrl(path, size)
  return (
    <div className={cn('relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-card', className)}>
      {src ? (
        <img
          src={src}
          srcSet={imageSrcSet(path, POSTER_SIZES)}
          sizes={sizes}
          width="342"
          height="513"
          alt={`Pôster de ${title}`}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center text-muted-foreground">
          <Film className="size-8" aria-hidden />
          <span className="line-clamp-3 text-sm">{title}</span>
        </div>
      )}
    </div>
  )
}
