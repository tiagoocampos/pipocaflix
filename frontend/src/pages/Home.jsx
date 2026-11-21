import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ErrorState'
import { Logo } from '@/components/Logo'
import { MediaCard } from '@/components/MediaCard'
import { PageContainer } from '@/components/PageContainer'
import { SearchForm } from '@/components/SearchForm'
import { useAuth } from '@/context/AuthContext'
import { getList, getTrending } from '@/services/tmdbService'
import { useDocumentTitle } from '@/utils/helpers'

// Uma fileira com rolagem horizontal. O tipo 'trending' e as listas (movie/tv) usam o backend.
function MediaRow({ title, type, sort }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

  // busca os títulos quando a fileira aparece (ou quando clica em "tentar novamente")
  useEffect(() => {

    async function loadItems() {
      try {
        if (type === 'trending') {
          setItems(await getTrending())
        } else {
          const data = await getList(type, sort)
          setItems(data.results)
        }
      } catch (err) {
        setError(err)
      }
    }

    loadItems()
  }, [type, sort, reload])

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <section aria-label={title} className="py-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link to="/explorar" className="inline-flex min-h-11 items-center gap-1 text-sm text-primary hover:underline">
          Ver mais <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : (
        <ul className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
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
        </ul>
      )}
    </section>
  )
}

export default function Home() {
  useDocumentTitle('Descobrir')
  const { user } = useAuth()

  return (
    <PageContainer>
      <section className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-gradient-to-b from-card to-background px-4 py-10 text-center sm:py-14">
        <Logo className="text-4xl sm:text-5xl" />
        <p className="text-lg text-muted-foreground sm:text-xl">Seus filmes e séries, organizados.</p>
        <SearchForm className="w-full max-w-lg" />
        <div className="flex flex-wrap justify-center gap-3">
          {user ? (
            <Button asChild className="h-11 px-6"><Link to="/biblioteca">Ir para minha biblioteca</Link></Button>
          ) : (
            <>
              <Button asChild className="h-11 px-6"><Link to="/cadastrar">Criar conta</Link></Button>
              <Button asChild variant="outline" className="h-11 px-6"><Link to="/entrar">Entrar</Link></Button>
            </>
          )}
        </div>
      </section>
      <MediaRow title="Em alta esta semana" type="trending" />
      <MediaRow title="Filmes em cartaz" type="movie" sort="now_playing" />
      <MediaRow title="Séries populares" type="tv" sort="popular" />
    </PageContainer>
  )
}