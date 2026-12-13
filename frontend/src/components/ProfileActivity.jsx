import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Heart, ListVideo, MessageCircle, MessagesSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ComingSoon } from '@/components/ComingSoon'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { Pagination } from '@/components/Pagination'
import { PostCard } from '@/components/PostCard'
import * as usersService from '@/services/usersService'
import { timeAgo } from '@/utils/helpers'

const PER_PAGE = 10

const EMPTY_TITLES = {
  posts: 'Nenhum post ainda',
  comments: 'Nenhum comentário ainda',
  likes: 'Nenhuma curtida ainda',
}

// Um comentário escrito pela pessoa, com link para onde ele foi feito
function CommentRow({ comment }) {
  let target = null
  if (comment.post) {
    target = { to: `/comunidade/${comment.post.id}`, label: `no post "${comment.post.content}"` }
  } else if (comment.media) {
    const path = comment.media.mediaType === 'MOVIE' ? 'filme' : 'serie'
    target = { to: `/${path}/${comment.media.tmdbId}`, label: `em ${comment.media.title}` }
  }

  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <p className="whitespace-pre-wrap break-words">{comment.content}</p>
      <p className="mt-2 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
        <span>{timeAgo(comment.createdAt)}</span>
        {target && <Link to={target.to} className="truncate hover:underline">{target.label}</Link>}
      </p>
    </article>
  )
}

// Atividade de uma pessoa na comunidade: posts, comentários e curtidas (paginados)
export function ProfileActivity({ userId, counts, authLoading = false, publicProfile = false }) {
  const [tab, setTab] = useState('posts') // 'posts', 'comments', 'likes' (e 'library'/'lists', em breve)
  const comingSoon = tab === 'library' || tab === 'lists'
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null) // null = carregando; { items, total }
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

  // espera a sessão (se for o caso) para a API devolver o likedByMe certo
  useEffect(() => {
    if (authLoading || comingSoon) return
    let ignore = false

    async function load() {
      try {
        const result = await usersService[tab](userId, page, PER_PAGE)
        if (ignore) return
        setData(result)
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [userId, tab, page, reload, authLoading, comingSoon])

  function reloadList() {
    setReload((value) => value + 1)
  }

  function retry() {
    setError(null)
    setData(null)
    reloadList()
  }

  function changeTab(newTab) {
    setTab(newTab)
    setPage(1)
    setData(null)
    setError(null)
  }

  function changePage(newPage) {
    setPage(newPage)
    setData(null)
  }

  function renderContent() {
    if (comingSoon) {
      return (
        <EmptyState icon={tab === 'library' ? Bookmark : ListVideo} title={tab === 'library' ? 'Biblioteca' : 'Listas'}>
          <ComingSoon />
        </EmptyState>
      )
    }
    if (error) return <ErrorState error={error} onRetry={retry} title="Não foi possível carregar a atividade" />
    if (data === null) return <Skeleton className="h-40 w-full" />
    if (data.items.length === 0) return (
        <EmptyState icon={MessagesSquare} title={EMPTY_TITLES[tab]}>
          <Button asChild variant="outline" className="h-11 px-6"><Link to="/comunidade">Ir para a Comunidade</Link></Button>
        </EmptyState>
      )

    return (
      <>
        <div className="grid gap-4">
          {tab === 'comments'
            ? data.items.map((comment) => <CommentRow key={comment.id} comment={comment} />)
            : data.items.map((post) => <PostCard key={post.id} post={post} onChanged={reloadList} />)}
        </div>
        <Pagination page={page} totalPages={Math.ceil(data.total / PER_PAGE)} onPageChange={changePage} />
      </>
    )
  }

  return (
    <section aria-labelledby="activity-heading" className="mt-8">
      <h2 id="activity-heading" className="mb-3 text-lg font-semibold">Atividade na comunidade</h2>

      <div className="scrollbar-none -mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <Tabs value={tab} onValueChange={changeTab}>
        <TabsList>
          <TabsTrigger value="posts"><MessagesSquare /> Posts {counts?.posts}</TabsTrigger>
          <TabsTrigger value="comments"><MessageCircle /> Comentários {counts?.comments}</TabsTrigger>
          <TabsTrigger value="likes"><Heart /> Curtidas {counts?.likes}</TabsTrigger>
          {publicProfile && <TabsTrigger value="library"><Bookmark /> Biblioteca</TabsTrigger>}
          {publicProfile && <TabsTrigger value="lists"><ListVideo /> Listas</TabsTrigger>}
        </TabsList>
      </Tabs>
      </div>

      {renderContent()}
    </section>
  )
}
