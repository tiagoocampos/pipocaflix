import { useEffect, useState } from 'react'
import { MediaResults } from '@/components/MediaResults'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getList } from '@/services/tmdbService'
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
  const [type, setType] = useState('movie')
  const [sort, setSort] = useState('popular')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // busca UMA página e mostra só os títulos dela
  async function loadPage(nextPage, nextType, nextSort) {
    setLoading(true)
    setError(null)
    setItems([])
    try {
      const data = await getList(nextType, nextSort, nextPage)
      setItems(data.results)
      setTotalPages(data.totalPages)
      setPage(nextPage)
    } catch (err) {
      setError(err)
    }
    setLoading(false)
  }

  // quando a tela abre, busca a página 1
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPage(1, 'movie', 'popular')
  }, [])

  // troca de aba ou de ordenação: volta para a página 1
  function changeFilters(nextType, nextSort) {
    setType(nextType)
    setSort(nextSort)
    loadPage(1, nextType, nextSort)
  }

  // clicou em um número de página
  function goToPage(number) {
    loadPage(number, type, sort)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <PageContainer>
      <PageHeader
        title="Explorar"
        description="Descubra filmes e séries por categoria."
        actions={
          <Select value={sort} onValueChange={(value) => changeFilters(type, value)}>
            <SelectTrigger className="h-11 w-52" aria-label="Ordenar por"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORTS[type].map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      <Tabs value={type} onValueChange={(value) => changeFilters(value, 'popular')} className="mb-6">
        <TabsList>
          <TabsTrigger value="movie" className="min-h-9 px-4">Filmes</TabsTrigger>
          <TabsTrigger value="tv" className="min-h-9 px-4">Séries</TabsTrigger>
        </TabsList>
      </Tabs>
      <MediaResults
        items={items}
        loading={loading}
        error={error}
        onRetry={() => loadPage(page, type, sort)}
        emptyTitle="Nenhum título encontrado"
      />
      {!error && <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} loading={loading} />}
    </PageContainer>
  )
}
