import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'

const LINK = 'text-primary hover:underline'

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <Link to="/" aria-label="PipocaFlix, página inicial"><Logo className="text-xl" /></Link>
        <p>
          Este produto usa a API do{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className={LINK}>TMDB</a>
          , mas não é endossado nem certificado pelo TMDB. Os dados e imagens de filmes e séries são do{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className={LINK}>The Movie Database</a>.
        </p>
        <p>
          Informações de onde assistir fornecidas por{' '}
          <a href="https://www.justwatch.com" target="_blank" rel="noreferrer" className={LINK}>JustWatch</a>.
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-2">
          <a href="https://github.com/tiagoocampos/pipocaflix" target="_blank" rel="noreferrer" className={LINK}>GitHub do projeto</a>
          <a href="https://github.com/tiagoocampos/pipocaflix/issues" target="_blank" rel="noreferrer" className={LINK}>Contato</a>
        </p>
      </div>
    </footer>
  )
}
