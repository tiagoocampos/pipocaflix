import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { COMMENT_MAX_LENGTH } from '@/utils/helpers'

// Usado para comentar e para editar um comentário.
// onSubmit recebe o texto e deve devolver true se deu certo (aí o campo é limpo).
export function CommentForm({ initialContent = '', submitLabel, onSubmit, onCancel }) {
  const [content, setContent] = useState(initialContent)
  const [sending, setSending] = useState(false)

  const empty = content.trim() === ''
  const tooLong = content.length > COMMENT_MAX_LENGTH

  async function handleSubmit(event) {
    event.preventDefault()
    if (empty || tooLong) return
    setSending(true)
    const done = await onSubmit(content.trim())
    setSending(false)
    if (done) setContent('')
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-2">
      <Textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="Escreva um comentário"
        aria-label="Texto do comentário"
        aria-invalid={tooLong}
      />
      <div className="flex items-center justify-end gap-2">
        <span className={`mr-auto text-sm ${tooLong ? 'text-destructive' : 'text-muted-foreground'}`}>
          {content.length}/{COMMENT_MAX_LENGTH}
        </span>
        {onCancel && <Button type="button" variant="outline" className="h-11" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit" className="h-11 px-6" disabled={empty || tooLong || sending}>{submitLabel}</Button>
      </div>
    </form>
  )
}
