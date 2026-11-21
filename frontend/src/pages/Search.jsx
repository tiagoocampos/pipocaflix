import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { MediaResults } from '@/components/MediaResults'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { search } from '@/services/tmdbService'
import { useDocumentTitle } from '@/utils/helpers'

export default function Search() {
  useDocumentTitle('Buscar')
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''
  const [value, setValue] = useState(urlQuery)
  const [scope, setScope] = useState('all')
  const [results, setResults] = useState(null) // null = ainda não chegou resposta
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const query = urlQuery.trim()

  // espera 400ms depois de parar de digitar e então atualiza o ?q= da URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const typed = value.trim()
      if (typed !== urlQuery) setSearchParams(typed ? { q: typed } : {}, { replace: true })
    }, 400)
    return () => clearTimeout(timer)
  }, [value, urlQuery, setSearchParams])

  // busca quando o texto da URL (ou o filtro) muda
  useEffect(() => {
    if (query.length < 2) return
    let ignore = false

    async function loadResults() {
      try {
        const data = await search(query, scope)
        if (ignore) return
        setResults(data)
        setError(null)
      } catch (err) {
        if (ignore) return
        setError(err)
      }
    }

    loadResults()

    return () => {
      ignore = true
    }
  }, [query, scope, reload])

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <PageContainer>
      <PageHeader title="Buscar" description="Encontre filmes e séries pelo título." />
      <div className="relative mb-4">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Digite o nome de um filme ou série"
          aria-label="Buscar filmes e séries"
          className="h-12 pl-9 text-base"
        />
      </div>
      <Tabs value={scope} onValueChange={setScope} className="mb-6">
        <TabsList>
          <TabsTrigger value="all" className="min-h-9 px-4">Tudo</TabsTrigger>
          <TabsTrigger value="movie" className="min-h-9 px-4">Filmes</TabsTrigger>
          <TabsTrigger value="tv" className="min-h-9 px-4">Séries</TabsTrigger>
        </TabsList>
      </Tabs>
      {query.length < 2 ? (
        <EmptyState icon={SearchIcon} title="Comece a digitar" description="Digite pelo menos 2 letras para buscar." />
      ) : (
        <MediaResults
          items={results ?? []}
          loading={results === null}
          error={error}
          onRetry={retry}
          emptyTitle={`Nada encontrado para “${query}”`}
          emptyDescription="Confira a grafia ou tente outro título."
        />
      )}
    </PageContainer>
  )
}
