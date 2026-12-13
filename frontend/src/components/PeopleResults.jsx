import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { UserCard } from '@/components/UserCard'
import * as usersService from '@/services/usersService'

// Resultado da busca de pessoas para o texto `query`
export function PeopleResults({ query }) {
  const q = query.trim()
  const searching = q.length >= 2
  const [result, setResult] = useState(null) // { q, people }
  const [error, setError] = useState(null) // { q, error }
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!searching) return
    let ignore = false // vira true se a busca mudou antes da resposta chegar

    async function loadPeople() {
      try {
        const people = await usersService.search(q)
        if (ignore) return
        setResult({ q, people })
        setError(null)
      } catch (err) {
        if (!ignore) setError({ q, error: err })
      }
    }

    loadPeople()
    return () => {
      ignore = true
    }
  }, [q, searching, reload])

  if (!searching) return <EmptyState icon={Users} title="Buscar pessoas" description="Digite pelo menos 2 letras" />

  if (error?.q === q) {
    return (
      <ErrorState
        error={error.error}
        title="Erro ao buscar pessoas"
        onRetry={() => {
          setError(null)
          setReload(reload + 1)
        }}
      />
    )
  }

  if (result?.q !== q) {
    return (
      <div aria-busy="true" className="grid gap-2">
        {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-16 w-full" />)}
      </div>
    )
  }

  if (result.people.length === 0) return <p className="py-8 text-center text-muted-foreground">Nenhuma pessoa encontrada</p>

  return (
    <ul className="grid gap-2">
      {result.people.map((person) => (
        <li key={person.id}><UserCard person={person} /></li>
      ))}
    </ul>
  )
}
