import axios from 'axios'

// Conexão com a API do PipocaFlix (backend-nest)
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

// Se existe token salvo, manda junto em toda requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pipocaflix:token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token vencido ou inválido: apaga o token e manda para o login.
// (/users/me fica de fora porque o AuthContext já trata esse caso)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization)
    const isMe = error.config?.url === '/users/me'
    // o AuthProvider escuta este evento e leva ao login pelo router (sem recarregar a página)
    if (error.response?.status === 401 && sentToken && !isMe && localStorage.getItem('pipocaflix:token')) {
      localStorage.removeItem('pipocaflix:token')
      window.dispatchEvent(new Event('pipocaflix:session-expired'))
    }
    return Promise.reject(error)
  },
)
