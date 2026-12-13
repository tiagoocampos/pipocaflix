import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { UserCard } from '@/components/UserCard'
import * as usersService from '@/services/usersService'

// Posts, seguidores e seguindo (vem de _count na resposta do perfil).
// Clicar em "Seguidores" ou "Seguindo" abre a lista de pessoas.
export function ProfileCounts({ userId, counts }) {
  const [open, setOpen] = useState(null) // null, 'followers' ou 'following'
  const [people, setPeople] = useState(null) // null = carregando
  const [error, setError] = useState(false)

  if (!counts) return null

  async function openList(type) {
    setOpen(type)
    setPeople(null)
    setError(false)
    try {
      setPeople(await usersService[type](userId))
    } catch {
      setError(true)
    }
  }

  const title = open === 'followers' ? 'Seguidores' : 'Seguindo'

  function renderList() {
    if (error) return <p className="py-4 text-center text-sm text-destructive">Não foi possível carregar a lista.</p>
    if (people === null) return <Skeleton className="h-12 w-full" />
    if (people.length === 0) {
      return <p className="py-4 text-center text-sm text-muted-foreground">Ninguém por aqui ainda.</p>
    }
    return (
      <ul className="grid max-h-80 gap-1 overflow-y-auto">
        {people.map((person) => (
          <li key={person.id}>
            <UserCard person={person} onClick={() => setOpen(null)} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <dl className="mt-2 flex gap-5 text-sm">
        <div className="flex items-baseline gap-1">
          <dd className="font-semibold">{counts.posts}</dd>
          <dt className="text-muted-foreground">Posts</dt>
        </div>
        <button type="button" onClick={() => openList('followers')} className="flex items-baseline gap-1 hover:underline">
          <span className="font-semibold">{counts.followers}</span>
          <span className="text-muted-foreground">Seguidores</span>
        </button>
        <button type="button" onClick={() => openList('following')} className="flex items-baseline gap-1 hover:underline">
          <span className="font-semibold">{counts.following}</span>
          <span className="text-muted-foreground">Seguindo</span>
        </button>
      </dl>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="sr-only">Lista de pessoas. Clique em uma para ver o perfil.</DialogDescription>
          </DialogHeader>
          {renderList()}
        </DialogContent>
      </Dialog>
    </>
  )
}
