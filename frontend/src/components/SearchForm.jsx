import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils/helpers'

// Busca única do cabeçalho: leva para /buscar, onde as abas separam títulos e pessoas
export function SearchForm({ className, inputClassName, autoFocus }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  // em /buscar o campo mostra o texto buscado (?q=)
  const urlQuery = pathname === '/buscar' ? (searchParams.get('q') ?? '') : ''
  const [query, setQuery] = useState(urlQuery)
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery)

  // se a URL mudou (ex.: voltar no navegador), atualiza o campo
  if (lastUrlQuery !== urlQuery) {
    setLastUrlQuery(urlQuery)
    setQuery(urlQuery)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    // mantém a aba (filmes e séries ou pessoas) se já estiver em /buscar
    const params = new URLSearchParams({ q: trimmed })
    const tab = pathname === '/buscar' ? searchParams.get('tipo') : null
    if (tab) params.set('tipo', tab)
    navigate(`/buscar?${params}`)
  }

  return (
    <form onSubmit={handleSubmit} role="search" className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar filmes, séries e pessoas"
        aria-label="Buscar filmes, séries e pessoas"
        autoFocus={autoFocus}
        className={cn('h-11 pr-11 pl-9', inputClassName)}
      />
      {query && (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => setQuery('')}
          className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  )
}
