import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Loader2, SendHorizontal } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import * as messagesService from '@/services/messagesService'
import { getErrorMessage, getInitials, MESSAGE_MAX_LENGTH, timeAgo } from '@/utils/helpers'

// Conversa com uma pessoa: cabeçalho, balões e campo de texto
export function ChatWindow({ person, messages, onSent }) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef(null)
  const empty = content.trim() === ''
  const lastId = messages.at(-1)?.id

  // mensagem nova: rola até o fim
  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [lastId])

  async function send() {
    if (empty || sending) return
    setSending(true)
    try {
      onSent(await messagesService.send(person.id, content.trim()))
      setContent('')
    } catch (err) {
      // inclui o 403 de quando os dois não se seguem
      setError(getErrorMessage(err, 'Não foi possível enviar a mensagem.'))
    }
    setSending(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    send()
  }

  // Enter envia; Shift+Enter quebra a linha
  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  return (
    <>
      <header className="flex items-center gap-3 border-b border-border p-3">
        <Button asChild variant="ghost" size="icon" className="size-11 rounded-full md:hidden">
          <Link to="/mensagens" aria-label="Voltar para as conversas"><ArrowLeft /></Link>
        </Button>
        <Link to={`/usuarios/${person.id}`} className="flex min-w-0 items-center gap-3 rounded-lg">
          <Avatar className="size-10">
            <AvatarImage src={person.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(person.name)}</AvatarFallback>
          </Avatar>
          <h2 className="truncate font-medium">{person.name}</h2>
        </Link>
      </header>

      <div ref={listRef} role="log" aria-label={`Mensagens com ${person.name}`} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
        {messages.length === 0 && <p className="m-auto text-sm text-muted-foreground">Nenhuma mensagem ainda. Diga oi!</p>}
        {messages.map((message) => {
          const mine = message.senderId !== person.id
          return (
            <div key={message.id} className={`max-w-[80%] rounded-2xl px-4 py-2 ${mine ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-muted'}`}>
              <p className="break-words whitespace-pre-wrap">{message.content}</p>
              <p className="text-right text-xs opacity-70">{timeAgo(message.createdAt)}</p>
            </div>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border p-3">
        {error && <p role="alert" className="mb-2 text-sm text-destructive">{error}</p>}
        <div className="flex items-end gap-2">
          <Textarea
            value={content}
            onChange={(event) => {
              setContent(event.target.value)
              setError('')
            }}
            onKeyDown={handleKeyDown}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder="Escreva sua mensagem"
            aria-label="Texto da mensagem"
            aria-invalid={Boolean(error)}
            className="max-h-32 min-h-11"
          />
          <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" aria-label="Enviar" disabled={empty || sending}>
            {sending ? <Loader2 className="animate-spin" /> : <SendHorizontal />}
          </Button>
        </div>
      </form>
    </>
  )
}
