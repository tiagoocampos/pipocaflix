import { useEffect } from 'react'
import { clsx } from 'clsx'
import { toast } from 'sonner'
import { twMerge } from 'tailwind-merge'
import { CircleCheck, CircleDashed, CircleDot, CircleSlash } from 'lucide-react'

// junta classes do Tailwind sem conflito (usado pelos componentes do shadcn)
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Os 4 status de um título da biblioteca
export const STATUSES = [
  { value: 'WANT_TO_WATCH', label: 'Quero assistir', icon: CircleDashed },
  { value: 'WATCHING', label: 'Assistindo', icon: CircleDot },
  { value: 'WATCHED', label: 'Assistido', icon: CircleCheck },
  { value: 'DROPPED', label: 'Abandonado', icon: CircleSlash },
]

export const MEDIA_TYPE_LABEL = { MOVIE: 'Filme', SERIES: 'Série' }

export const LIST_NAME_MAX_LENGTH = 50

// Regras da senha (usadas no cadastro e no checklist)
export const PASSWORD_RULES = [
  { label: '8 a 50 caracteres', test: (v) => v.length >= 8 && v.length <= 50 },
  { label: 'Uma letra minúscula', test: (v) => /[a-z]/.test(v) },
  { label: 'Uma letra maiúscula', test: (v) => /[A-Z]/.test(v) },
  { label: 'Um número', test: (v) => /\d/.test(v) },
  { label: 'Um símbolo', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

// Link da página de detalhes de um título
export function mediaPath(media) {
  return media.mediaType === 'SERIES' ? `/serie/${media.tmdbId}` : `/filme/${media.tmdbId}`
}

// Muda o título da aba do navegador
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · PipocaFlix` : 'PipocaFlix'
  }, [title])
}

// Devolve sempre um texto de erro para mostrar ao usuário
export function getErrorMessage(error, fallback = 'Algo deu errado. Tente novamente.') {
  if (error?.isAxiosError) {
    // sem resposta = a API está fora do ar
    if (!error.response) {
      return `Não foi possível conectar ao servidor. Verifique se a API está rodando em ${import.meta.env.VITE_API_URL}`
    }
    const message = error.response.data?.message
    // o backend pode mandar a mensagem como texto ou como lista
    if (Array.isArray(message)) return message.join(' ')
    if (typeof message === 'string' && message) return message
    return fallback
  }
  return error?.message || fallback
}

export function getYear(date) {
  return date ? date.slice(0, 4) : ''
}

export function formatDate(date) {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(parsed)
}

// Nota com uma casa decimal e vírgula (ex.: 7,5). Sem nota: null
export function formatRating(rating) {
  return rating ? rating.toFixed(1).replace('.', ',') : null
}

export function formatRuntime(minutes) {
  if (!minutes) return ''
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest}min`
  return rest ? `${hours}h ${rest}min` : `${hours}h`
}

// Iniciais do nome para o avatar
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

// Mostra o erro num toast. O 409 ("já está na biblioteca/lista") vira um aviso amigável
export function notifyError(error, fallback) {
  if (error?.response?.status === 409) toast.warning(getErrorMessage(error, fallback))
  else toast.error(getErrorMessage(error, fallback))
}
