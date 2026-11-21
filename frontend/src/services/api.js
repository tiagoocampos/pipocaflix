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
    if (error.response?.status === 401 && sentToken && !isMe) {
      localStorage.removeItem('pipocaflix:token')
      window.location.assign('/entrar')
    }
    return Promise.reject(error)
  },
)
