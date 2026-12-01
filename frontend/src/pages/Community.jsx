import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CreatePostForm } from '@/components/CreatePostForm'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { PostCard } from '@/components/PostCard'
import { useAuth } from '@/context/AuthContext'
import * as postsService from '@/services/postsService'
import { useDocumentTitle } from '@/utils/helpers'

export default function Community() {
  useDocumentTitle('Comunidade')
  const { user } = useAuth()
  const [posts, setPosts] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [needsLogin, setNeedsLogin] = useState(false)
  const [reload, setReload] = useState(0)

  // busca os posts ao abrir a página e sempre que o número "reload" muda
  useEffect(() => {
    async function loadPosts() {
      try {
        setPosts(await postsService.list())
        setError(null)
        setNeedsLogin(false)
      } catch (err) {
        if (err.response?.status === 401) setNeedsLogin(true)
        else setError(err)
      }
    }

    loadPosts()
  }, [reload])

  function reloadPosts() {
    setReload(reload + 1)
  }

  function retry() {
    setError(null)
    setPosts(null)
    reloadPosts()
  }

  function renderPosts() {
    if (needsLogin) {
      return (
        <EmptyState icon={MessagesSquare} title="Entre para ver a comunidade" description="Faça login para ler e publicar posts.">
          <Button asChild className="h-11 px-6"><Link to="/entrar">Entrar</Link></Button>
        </EmptyState>
      )
    }
    if (error) return <ErrorState error={error} onRetry={retry} title="Não foi possível carregar os posts" />
    if (posts === null) {
      return (
        <div className="grid gap-4">
          {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-40 w-full" />)}
        </div>
      )
    }
    if (posts.length === 0) {
      return <EmptyState icon={MessagesSquare} title="Ainda não há posts. Seja o primeiro!" />
    }
    return (
      <div className="grid gap-4">
        {posts.map((post) => <PostCard key={post.id} post={post} onChanged={reloadPosts} />)}
      </div>
    )
  }

  return (
    <PageContainer className="max-w-2xl">
      <PageHeader title="Comunidade" description="Converse com outros fãs sobre filmes e séries." />

      <div className="mb-6">
        {user ? (
          <CreatePostForm onCreated={reloadPosts} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-4 text-center">
            <p className="text-sm text-muted-foreground">Entre para publicar</p>
            <Button asChild className="h-11 px-6"><Link to="/entrar">Entrar</Link></Button>
          </div>
        )}
      </div>

      {renderPosts()}
    </PageContainer>
  )
}
