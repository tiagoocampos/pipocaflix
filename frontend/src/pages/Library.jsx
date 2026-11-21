import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toggle } from '@/components/ui/toggle'
import { AddToListMenu } from '@/components/AddToListMenu'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { MediaCard } from '@/components/MediaCard'
import { MediaGrid } from '@/components/MediaGrid'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import * as statsService from '@/services/statsService'
import * as libraryService from '@/services/libraryService'
import { notifyError, STATUSES, useDocumentTitle } from '@/utils/helpers'

const EMPTY_MESSAGES = {
  ALL: 'Você ainda não salvou nenhum título.',
  WANT_TO_WATCH: 'Nada na fila por enquanto.',
  WATCHING: 'Você não está assistindo nada agora.',
  WATCHED: 'Nenhum título marcado como assistido.',
  DROPPED: 'Nenhum título abandonado.',
}

// Formas de ordenar a biblioteca
const byTitle = (a, b) => a.media.title.localeCompare(b.media.title, 'pt-BR')
const year = (item) => item.media.releaseDate?.slice(0, 4) ?? ''
const SORT_OPTIONS = [
  { value: 'recent', label: 'Adicionados recentemente', compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  { value: 'title', label: 'Título A–Z', compare: byTitle },
  { value: 'rating', label: 'Minha nota', compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || byTitle(a, b) },
  { value: 'year', label: 'Ano', compare: (a, b) => year(b).localeCompare(year(a)) || byTitle(a, b) },
]

export default function Library() {
  useDocumentTitle('Minha biblioteca')
  const [items, setItems] = useState(null) // null = carregando
  const [stats, setStats] = useState(null) // totais para as abas
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [status, setStatus] = useState('ALL')
  const [mediaType, setMediaType] = useState('ALL')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [sort, setSort] = useState('recent')

  // carrega a biblioteca (já filtrada pela API) quando a página abre, quando muda um filtro e depois de cada alteração
  useEffect(() => {
    async function loadData() {
      try {
        const filters = {}
        if (status !== 'ALL') filters.status = status
        if (mediaType !== 'ALL') filters.mediaType = mediaType
        if (onlyFavorites) filters.favorite = true
        const [libraryItems, libraryStats] = await Promise.all([libraryService.list(filters), statsService.getStats()])
        setItems(libraryItems)
        setStats(libraryStats)
      } catch (error) {
        setError(error)
      }
    }

    loadData()
  }, [status, mediaType, onlyFavorites, reload])

  // a API já filtra; aqui só ordena
  const compare = SORT_OPTIONS.find((option) => option.value === sort).compare
  const visible = [...(items ?? [])].sort(compare)

  async function toggleFavorite(item) {
    try {
      await libraryService.update(item.id, { isFavorite: !item.isFavorite })
      toast.success(item.isFavorite ? 'Removido dos favoritos' : 'Adicionado aos favoritos')
      setReload(reload + 1)
    } catch (err) {
      notifyError(err)
    }
  }

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Minha biblioteca"
        description={stats ? `${stats.total} ${stats.total === 1 ? 'título' : 'títulos'} salvos` : undefined}
      />

      <div className="scrollbar-none -mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Tabs value={status} onValueChange={setStatus}>
          <TabsList>
            <TabsTrigger value="ALL" className="min-h-9 px-4">Todos ({stats?.total ?? 0})</TabsTrigger>
            {STATUSES.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="min-h-9 px-4">
                {label} ({stats?.byStatus[value] ?? 0})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Select value={mediaType} onValueChange={setMediaType}>
          <SelectTrigger className="h-11 w-36" aria-label="Tipo"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os tipos</SelectItem>
            <SelectItem value="MOVIE">Filmes</SelectItem>
            <SelectItem value="SERIES">Séries</SelectItem>
          </SelectContent>
        </Select>
        <Toggle variant="outline" className="h-11 px-4" pressed={onlyFavorites} onPressedChange={setOnlyFavorites}>
          <Star /> Só favoritos
        </Toggle>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-11 w-56 sm:ml-auto" aria-label="Ordenar por"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : items === null ? (
        <MediaGrid aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="aspect-[2/3] w-full" />)}
        </MediaGrid>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={stats?.total === 0 || (status !== 'ALL' && mediaType === 'ALL' && !onlyFavorites) ? EMPTY_MESSAGES[status] : 'Nenhum título com esses filtros.'}
          description="Descubra filmes e séries e salve o que quiser assistir."
        >
          <Button asChild className="h-11 px-6"><Link to="/">Descobrir títulos</Link></Button>
        </EmptyState>
      ) : (
        <MediaGrid>
          {visible.map((item) => (
            <MediaCard
              key={item.id}
              media={item.media}
              item={item}
              onToggleFavorite={() => toggleFavorite(item)}
              actions={<AddToListMenu media={item.media} compact />}
            />
          ))}
        </MediaGrid>
      )}
    </PageContainer>
  )
}
