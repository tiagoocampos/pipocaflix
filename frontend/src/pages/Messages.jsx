import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ChatWindow } from '@/components/ChatWindow'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { useAuth } from '@/context/AuthContext'
import * as messagesService from '@/services/messagesService'
import * as usersService from '@/services/usersService'
import { cn, getInitials, timeAgo, useDocumentTitle } from '@/utils/helpers'

const REFRESH_MS = 10000

// junta a mensagem ao histórico da pessoa, sem repetir
function addMessage(history, otherId, message) {
  return { ...history, [otherId]: { ...history[otherId], [message.id]: message } }
}

// Chat: conversas de um lado, a conversa aberta (/mensagens/:userId) do outro. No celular, uma de cada vez.
export default function Messages() {
  const { userId } = useParams()
  const { user } = useAuth()
  const [conversations, setConversations] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  // o backend ainda não lista o histórico: guardamos o que aparece enquanto a tela está aberta
  const [history, setHistory] = useState({})
  const [fetched, setFetched] = useState(null) // { id, person, error } de quem ainda não está na lista

  const known = conversations?.find((conversation) => conversation.user.id === userId)?.user
  // só vale o que foi buscado para a conversa aberta (sem userId não há conversa)
  const current = fetched && fetched.id === userId ? fetched : null
  const person = known ?? current?.person ?? null
  const personError = known ? null : current?.error
  useDocumentTitle(person?.name ?? 'Mensagens')

  // carrega as conversas e atualiza de tempos em tempos, para as respostas aparecerem
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await messagesService.conversations()
        if (ignore) return
        setConversations(data)
        setHistory((current) => data.reduce((acc, { user: other, lastMessage }) => addMessage(acc, other.id, lastMessage), current))
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      ignore = true
      clearInterval(timer)
    }
  }, [reload])

  // conversa nova (veio pelo perfil): busca o nome e a foto da pessoa
  const needsPerson = Boolean(userId) && conversations !== null && !known
  useEffect(() => {
    if (!needsPerson) return
    let ignore = false

    async function load() {
      try {
        const data = await usersService.get(userId)
        if (!ignore) setFetched({ id: userId, person: data })
      } catch (err) {
        if (!ignore) setFetched({ id: userId, error: err })
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [userId, needsPerson, reload])

  const handleSent = useCallback((message) => {
    setHistory((current) => addMessage(current, message.receiverId, message))
    setReload((v) => v + 1)
  }, [])

  function retry() {
    setError(null)
    setFetched(null)
    setReload((v) => v + 1)
  }

  if (userId === user.id) return <Navigate to="/mensagens" replace />

  function renderList() {
    if (conversations === null) return (
      <div className="grid gap-2 p-3">
        {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-16 w-full" />)}
      </div>
    )
    if (conversations.length === 0) return (
      <p className="p-4 text-sm text-muted-foreground">
        Nenhuma conversa ainda. Abra o perfil de alguém que você segue (e que segue você) e clique em “Mensagem”.
      </p>
    )

    return (
      <ul>
        {conversations.map(({ user: other, lastMessage, unread }) => (
          <li key={other.id}>
            <Link
              to={`/mensagens/${other.id}`}
              aria-current={other.id === userId ? 'page' : undefined}
              className={cn('flex items-center gap-3 p-3 transition-colors hover:bg-accent', other.id === userId && 'bg-accent')}
            >
              <Avatar className="size-11">
                <AvatarImage src={other.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(other.name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-medium">{other.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{timeAgo(lastMessage.createdAt)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm text-muted-foreground">
                    {lastMessage.senderId === user.id && 'Você: '}{lastMessage.content}
                  </span>
                  {unread > 0 && <Badge className="ml-auto shrink-0">{unread} {unread === 1 ? 'nova' : 'novas'}</Badge>}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  function renderChat() {
    if (!userId) return (
      <div className="m-auto grid justify-items-center gap-2 p-4 text-center text-muted-foreground">
        <MessageCircle className="size-8" aria-hidden />
        <p>Escolha uma conversa</p>
      </div>
    )
    if (personError) return <ErrorState error={personError} onRetry={retry} title="Não foi possível abrir a conversa" />
    if (!person) return <Skeleton className="m-3 h-16" />

    const messages = Object.values(history[userId] ?? {}).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    // o key faz o campo de texto começar vazio em cada conversa
    return <ChatWindow key={userId} person={person} messages={messages} onSent={handleSent} />
  }

  // falha numa atualização automática não derruba a tela que já está carregada
  if (error && conversations === null) return (
    <PageContainer className="max-w-2xl">
      <ErrorState error={error} onRetry={retry} title="Não foi possível carregar as mensagens" />
    </PageContainer>
  )

  return (
    <PageContainer className="max-w-5xl">
      <div className="flex h-[calc(100dvh-12rem)] min-h-96 overflow-hidden rounded-xl border border-border bg-card md:h-[calc(100dvh-8rem)]">
        <aside className={cn('w-full flex-col md:flex md:w-80 md:shrink-0 md:border-r md:border-border', userId ? 'hidden' : 'flex')}>
          <h1 className="border-b border-border p-4 text-lg font-semibold">Mensagens</h1>
          <div className="min-h-0 flex-1 overflow-y-auto">{renderList()}</div>
        </aside>
        <section aria-label="Conversa" className={cn('min-w-0 flex-1 flex-col md:flex', userId ? 'flex' : 'hidden')}>
          {renderChat()}
        </section>
      </div>
    </PageContainer>
  )
}
