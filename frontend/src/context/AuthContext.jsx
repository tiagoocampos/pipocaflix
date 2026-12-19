import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import * as authService from '@/services/authService'
import { loginPath } from '@/utils/helpers'

const AuthContext = createContext(null)

// Guarda quem está logado e oferece login, cadastro e logout para o app todo
export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  // se já existe token salvo, precisamos validar antes de saber se está logado
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('pipocaflix:token')))

  // ao abrir o app, valida o token guardado
  useEffect(() => {
    if (!localStorage.getItem('pipocaflix:token')) return

    async function validateToken() {
      try {
        setUser(await authService.me())
      } catch (error) {
        // token vencido ou inválido: apaga e segue deslogado
        if (error.response?.status === 401) localStorage.removeItem('pipocaflix:token')
      } finally {
        setLoading(false)
      }
    }

    validateToken()
  }, [])

  // sessão expirou no meio do uso: avisa e vai para o login, guardando a página atual
  useEffect(() => {
    function handleExpired() {
      setUser(null)
      toast.error('Sua sessão expirou, entre novamente')
      const here = window.location.pathname + window.location.search
      if (!window.location.pathname.startsWith('/entrar')) navigate(loginPath(here))
    }

    window.addEventListener('pipocaflix:session-expired', handleExpired)
    return () => window.removeEventListener('pipocaflix:session-expired', handleExpired)
  }, [navigate])

  async function login({ email, password }) {
    const { token } = await authService.login({ email, password })
    localStorage.setItem('pipocaflix:token', token)
    try {
      setUser(await authService.me())
    } catch (error) {
      localStorage.removeItem('pipocaflix:token')
      throw error
    }
  }

  // login com Google: o backend já devolveu o token, só falta buscar o usuário
  async function loginWithToken(token) {
    localStorage.setItem('pipocaflix:token', token)
    try {
      setUser(await authService.me())
    } catch (error) {
      localStorage.removeItem('pipocaflix:token')
      throw error
    }
  }

  // cria a conta e já entra com os mesmos dados
  async function register({ name, email, password }) {
    await authService.register({ name, email, password })
    await login({ email, password })
  }

  async function logout() {
    localStorage.removeItem('pipocaflix:token')
    // sai da página protegida antes de limpar o usuário, senão o RequireAuth manda para o login
    await navigate('/', { flushSync: true })
    setUser(null)
  }

  // apaga a conta no backend e, só se der certo, encerra a sessão
  async function deleteAccount(password) {
    await authService.deleteAccount(password)
    toast.success('Sua conta foi excluída')
    logout()
  }

  return <AuthContext.Provider value={{ user, loading, login, loginWithToken, register, logout, deleteAccount }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
