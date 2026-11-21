import { XIcon } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'

// Toca o trailer do YouTube dentro de um modal
export function TrailerModal({ videoKey, open, onOpenChange, title }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="w-[95vw] max-w-[95vw] gap-0 overflow-hidden rounded-xl border border-white/10 bg-black p-0 ring-0 sm:max-w-4xl"
      >
        {/* título só para leitores de tela */}
        <DialogTitle className="sr-only">Trailer de {title}</DialogTitle>
        <div className="aspect-video w-full">
          {/* o iframe só existe com o modal aberto: ao fechar, o vídeo para */}
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full"
            />
          )}
        </div>
        <DialogClose className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:text-[#FF6900] focus-visible:ring-2 focus-visible:ring-[#FF6900] focus-visible:outline-none">
          <XIcon className="size-5" />
          <span className="sr-only">Fechar trailer</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
