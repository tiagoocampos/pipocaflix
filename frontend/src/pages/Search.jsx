import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { MediaResults } from '@/components/MediaResults'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { PeopleResults } from '@/components/PeopleResults'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { search } from '@/services/tmdbService'
import { useDocumentTitle } from '@/utils/helpers'

// Resultados de filmes e séries (o texto vem do ?q= da URL)
function TitleResults({ query }) {
  const [scope, setScope] = useState('all')
  const [results, setResults] = useState(null) // null = ainda não chegou resposta
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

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
        if (!ignore) setError(err)
      }
    }

    loadResults()
    return () => {
      ignore = true
    }
  }, [query, scope, reload])

  if (query.length < 2) {
    return <EmptyState icon={SearchIcon} title="Comece a digitar" description="Digite pelo menos 2 letras na busca do topo." />
  }

  return (
    <>
      <Select value={scope} onValueChange={setScope}>
        <SelectTrigger className="mb-6 h-11 w-44" aria-label="Tipo de título"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Filmes e séries</SelectItem>
          <SelectItem value="movie">Só filmes</SelectItem>
          <SelectItem value="tv">Só séries</SelectItem>
        </SelectContent>
      </Select>
      <MediaResults
        items={results ?? []}
        loading={results === null}
        error={error}
        onRetry={() => {
          setError(null)
          setReload(reload + 1)
        }}
        emptyTitle={`Nada encontrado para “${query}”`}
        emptyDescription="Confira a grafia ou tente outro título."
      />
    </>
  )
}

export default function Search() {
  useDocumentTitle('Buscar')
  const [searchParams, setSearchParams] = useSearchParams()
  // o texto vem da busca do cabeçalho (?q=); a aba fica em ?tipo=
  const query = (searchParams.get('q') ?? '').trim()
  const tab = searchParams.get('tipo') === 'pessoas' ? 'pessoas' : 'titulos'

  function changeTab(value) {
    const params = {}
    if (query) params.q = query
    if (value === 'pessoas') params.tipo = 'pessoas'
    setSearchParams(params, { replace: true })
  }

  return (
    <PageContainer>
      <PageHeader title="Buscar" description={query ? `Resultados para “${query}”` : undefined} />
      <Tabs value={tab} onValueChange={changeTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="titulos" className="px-4">Filmes e séries</TabsTrigger>
          <TabsTrigger value="pessoas" className="px-4">Pessoas</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === 'pessoas' ? <PeopleResults query={query} /> : <TitleResults query={query} />}
    </PageContainer>
  )
}
