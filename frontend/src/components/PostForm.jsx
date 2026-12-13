import { useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ComingSoon } from '@/components/ComingSoon'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { POST_MAX_LENGTH } from '@/utils/helpers'

// Campos de texto e link de imagem com as validações. Usado para criar e para editar post.
// onSubmit recebe { content, imageUrl } e deve devolver true se deu certo (aí o formulário é limpo).
export function PostForm({ initialContent = '', initialImageUrl = '', submitLabel, onSubmit, onCancel }) {
  const [content, setContent] = useState(initialContent)
  const [imageUrl, setImageUrl] = useState(initialImageUrl)
  const [showImage, setShowImage] = useState(Boolean(initialImageUrl))
  const [sending, setSending] = useState(false)
  const [previewFailed, setPreviewFailed] = useState(false)

  const link = imageUrl.trim()
  const linkInvalid = showImage && link !== '' && !/^https?:\/\//.test(link)
  const empty = content.trim() === ''
  const tooLong = content.length > POST_MAX_LENGTH

  async function handleSubmit(event) {
    event.preventDefault()
    if (empty || tooLong || linkInvalid || (showImage && previewFailed)) return
    setSending(true)
    const done = await onSubmit({ content: content.trim(), imageUrl: showImage && link ? link : undefined })
    setSending(false)
    if (done) {
      setContent('')
      setImageUrl('')
      setShowImage(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <Textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="O que você está assistindo?"
        aria-label="Texto do post" id={initialContent ? undefined : "post-composer"}
        className="min-h-24"
        aria-invalid={tooLong}
      />

      {showImage && (
        <div className="grid gap-1">
          <Input
            type="url"
            value={imageUrl}
            onChange={(event) => {
              setImageUrl(event.target.value)
              setPreviewFailed(false)
            }}
            placeholder="Link de imagem (opcional)"
            aria-label="Link de imagem (opcional)"
            className="h-11"
            aria-invalid={linkInvalid}
          />
          {linkInvalid && <p role="alert" className="text-sm text-destructive">O link precisa começar com http:// ou https://</p>}
          {link && !linkInvalid && (
            previewFailed ? (
              <p role="alert" className="text-sm text-destructive">Não foi possível carregar essa imagem. Confira o link.</p>
            ) : (
              <img
                key={link}
                src={link}
                alt="Prévia da imagem do post"
                referrerPolicy="no-referrer"
                onError={() => setPreviewFailed(true)}
                className="mt-2 max-h-48 rounded-lg object-cover"
              />
            )
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {showImage ? (
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            onClick={() => {
              setShowImage(false)
              setImageUrl('')
              setPreviewFailed(false)
            }}
          >
            <X /> Remover imagem
          </Button>
        ) : (
          <Button type="button" variant="ghost" className="h-11" onClick={() => setShowImage(true)}>
            <ImagePlus /> Adicionar link de imagem
          </Button>
        )}
        <Button type="button" variant="ghost" className="h-11" disabled><ImagePlus /> Enviar imagem</Button>
        <ComingSoon />
        <span className={`ml-auto text-sm ${tooLong ? 'text-destructive' : 'text-muted-foreground'}`}>
          {content.length}/{POST_MAX_LENGTH}
        </span>
        {onCancel && <Button type="button" variant="outline" className="h-11" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit" className="h-11 px-6" disabled={empty || tooLong || linkInvalid || sending}>{submitLabel}</Button>
      </div>
    </form>
  )
}
