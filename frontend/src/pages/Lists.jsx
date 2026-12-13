import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListVideo, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { ListFormDialog } from '@/components/ListFormDialog'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import * as listsService from '@/services/listsService'
import { imageUrl } from '@/services/tmdbService'
import { getErrorMessage, notifyError, useDocumentTitle } from '@/utils/helpers'

// Até 4 pôsteres da lista, lado a lado
function PosterCollage({ items }) {
  const posters = items.slice(0, 4)
  return (
    <div className="grid aspect-[16/9] grid-cols-4 gap-1 overflow-hidden rounded-lg bg-muted" aria-hidden>
      {posters.map(({ media }) =>
        media.posterPath ? (
          <img key={media.id} src={imageUrl(media.posterPath, 'w185')} width="185" height="278" alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        ) : (
          <div key={media.id} className="bg-card" />
        ),
      )}
      {posters.length === 0 && <ListVideo className="col-span-4 m-auto size-8 text-muted-foreground" />}
    </div>
  )
}

export default function Lists() {
  useDocumentTitle('Minhas listas')
  const [lists, setLists] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [dialog, setDialog] = useState(null) // { mode: 'create' } ou { mode: 'rename', list }
  const [toDelete, setToDelete] = useState(null) // lista que está para ser excluída
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  // carrega as listas quando a página abre e depois de cada alteração
  useEffect(() => {
    let ignore = false

    async function loadData() {
      try {
        const data = await listsService.list()
        if (!ignore) setLists(data)
      } catch (error) {
        if (!ignore) setError(error)
      }
    }

    loadData()
    return () => {
      ignore = true
    }
  }, [reload])

  function openDialog(next) {
    setFormError('')
    setDialog(next)
  }

  // criar ou renomear, dependendo do diálogo aberto
  async function submitForm(name) {
    setSaving(true)
    try {
      if (dialog.mode === 'create') {
        await listsService.create(name)
        toast.success('Lista criada')
      } else {
        await listsService.rename(dialog.list.id, name)
        toast.success('Lista renomeada')
      }
      setDialog(null)
      setReload(reload + 1)
    } catch (err) {
      setFormError(getErrorMessage(err))
    }
    setSaving(false)
  }

  async function confirmDelete() {
    setSaving(true)
    try {
      await listsService.remove(toDelete.id)
      toast.success('Lista excluída')
      setReload(reload + 1)
    } catch (err) {
      notifyError(err)
    }
    setSaving(false)
    setToDelete(null)
  }

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Minhas listas"
        description="Agrupe títulos do jeito que quiser."
        actions={<Button className="h-11 px-4" onClick={() => openDialog({ mode: 'create' })}><Plus /> Nova lista</Button>}
      />

      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : lists === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-48 w-full" />)}
        </div>
      ) : lists.length === 0 ? (
        <EmptyState icon={ListVideo} title="Você ainda não criou listas" description="Crie uma lista e adicione títulos pela biblioteca ou pela página do filme.">
          <Button className="h-11 px-6" onClick={() => openDialog({ mode: 'create' })}>Criar primeira lista</Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lists.map((list) => (
            <li key={list.id} className="relative rounded-xl border border-border bg-card p-3">
              <Link to={`/listas/${list.id}`} className="block rounded-lg outline-offset-4">
                <PosterCollage items={list.items} />
                <h2 className="mt-3 truncate pr-12 font-medium">{list.name}</h2>
                <p className="text-sm text-muted-foreground">{list.itemsCount} {list.itemsCount === 1 ? 'título' : 'títulos'}</p>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="absolute right-2 bottom-3 size-11" aria-label={`Opções da lista ${list.name}`}>
                    <MoreVertical />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="min-h-11" onSelect={() => openDialog({ mode: 'rename', list })}><Pencil /> Renomear</DropdownMenuItem>
                  <DropdownMenuItem className="min-h-11 text-destructive" onSelect={() => setToDelete(list)}><Trash2 /> Excluir</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}

      {/* o key faz o formulário começar do zero a cada abertura */}
      <ListFormDialog
        key={dialog ? `${dialog.mode}-${dialog.list?.id}` : 'closed'}
        open={Boolean(dialog)}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog?.mode === 'rename' ? 'Renomear lista' : 'Nova lista'}
        initialName={dialog?.list?.name ?? ''}
        submitLabel={dialog?.mode === 'rename' ? 'Salvar' : 'Criar'}
        onSubmit={submitForm}
        pending={saving}
        error={formError}
      />

      {/* confirmação de exclusão */}
      <Dialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir lista?</DialogTitle>
            <DialogDescription>{`A lista “${toDelete?.name}” será excluída. Os títulos continuam na sua biblioteca.`}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="h-11" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" className="h-11" onClick={confirmDelete} disabled={saving}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}
