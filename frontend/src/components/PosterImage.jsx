import { Film } from 'lucide-react'
import { imageUrl } from '@/services/tmdbService'
import { cn } from '@/utils/helpers'

export function PosterImage({ path, title, size = 'w342', className }) {
  const src = imageUrl(path, size)
  return (
    <div className={cn('relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-card', className)}>
      {src ? (
        <img src={src} alt={`Pôster de ${title}`} loading="lazy" decoding="async" className="size-full object-cover" />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center text-muted-foreground">
          <Film className="size-8" aria-hidden />
          <span className="line-clamp-3 text-xs">{title}</span>
        </div>
      )}
    </div>
  )
}
