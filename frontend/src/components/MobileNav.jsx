import { NavLink } from 'react-router-dom'
import { Bookmark, Compass, MessagesSquare, LogIn, ListVideo, Search, User } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/helpers'

const MEMBER_ITEMS = [
  { to: '/', label: 'Descobrir', icon: Compass, end: true },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/biblioteca', label: 'Biblioteca', icon: Bookmark },
  { to: '/listas', label: 'Listas', icon: ListVideo },
  { to: '/comunidade', label: 'Comunidade', icon: MessagesSquare },
  { to: '/perfil', label: 'Perfil', icon: User },
]

const GUEST_ITEMS = [
  { to: '/', label: 'Descobrir', icon: Compass, end: true },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/comunidade', label: 'Comunidade', icon: MessagesSquare },
  { to: '/entrar', label: 'Entrar', icon: LogIn },
]

export function MobileNav() {
  const { user } = useAuth()
  const items = user ? MEMBER_ITEMS : GUEST_ITEMS
  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="flex">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn('flex min-h-14 flex-col items-center justify-center gap-1 text-xs', isActive ? 'text-primary' : 'text-muted-foreground')
              }
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
