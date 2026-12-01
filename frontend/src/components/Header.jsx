import { Link, NavLink } from 'react-router-dom'
import { LogOut, User } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Logo } from '@/components/Logo'
import { SearchForm } from '@/components/SearchForm'
import { useAuth } from '@/context/AuthContext'
import { cn, getInitials } from '@/utils/helpers'

const LINKS = [
  { to: '/', label: 'Descobrir', end: true },
  { to: '/biblioteca', label: 'Biblioteca' },
  { to: '/listas', label: 'Listas' },
  { to: '/comunidade', label: 'Comunidade' },
]

export function Header() {
  const { user, loading, logout } = useAuth()
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <Link to="/" aria-label="PipocaFlix, página inicial" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn('rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground', isActive ? 'text-primary' : 'text-muted-foreground')
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <SearchForm className="ml-auto min-w-0 flex-1 md:max-w-sm" />

        {/* menu do usuário (logado) */}
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex size-11 items-center justify-center rounded-full outline-offset-2"
              aria-label="Menu do usuário"
            >
              <Avatar>
                {/* foto do Google; sem foto (ou se falhar), aparecem as iniciais */}
                <AvatarImage src={user.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
                <AvatarFallback className="bg-primary font-medium text-primary-foreground">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="min-h-11">
                <Link to="/perfil"><User /> Perfil</Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-11" onSelect={logout}>
                <LogOut /> Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* botões de visitante */}
        {!user && !loading && (
          <div className="hidden items-center gap-2 md:flex">
            <Button asChild variant="ghost" className="h-10 px-4"><Link to="/entrar">Entrar</Link></Button>
            <Button asChild className="h-10 px-4"><Link to="/cadastrar">Criar conta</Link></Button>
          </div>
        )}
      </div>
    </header>
  )
}
