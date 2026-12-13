import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ErrorState'
import { MediaCard } from '@/components/MediaCard'
import { PageContainer } from '@/components/PageContainer'
import { ScrollRow } from '@/components/ScrollRow'
import { useAuth } from '@/context/AuthContext'
import * as libraryService from '@/services/libraryService'
import { getList, getTrending } from '@/services/tmdbService'
import { useDocumentTitle } from '@/utils/helpers'

// Uma fileira com rolagem horizontal. O tipo 'trending' e as listas (movie/tv) usam o backend.
function MediaRow({ title, type, sort }) {
  // "Ver mais" abre o Explorar já na aba e na lista certas
  const seeMoreLink = type === 'trending' ? '/explorar' : `/explorar?tipo=${type}&lista=${sort}`
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

  // busca os títulos quando a fileira aparece (ou quando clica em "tentar novamente")
  useEffect(() => {
    let ignore = false

    async function loadItems() {
      try {
        if (type === 'trending') {
          const trending = await getTrending()
          if (!ignore) setItems(trending)
        } else {
          const data = await getList(type, sort)
          if (!ignore) setItems(data.results)
        }
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    loadItems()
    return () => {
      ignore = true
    }
  }, [type, sort, reload])

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <section aria-label={title} className="py-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link to={seeMoreLink} className="inline-flex min-h-11 items-center gap-1 text-sm text-primary hover:underline">
          Ver mais <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : (
        <ScrollRow label={title}>
          {items === null
            ? Array.from({ length: 8 }, (_, index) => (
                <li key={index} className="w-36 shrink-0 sm:w-44">
                  <Skeleton className="aspect-[2/3] w-full" />
                </li>
              ))
            : items.map((media) => (
                <li key={`${media.mediaType}-${media.tmdbId}`} className="w-36 shrink-0 snap-start sm:w-44">
                  <MediaCard media={media} />
                </li>
              ))}
        </ScrollRow>
      )}
    </section>
  )
}

// Fileira da biblioteca do usuário (só aparece se tiver títulos nesse status)
function LibraryRow({ title, status }) {
  const [items, setItems] = useState(null)

  useEffect(() => {
    let ignore = false

    async function loadItems() {
      try {
        const data = await libraryService.list({ status })
        if (!ignore) setItems(data)
      } catch {
        // é um extra da home: se falhar, a fileira simplesmente não aparece
        if (!ignore) setItems([])
      }
    }

    loadItems()
    return () => {
      ignore = true
    }
  }, [status])

  if (!items || items.length === 0) return null

  return (
    <section aria-label={title} className="py-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link to="/biblioteca" className="inline-flex min-h-11 items-center gap-1 text-sm text-primary hover:underline">
          Ver biblioteca <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      <ScrollRow label={title}>
        {items.map((item) => (
          <li key={item.id} className="w-36 shrink-0 snap-start sm:w-44">
            <MediaCard media={item.media} item={item} />
          </li>
        ))}
      </ScrollRow>
    </section>
  )
}

export default function Home() {
  useDocumentTitle('Início')
  const { user } = useAuth()
  const firstName = user?.name?.trim().split(/\s+/)[0]

  return (
    <PageContainer>
      {user ? (
        // logado: saudação curta
        <section className="flex flex-wrap items-center justify-between gap-3 py-2">
          <h1 className="text-2xl font-semibold sm:text-3xl">Olá, {firstName}</h1>
          <Button asChild variant="outline" className="h-11 px-5"><Link to="/biblioteca">Ir para minha biblioteca</Link></Button>
        </section>
      ) : (
        // visitante: chamada para o cadastro
        <section className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-gradient-to-b from-card to-background px-4 py-10 text-center sm:py-14">
          <h1 className="text-3xl font-bold sm:text-5xl">Seus filmes e séries, organizados.</h1>
          <p className="max-w-xl text-lg text-muted-foreground">Salve o que quer assistir, dê nota e compartilhe com a comunidade.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild className="h-11 px-6"><Link to="/cadastrar">Criar conta</Link></Button>
            <Button asChild variant="outline" className="h-11 px-6"><Link to="/entrar">Entrar</Link></Button>
          </div>
        </section>
      )}
      {user && <LibraryRow title="Continue assistindo" status="WATCHING" />}
      {user && <LibraryRow title="Na minha fila" status="WANT_TO_WATCH" />}
      <MediaRow title="Em alta esta semana" type="trending" />
      <MediaRow title="Filmes em cartaz" type="movie" sort="now_playing" />
      <MediaRow title="Séries populares" type="tv" sort="popular" />
    </PageContainer>
  )
}
