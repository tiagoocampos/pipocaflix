import { useState } from 'react'
import { ListPlus, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ListFormDialog } from '@/components/ListFormDialog'
import * as listsService from '@/services/listsService'
import { getErrorMessage, notifyError } from '@/utils/helpers'

// Menu "Adicionar a uma lista", com opção de criar uma nova lista na hora
export function AddToListMenu({ media, compact = false }) {
  const [lists, setLists] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  // carrega as listas só quando o menu abre
  async function handleOpenChange(open) {
    if (!open) return
    try {
      setLists(await listsService.list())
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function addToList(list) {
    try {
      await listsService.addItem(list.id, media)
      toast.success(`Adicionado à lista “${list.name}”`)
    } catch (error) {
      notifyError(error)
    }
  }

  async function createAndAdd(name) {
    setSaving(true)
    try {
      const list = await listsService.create(name)
      await listsService.addItem(list.id, media)
      toast.success(`Lista “${list.name}” criada com o título`)
      setDialogOpen(false)
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
    setSaving(false)
  }

  return (
    <>
      <DropdownMenu onOpenChange={handleOpenChange}>
        <DropdownMenuTrigger asChild>
          {compact ? (
            <Button variant="secondary" size="icon" className="size-11 rounded-full bg-black/70 hover:bg-black/90" aria-label={`Adicionar ${media.title} a uma lista`}>
              <ListPlus className="size-5" />
            </Button>
          ) : (
            <Button variant="outline" className="h-11 px-4"><ListPlus /> Adicionar a uma lista</Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>Suas listas</DropdownMenuLabel>
          {lists.length === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">Você ainda não tem listas.</p>}
          {lists.map((list) => (
            <DropdownMenuItem key={list.id} className="min-h-11" onSelect={() => addToList(list)}>
              <span className="truncate">{list.name}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="min-h-11"
            onSelect={() => {
              setFormError('')
              setDialogOpen(true)
            }}
          >
            <Plus /> Nova lista…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ListFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Nova lista"
        initialName=""
        submitLabel="Criar e adicionar"
        onSubmit={createAndAdd}
        pending={saving}
        error={formError}
      />
    </>
  )
}
