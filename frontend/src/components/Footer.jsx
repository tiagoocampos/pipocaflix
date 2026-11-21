import { Logo } from '@/components/Logo'

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <Logo className="text-xl" />
        <p>
          Este produto usa a API do{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-primary hover:underline">
            TMDB
          </a>
          , mas não é endossado nem certificado pelo TMDB.
        </p>
      </div>
    </footer>
  )
}
