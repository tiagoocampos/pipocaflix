import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { PasswordInput } from '@/components/PasswordInput'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/utils/helpers'

// Confirmação da exclusão (fica dentro do diálogo; é montado de novo a cada abertura)
function DeleteAccountForm({ submitting, setSubmitting }) {
  const { deleteAccount } = useAuth()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      // dá certo = a conta some e o AuthContext já sai e leva para o início
      await deleteAccount(password)
    } catch (error) {
      // quem sabe se a conta tem senha é o backend: ele responde "Informe sua senha" ou "Senha incorreta"
      setError(getErrorMessage(error, 'Não foi possível excluir a conta.'))
      setSubmitting(false)
      document.getElementById('deletePassword')?.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="deletePassword">Sua senha</Label>
        <PasswordInput
          id="deletePassword"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setError('')
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'deletePassword-hint deletePassword-error' : 'deletePassword-hint'}
        />
        <p id="deletePassword-hint" className="text-sm text-muted-foreground">Se você só entra com o Google, deixe em branco.</p>
        {error && <p id="deletePassword-error" role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={submitting}>Cancelar</AlertDialogCancel>
        <Button type="submit" variant="destructive" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          Excluir definitivamente
        </Button>
      </AlertDialogFooter>
    </form>
  )
}

export function DeleteAccountDialog({ open, onOpenChange }) {
  const [submitting, setSubmitting] = useState(false)

  // enquanto a exclusão está em andamento, o diálogo não fecha (nem com Esc)
  function handleOpenChange(value) {
    if (!submitting) onOpenChange(value)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir sua conta?</AlertDialogTitle>
          <AlertDialogDescription>
            Essa ação não pode ser desfeita. Sua biblioteca, listas, publicações, comentários, curtidas e seguidores serão apagados.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <DeleteAccountForm submitting={submitting} setSubmitting={setSubmitting} />
      </AlertDialogContent>
    </AlertDialog>
  )
}
