import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { AuthShell } from '@/components/AuthShell'
import { GoogleLoginButton, OrDivider } from '@/components/GoogleLoginButton'
import { PasswordChecklist } from '@/components/PasswordChecklist'
import { PasswordInput } from '@/components/PasswordInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage, PASSWORD_RULES, useDocumentTitle } from '@/utils/helpers'

export default function Register() {
  useDocumentTitle('Criar conta')
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // confere os campos e devolve os erros (objeto vazio = tudo certo)
  function validate() {
    const found = {}
    if (name.trim().length < 3) found.name = 'O nome deve ter pelo menos 3 caracteres'
    else if (name.trim().length > 50) found.name = 'O nome deve ter no máximo 50 caracteres'
    if (!email.trim()) found.email = 'Informe seu e-mail'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = 'Informe um e-mail válido'
    if (!PASSWORD_RULES.every((rule) => rule.test(password))) found.password = 'A senha não atende aos requisitos'
    if (!confirmPassword) found.confirmPassword = 'Confirme sua senha'
    else if (confirmPassword !== password) found.confirmPassword = 'As senhas não conferem'
    return found
  }

  // atualiza um campo e limpa o erro dele
  function change(field, setField, value) {
    setField(value)
    setErrors({ ...errors, [field]: '' })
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
      await register({ name: name.trim(), email: email.trim(), password })
      toast.success('Conta criada! Bem-vindo ao PipocaFlix.')
    } catch (error) {
      const status = error.response?.status
      if (status === 409) {
        setErrors({ email: 'Este e-mail já está cadastrado' })
        document.getElementById('email').focus()
      } else if (status === 400) {
        toast.error(getErrorMessage(error))
      } else if (error.config?.url?.includes('/auth/login')) {
        // a conta foi criada, mas o login automático falhou: vai para o login com o e-mail preenchido
        toast.info('Conta criada. Entre para continuar.')
        navigate('/entrar', { state: { ...location.state, email: email.trim() } })
      } else {
        toast.error(getErrorMessage(error, 'Não foi possível criar a conta.'))
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Criar conta" description="Salve, avalie e organize o que você assiste.">
      <div className="mb-5 grid gap-5">
        <GoogleLoginButton />
        <OrDivider />
      </div>
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            autoComplete="name"
            autoFocus
            className="h-11"
            value={name}
            onChange={(event) => change('name', setName, event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && <p id="name-error" role="alert" className="text-sm text-destructive">{errors.name}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="h-11"
            value={email}
            onChange={(event) => change('email', setEmail, event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && <p id="email-error" role="alert" className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Senha</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => change('password', setPassword, event.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          {errors.password && <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password}</p>}
        </div>
        <PasswordChecklist password={password} />
        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">Confirmar senha</Label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => change('confirmPassword', setConfirmPassword, event.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
          />
          {errors.confirmPassword && (
            <p id="confirmPassword-error" role="alert" className="text-sm text-destructive">{errors.confirmPassword}</p>
          )}
        </div>
        <Button type="submit" className="h-11 text-base" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          Criar conta
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Já tem conta?{' '}
          <Link to="/entrar" state={location.state} className="text-primary hover:underline">Entrar</Link>
        </p>
      </form>
    </AuthShell>
  )
}
