import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MediaResults } from '@/components/MediaResults'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { discover, getGenres, getList } from '@/services/tmdbService'
import { useDocumentTitle } from '@/utils/helpers'

const SORTS = {
  movie: [
    { value: 'popular', label: 'Populares' },
    { value: 'top_rated', label: 'Mais bem avaliados' },
    { value: 'now_playing', label: 'Em cartaz' },
  ],
  tv: [
    { value: 'popular', label: 'Populares' },
    { value: 'top_rated', label: 'Mais bem avaliadas' },
    { value: 'on_the_air', label: 'No ar' },
  ],
}

export default function Explore() {
  useDocumentTitle('Explorar')
  const [searchParams, setSearchParams] = useSearchParams()
  // aba, lista e página ficam na URL (?tipo=tv&lista=popular&pagina=2)
  const type = searchParams.get('tipo') === 'tv' ? 'tv' : 'movie'
  const genre = /^\d+$/.test(searchParams.get('genero') ?? '') ? searchParams.get('genero') : ''
  const listParam = searchParams.get('lista')
  // com um gênero escolhido só existem "Populares" e "Mais bem avaliados"
  const sortOptions = genre ? SORTS[type].slice(0, 2) : SORTS[type]
  const sort = sortOptions.some((option) => option.value === listParam) ? listParam : 'popular'
  const page = Math.max(1, Number.parseInt(searchParams.get('pagina'), 10) || 1)
  const [data, setData] = useState(null) // { key, items, totalPages }
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [genres, setGenres] = useState({}) // { movie: [...], tv: [...] }; um gênero que falhar só some do filtro

  // identifica a busca atual: se a resposta guardada é de outra, ainda estamos carregando
  const key = `${type}-${genre}-${sort}-${page}`
  const loading = data?.key !== key && !error

  useEffect(() => {
    let ignore = false

    async function loadPage() {
      try {
        const result = genre ? await discover(type, genre, sort, page) : await getList(type, sort, page)
        if (ignore) return
        setData({ key, items: result.results, totalPages: result.totalPages })
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    loadPage()
    return () => {
      ignore = true
    }
  }, [type, genre, sort, page, key, reload])

  // carrega a lista de gêneros da aba atual (uma vez por aba)
  const genresLoaded = Boolean(genres[type])
  useEffect(() => {
    if (genresLoaded) return
    let ignore = false

    async function loadGenres() {
      try {
        const list = await getGenres(type)
        if (!ignore) setGenres((current) => ({ ...current, [type]: list }))
      } catch {
        if (!ignore) setGenres((current) => ({ ...current, [type]: [] }))
      }
    }

    loadGenres()
    return () => {
      ignore = true
    }
  }, [type, genresLoaded])

  function updateUrl(nextType, nextSort, nextPage = 1, nextGenre = genre) {
    const params = { tipo: nextType, lista: nextSort }
    if (nextGenre) params.genero = nextGenre
    if (nextPage > 1) params.pagina = String(nextPage)
    setError(null)
    setSearchParams(params)
  }

  // clicou em um número de página
  function goToPage(number) {
    updateUrl(type, sort, number)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const items = data?.key === key ? data.items : []
  const totalPages = data?.totalPages ?? 1

  return (
    <PageContainer>
      <PageHeader
        title="Explorar"
        description="Descubra filmes e séries por categoria."
        actions={
          <Select value={sort} onValueChange={(value) => updateUrl(type, value, 1)}>
            <SelectTrigger className="h-11 w-52" aria-label="Ordenar por"><SelectValue /></SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {/* trocar de aba zera o gênero (os ids são diferentes em filmes e séries) */}
        <Tabs value={type} onValueChange={(value) => updateUrl(value, 'popular', 1, '')}>
          <TabsList>
            <TabsTrigger value="movie" className="px-4">Filmes</TabsTrigger>
            <TabsTrigger value="tv" className="px-4">Séries</TabsTrigger>
          </TabsList>
        </Tabs>
        {(genres[type]?.length ?? 0) > 0 && (
          <Select value={genre || 'all'} onValueChange={(value) => updateUrl(type, sort, 1, value === 'all' ? '' : value)}>
            <SelectTrigger className="h-11 w-52" aria-label="Gênero"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os gêneros</SelectItem>
              {genres[type].map((item) => <SelectItem key={item.id} value={String(item.id)}>{item.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>
      <MediaResults
        items={items}
        loading={loading}
        error={error}
        onRetry={() => { setError(null); setReload(reload + 1) }}
        emptyTitle="Nenhum título encontrado"
      />
      {!error && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} loading={loading} />}
    </PageContainer>
  )
}
