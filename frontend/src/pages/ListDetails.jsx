import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ListVideo, Pencil, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { ListFormDialog } from '@/components/ListFormDialog'
import { MediaCard } from '@/components/MediaCard'
import { MediaGrid } from '@/components/MediaGrid'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import * as listsService from '@/services/listsService'
import { getErrorMessage, notifyError, useDocumentTitle } from '@/utils/helpers'

export default function ListDetails() {
  const { id } = useParams()
  const [list, setList] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [renaming, setRenaming] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  useDocumentTitle(list?.name)

  // carrega a lista (com os títulos) quando a página abre e depois de cada alteração
  useEffect(() => {
    let ignore = false

    async function loadData() {
      try {
        const data = await listsService.get(id)
        if (!ignore) setList(data)
      } catch (error) {
        if (!ignore) setError(error)
      }
    }

    loadData()
    return () => {
      ignore = true
    }
  }, [id, reload])

  async function rename(name) {
    setSaving(true)
    try {
      await listsService.rename(id, name)
      toast.success('Lista renomeada')
      setRenaming(false)
      setReload(reload + 1)
    } catch (err) {
      setFormError(getErrorMessage(err))
    }
    setSaving(false)
  }

  async function removeItem(media) {
    try {
      await listsService.removeItem(id, media.id)
      toast.success(`“${media.title}” removido da lista`)
      setReload(reload + 1)
    } catch (err) {
      notifyError(err)
    }
  }

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  const back = (
    <Button asChild variant="ghost" className="mb-4 h-11 px-3">
      <Link to="/listas"><ArrowLeft /> Minhas listas</Link>
    </Button>
  )

  // 404 = a lista não existe (ou não é do usuário)
  if (error?.response?.status === 404 || error?.response?.status === 400) {
    return (
      <PageContainer>
        {back}
        <EmptyState icon={ListVideo} title="Lista não encontrada" description="Ela pode ter sido excluída.">
          <Button asChild className="h-11 px-6"><Link to="/listas">Ver minhas listas</Link></Button>
        </EmptyState>
      </PageContainer>
    )
  }
  if (error) return <PageContainer>{back}<ErrorState error={error} onRetry={retry} /></PageContainer>
  if (list === null) return <PageContainer aria-busy="true"><Skeleton className="mb-6 h-10 w-64" /><Skeleton className="h-64 w-full" /></PageContainer>
  return (
    <PageContainer>
      {back}
      <PageHeader
        title={list.name}
        description={`${list.items.length} ${list.items.length === 1 ? 'título' : 'títulos'}`}
        actions={
          <Button
            variant="outline"
            className="h-11 px-4"
            onClick={() => {
              setFormError('')
              setRenaming(true)
            }}
          >
            <Pencil /> Renomear
          </Button>
        }
      />
      {list.items.length === 0 ? (
        <EmptyState icon={ListVideo} title="Esta lista está vazia" description="Adicione títulos pela biblioteca ou pela página de um filme ou série.">
          <Button asChild className="h-11 px-6"><Link to="/explorar">Explorar títulos</Link></Button>
        </EmptyState>
      ) : (
        <MediaGrid>
          {list.items.map(({ media }) => (
            <MediaCard
              key={media.id}
              media={media}
              actions={
                <Button
                  variant="secondary"
                  size="icon"
                  className="size-11 rounded-full bg-black/70 hover:bg-black/90"
                  aria-label={`Remover ${media.title} da lista`}
                  onClick={() => removeItem(media)}
                >
                  <X className="size-5" />
                </Button>
              }
            />
          ))}
        </MediaGrid>
      )}
      <ListFormDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Renomear lista"
        initialName={list.name}
        submitLabel="Salvar"
        onSubmit={rename}
        pending={saving}
        error={formError}
      />
    </PageContainer>
  )
}
