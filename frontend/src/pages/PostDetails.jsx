import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CommentForm } from '@/components/CommentForm'
import { CommentItem } from '@/components/CommentItem'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { PostCard } from '@/components/PostCard'
import { useAuth } from '@/context/AuthContext'
import * as commentsService from '@/services/commentsService'
import * as postsService from '@/services/postsService'
import { notifyPostError, useDocumentTitle } from '@/utils/helpers'

export default function PostDetails() {
  useDocumentTitle('Post')
  const { postId } = useParams()
  const { user, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [data, setData] = useState(null) // { post, comments }; null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const [post, comments] = await Promise.all([postsService.get(postId), commentsService.list(postId)])
        if (ignore) return
        setData({ post, comments })
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [postId, reload])

  function reloadData() {
    setReload((value) => value + 1)
  }

  function retry() {
    setError(null)
    setData(null)
    reloadData()
  }

  async function addComment(content) {
    try {
      await commentsService.create({ postId, content })
      toast.success('Comentário publicado!')
      reloadData()
      return true
    } catch (err) {
      notifyPostError(err)
      // post apagado por outra pessoa: recarrega para mostrar o aviso
      if (err.response?.status === 404) reloadData()
      return false
    }
  }

  function renderContent() {
    if (error?.response?.status === 404) return <EmptyState icon={MessagesSquare} title="Post não encontrado">
      <Button asChild className="h-11 px-6"><Link to="/comunidade">Voltar à Comunidade</Link></Button>
    </EmptyState>
    if (error) return <ErrorState error={error} onRetry={retry} title="Não foi possível carregar o post" />
    // espera a sessão para o menu e o formulário aparecerem certos
    if (data === null || loading) return <Skeleton className="h-40 w-full" />

    const { post, comments } = data
    return (
      <>
        <PostCard
          linkToPost={false}
          post={{ ...post, _count: { ...post._count, comments: comments.length } }}
          onChanged={reloadData}
          onDeleted={() => navigate('/comunidade', { replace: true })}
        />

        <section aria-labelledby="comentarios" className="mt-6 grid gap-4">
          <h2 id="comentarios" className="text-lg font-medium">Comentários</h2>

          {user ? (
            <CommentForm submitLabel="Comentar" onSubmit={addComment} />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-sm text-muted-foreground">Entre para comentar</p>
              <Button asChild className="h-11 px-6"><Link to="/entrar" state={{ from: location }}>Entrar</Link></Button>
            </div>
          )}

          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ainda não há comentários.</p>
          ) : (
            <ul className="grid gap-3">
              {comments.map((comment) => <CommentItem key={comment.id} comment={comment} onChanged={reloadData} />)}
            </ul>
          )}
        </section>
      </>
    )
  }

  return (
    <PageContainer className="max-w-2xl">
      <h1 className="sr-only">Post</h1>
      <Button asChild variant="ghost" className="mb-4 -ml-2 h-11">
        <Link to="/comunidade"><ArrowLeft /> Voltar para a comunidade</Link>
      </Button>
      {renderContent()}
    </PageContainer>
  )
}
