import { Link } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/utils/helpers'

// Card de uma pessoa: avatar + nome. O card inteiro leva ao perfil.
export function UserCard({ person, onClick }) {
  return (
    <Link
      to={`/usuarios/${person.id}`}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-accent"
    >
      <Avatar className="size-10">
        <AvatarImage src={person.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
        <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(person.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1 truncate font-medium">{person.name}</span>
      {/* a busca não informa se já sigo a pessoa, então aqui não há botão de seguir */}
      <span className="shrink-0 rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">Ver perfil</span>
    </Link>
  )
}
