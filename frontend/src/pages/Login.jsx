import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { AuthShell } from '@/components/AuthShell'
import { ComingSoon } from '@/components/ComingSoon'
import { GoogleLoginButton, OrDivider } from '@/components/GoogleLoginButton'
import { PasswordInput } from '@/components/PasswordInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage, useDocumentTitle } from '@/utils/helpers'

export default function Login() {
  useDocumentTitle('Entrar')
  const { login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // confere os campos e devolve os erros (objeto vazio = tudo certo)
  function validate() {
    const found = {}
    if (!email.trim()) found.email = 'Informe seu e-mail'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = 'Informe um e-mail válido'
    if (!password) found.password = 'Informe sua senha'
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
      await login({ email: email.trim(), password })
      toast.success('Bem-vindo de volta!')
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('E-mail ou senha inválidos')
        document.getElementById('password').focus()
      } else {
        toast.error(getErrorMessage(error, 'Não foi possível entrar.'))
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Entrar" description="Acesse sua biblioteca de filmes e séries.">
      <div className="mb-5 grid gap-5">
        <GoogleLoginButton />
        <OrDivider />
      </div>
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            className="h-11"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setErrors({ ...errors, email: '' })
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && <p id="email-error" role="alert" className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password">Senha</Label>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">Esqueci minha senha <ComingSoon /></span>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setErrors({ ...errors, password: '' })
            }}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          {errors.password && <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password}</p>}
        </div>
        <Button type="submit" className="h-11 text-base" disabled={submitting}>
          {submitting && <Loader2 className="animate-spin" />}
          Entrar
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Ainda não tem conta?{' '}
          <Link to={`/cadastrar${location.search}`} state={location.state} className="text-primary hover:underline">Criar conta</Link>
        </p>
      </form>
    </AuthShell>
  )
}
