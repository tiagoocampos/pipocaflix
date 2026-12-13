import { Logo } from '@/components/Logo'
import { Bookmark, MessagesSquare, Tv } from 'lucide-react'

const BENEFITS = [
  { label: 'Organize sua biblioteca', icon: Bookmark },
  { label: 'Descubra onde assistir', icon: Tv },
  { label: 'Compartilhe com a comunidade', icon: MessagesSquare },
]

// Duas colunas no desktop (marca + formulário); uma coluna no mobile
export function AuthShell({ title, description, children }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-2 md:items-center md:py-14 lg:px-8">
      <aside className="hidden rounded-2xl border border-border bg-gradient-to-b from-card to-background p-8 md:block">
        <Logo className="text-4xl" />
        <p className="mt-4 text-lg text-muted-foreground">Seus filmes e séries, organizados.</p>
        <ul className="mt-8 grid gap-4">
          {BENEFITS.map(({ label, icon: Icon }) => (
            <li key={label} className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </aside>
      <section className="w-full max-w-md justify-self-center md:max-w-none">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">{description}</p>
        {children}
      </section>
    </div>
  )
}
