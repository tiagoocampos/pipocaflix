import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as authService from '@/services/authService'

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

  function logout() {
    localStorage.removeItem('pipocaflix:token')
    setUser(null)
    navigate('/')
  }

  return <AuthContext.Provider value={{ user, loading, login, loginWithToken, register, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
