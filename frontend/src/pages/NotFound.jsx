import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/Logo'
import { PageContainer } from '@/components/PageContainer'
import { useDocumentTitle } from '@/utils/helpers'

export default function NotFound() {
  useDocumentTitle('Página não encontrada')
  return (
    <PageContainer className="flex flex-col items-center gap-4 py-20 text-center">
      <Logo className="text-4xl" />
      <h1 className="text-6xl font-semibold text-primary">404</h1>
      <p className="text-muted-foreground">Não encontramos a página que você procura.</p>
      <Button asChild className="h-11 px-6"><Link to="/">Voltar ao início</Link></Button>
    </PageContainer>
  )
}
