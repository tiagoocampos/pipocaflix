import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/helpers'

// Fileira com rolagem horizontal e setas ‹ › (visíveis no desktop ao passar o mouse ou focar; escondidas no toque)
export function ScrollRow({ label, children }) {
  const listRef = useRef(null)

  function scroll(direction) {
    const list = listRef.current
    list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: 'smooth' })
  }

  const arrow =
    'absolute top-1/3 z-10 hidden size-11 items-center justify-center rounded-full bg-black/80 text-foreground opacity-0 shadow transition-opacity hover:bg-black focus-visible:opacity-100 group-hover/row:opacity-100 pointer-fine:flex'

  return (
    <div className="group/row relative">
      <button type="button" aria-label={`Rolar ${label} para a esquerda`} onClick={() => scroll(-1)} className={cn(arrow, 'left-1')}>
        <ChevronLeft aria-hidden />
      </button>
      <ul
        ref={listRef}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        {children}
      </ul>
      <button type="button" aria-label={`Rolar ${label} para a direita`} onClick={() => scroll(1)} className={cn(arrow, 'right-1')}>
        <ChevronRight aria-hidden />
      </button>
    </div>
  )
}
