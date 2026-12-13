import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Loading } from '@/components/Loading'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage, safeNext, useDocumentTitle } from '@/utils/helpers'

// O backend manda o usuário para cá depois do login com Google: /auth/callback?token=<jwt>
export default function AuthCallback() {
  useDocumentTitle('Entrando')
  const { loginWithToken } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const started = useRef(false) // evita rodar duas vezes (StrictMode)

  useEffect(() => {
    if (started.current) return
    started.current = true

    async function finishLogin() {
      if (!token) {
        toast.error('Não foi possível entrar com o Google.')
        navigate('/entrar', { replace: true })
        return
      }

      try {
        await loginWithToken(token)
        toast.success('Bem-vindo!')
        const afterLogin = safeNext(sessionStorage.getItem('pipocaflix:afterLogin')) ?? '/'
        sessionStorage.removeItem('pipocaflix:afterLogin')
        // replace: tira o token da URL e do histórico
        navigate(afterLogin, { replace: true })
      } catch (error) {
        toast.error(getErrorMessage(error, 'Não foi possível entrar com o Google.'))
        navigate('/entrar', { replace: true })
      }
    }

    finishLogin()
  }, [token, loginWithToken, navigate])

  return <Loading />
}
