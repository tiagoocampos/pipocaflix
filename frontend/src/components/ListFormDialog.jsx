import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LIST_NAME_MAX_LENGTH } from '@/utils/helpers'

function ListForm({ title, initialName, submitLabel, onSubmit, onCancel, pending, error }) {
  const [name, setName] = useState(initialName)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(name.trim())
      }}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Dê um nome único para a lista (até {LIST_NAME_MAX_LENGTH} caracteres).</DialogDescription>
      </DialogHeader>
      <div className="my-4 grid gap-2">
        <Label htmlFor="list-name">Nome da lista</Label>
        <Input
          id="list-name"
          autoFocus
          value={name}
          maxLength={LIST_NAME_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="h-11"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'list-name-error' : undefined}
        />
        {error && <p id="list-name-error" role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" className="h-11" disabled={pending || !name.trim()}>{submitLabel}</Button>
      </DialogFooter>
    </form>
  )
}

// Diálogo de criar/renomear lista. O formulário nasce de novo a cada abertura, então o campo volta ao valor inicial.
export function ListFormDialog({ open, onOpenChange, ...props }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ListForm {...props} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
