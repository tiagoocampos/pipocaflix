import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CreatePostForm } from '@/components/CreatePostForm'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { PostCard } from '@/components/PostCard'
import { useAuth } from '@/context/AuthContext'
import * as postsService from '@/services/postsService'
import { useDocumentTitle } from '@/utils/helpers'

const POSTS_PER_PAGE = 10
const TAB_KEY = 'pipocaflix:communityTab'

// lembra a última aba escolhida (o localStorage pode estar bloqueado, por isso o try/catch)
function readSavedTab() {
  try {
    return localStorage.getItem(TAB_KEY) === 'seguindo' ? 'seguindo' : 'todos'
  } catch {
    return 'todos'
  }
}

function saveTab(tab) {
  try {
    localStorage.setItem(TAB_KEY, tab)
  } catch {
    // sem localStorage: segue sem lembrar
  }
}

export default function Community() {
  useDocumentTitle('Comunidade')
  const { user } = useAuth()
  const [tab, setTab] = useState(readSavedTab) // 'todos' ou 'seguindo'
  const [posts, setPosts] = useState(null) // posts já carregados; null = carregando
  const [total, setTotal] = useState(0)
  const [shown, setShown] = useState(POSTS_PER_PAGE) // só na aba "Geral": quantos mostrar
  const [feedPage, setFeedPage] = useState(1) // só na aba "Seguindo": última página carregada
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)

  // sem login só existe a aba "Geral" (o feed exige token)
  const activeTab = user ? tab : 'todos'

  // carrega a primeira página ao abrir, ao trocar de aba e quando "reload" muda
  useEffect(() => {
    let ignore = false

    async function loadPosts() {
      try {
        if (activeTab === 'seguindo') {
          const feed = await postsService.feed(1, POSTS_PER_PAGE)
          if (ignore) return
          setPosts(feed.items)
          setTotal(feed.total)
          setFeedPage(1)
        } else {
          // a lista geral vem inteira da API; "Carregar mais" só mostra mais itens dela
          const all = await postsService.list()
          if (ignore) return
          setPosts(all)
          setTotal(all.length)
        }
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    loadPosts()
    return () => {
      ignore = true
    }
  }, [activeTab, reload])

  function reloadPosts() {
    setReload((value) => value + 1)
  }

  function retry() {
    setError(null)
    setPosts(null)
    reloadPosts()
  }

  function changeTab(newTab) {
    saveTab(newTab)
    setTab(newTab)
    setShown(POSTS_PER_PAGE)
    setPosts(null)
    setError(null)
  }

  async function loadMore() {
    if (activeTab === 'todos') {
      setShown(shown + POSTS_PER_PAGE)
      return
    }
    setLoadingMore(true)
    try {
      const feed = await postsService.feed(feedPage + 1, POSTS_PER_PAGE)
      setPosts((current) => [...current, ...feed.items])
      setTotal(feed.total)
      setFeedPage(feedPage + 1)
    } catch (err) {
      setError(err)
    }
    setLoadingMore(false)
  }

  function renderPosts() {
    if (error) return <ErrorState error={error} onRetry={retry} title="Não foi possível carregar os posts" />
    if (posts === null) {
      return (
        <div className="grid gap-4" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-40 w-full" />)}
        </div>
      )
    }
    if (posts.length === 0) {
      if (activeTab === 'seguindo') {
        return (
          <EmptyState
            icon={MessagesSquare}
            title="Seu feed está vazio"
            description="Siga outras pessoas ou publique algo para ver posts aqui."
          >
            <Button asChild className="h-11 px-6"><Link to="/buscar?tipo=pessoas">Buscar pessoas</Link></Button>
          </EmptyState>
        )
      }
      return (
        <EmptyState icon={MessagesSquare} title="Ainda não há posts. Seja o primeiro!">
          {user ? (
            <Button className="h-11 px-6" onClick={() => document.getElementById('post-composer')?.focus()}>Escreva o primeiro</Button>
          ) : (
            <Button asChild className="h-11 px-6"><Link to="/entrar?next=/comunidade">Entrar para escrever</Link></Button>
          )}
        </EmptyState>
      )
    }

    const visible = activeTab === 'todos' ? posts.slice(0, shown) : posts
    const hasMore = visible.length < total
    return (
      <>
        <div className="grid gap-4">
          {visible.map((post) => <PostCard key={post.id} post={post} onChanged={reloadPosts} />)}
        </div>
        {hasMore && (
          <div className="mt-6 flex justify-center">
            <Button variant="outline" className="h-11 px-6" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Carregando...' : 'Carregar mais'}
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <PageContainer className="max-w-2xl">
      <PageHeader title="Comunidade" description="Converse com outros fãs sobre filmes e séries." />

      {/* compositor no topo */}
      <div className="mb-6">
        {user ? (
          <CreatePostForm onCreated={reloadPosts} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-4 text-center">
            <p className="text-sm text-muted-foreground">Entre para publicar</p>
            <Button asChild className="h-11 px-6"><Link to="/entrar?next=/comunidade">Entrar</Link></Button>
          </div>
        )}
      </div>

      {user && (
        <Tabs value={activeTab} onValueChange={changeTab} className="mb-4">
          <TabsList>
            <TabsTrigger value="todos" className="px-4">Geral</TabsTrigger>
            <TabsTrigger value="seguindo" className="px-4">Seguindo</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {renderPosts()}
    </PageContainer>
  )
}
