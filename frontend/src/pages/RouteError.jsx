import { Link, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/Logo'

export default function RouteError() {
  const error = useRouteError()
  const notFound = error?.status === 404
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo className="text-4xl" />
      <h1 className="text-2xl font-semibold">{notFound ? 'Página não encontrada' : 'Algo deu errado'}</h1>
      <p className="max-w-md text-muted-foreground">
        {notFound ? 'O endereço não existe.' : 'Ocorreu um erro inesperado. Tente recarregar a página.'}
      </p>
      <Button asChild className="h-11 px-6"><Link to="/" reloadDocument>Voltar ao início</Link></Button>
    </main>
  )
}
