import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { PasswordChecklist } from '@/components/PasswordChecklist'
import { PasswordInput } from '@/components/PasswordInput'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import * as authService from '@/services/authService'
import { getErrorMessage, PASSWORD_RULES } from '@/utils/helpers'

// Formulário da troca de senha (fica dentro do diálogo; é montado de novo a cada abertura)
function ChangePasswordForm({ onDone }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newFocused, setNewFocused] = useState(false) // a checklist só aparece ao focar na nova senha
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const found = {}
    if (!currentPassword) found.currentPassword = 'Informe sua senha atual'
    if (!PASSWORD_RULES.every((rule) => rule.test(newPassword))) found.newPassword = 'A nova senha não atende aos requisitos'
    else if (newPassword === currentPassword) found.newPassword = 'A nova senha não pode ser igual à atual'
    return found
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0]).focus()
      return
    }

    setSubmitting(true)
    try {
      await authService.changePassword({ currentPassword, newPassword })
      toast.success('Senha alterada com sucesso')
      onDone()
    } catch (error) {
      const message = getErrorMessage(error, 'Não foi possível alterar a senha.')
      if (error.response?.status === 400 && message.includes('atual incorreta')) {
        setErrors({ currentPassword: 'Senha atual incorreta' })
        document.getElementById('currentPassword').focus()
      } else {
        // inclui o aviso de conta do Google, que não tem senha
        toast.error(message)
      }
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="currentPassword">Senha atual</Label>
        <PasswordInput
          id="currentPassword"
          autoComplete="current-password"
          autoFocus
          value={currentPassword}
          onChange={(event) => {
            setCurrentPassword(event.target.value)
            setErrors({ ...errors, currentPassword: '' })
          }}
          aria-invalid={Boolean(errors.currentPassword)}
          aria-describedby={errors.currentPassword ? 'currentPassword-error' : undefined}
        />
        {errors.currentPassword && <p id="currentPassword-error" role="alert" className="text-sm text-destructive">{errors.currentPassword}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="newPassword">Nova senha</Label>
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => {
            setNewPassword(event.target.value)
            setErrors({ ...errors, newPassword: '' })
          }}
          onFocus={() => setNewFocused(true)}
          aria-invalid={Boolean(errors.newPassword)}
          aria-describedby={errors.newPassword ? 'newPassword-error' : undefined}
        />
        {(newFocused || errors.newPassword) && <PasswordChecklist password={newPassword} />}
        {errors.newPassword && <p id="newPassword-error" role="alert" className="text-sm text-destructive">{errors.newPassword}</p>}
      </div>
      <Button type="submit" className="h-11 text-base" disabled={submitting}>
        {submitting && <Loader2 className="animate-spin" />}
        Alterar senha
      </Button>
    </form>
  )
}

export function ChangePasswordDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar senha</DialogTitle>
          <DialogDescription>Informe sua senha atual e escolha uma nova.</DialogDescription>
        </DialogHeader>
        <ChangePasswordForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
