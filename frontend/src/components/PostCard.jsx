import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { PostForm } from '@/components/PostForm'
import { useAuth } from '@/context/AuthContext'
import * as postsService from '@/services/postsService'
import { getInitials, loginPath, notifyPostError, profilePath, timeAgo } from '@/utils/helpers'

export function PostCard({ post, onChanged, onDeleted = onChanged, linkToPost = true }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  // resposta do último clique; antes dele vale o que veio da API
  const [likeResult, setLikeResult] = useState(null)
  const likes = likeResult?.likes ?? post._count.likes
  const liked = Boolean(user) && (likeResult?.liked ?? post.likedByMe)
  const [liking, setLiking] = useState(false)

  // o menu só aparece para o autor do post
  const isOwner = Boolean(user) && user.id === post.author.id

  async function editPost(data) {
    try {
      await postsService.update(post.id, data)
      toast.success('Post atualizado!')
      setEditing(false)
      onChanged()
      return false
    } catch (error) {
      notifyPostError(error)
      return false
    }
  }

  async function deletePost() {
    try {
      await postsService.remove(post.id)
      toast.success('Post excluído')
      setDeleting(false)
      onDeleted()
    } catch (error) {
      if (error.response?.status === 404) toast.error('Post não encontrado')
      else notifyPostError(error)
      setDeleting(false)
      onChanged()
    }
  }

  async function toggleLike() {
    // visitante: avisa e oferece o login (voltando para esta página depois)
    if (!user) {
      toast('Entre para curtir', {
        action: { label: 'Entrar', onClick: () => navigate(loginPath(location.pathname + location.search)) },
      })
      return
    }
    // atualização otimista: muda na hora e desfaz se a API falhar
    const before = likeResult
    setLikeResult({ liked: !liked, likes: likes + (liked ? -1 : 1) })
    setLiking(true)
    try {
      setLikeResult(await postsService.like(post.id))
    } catch (error) {
      setLikeResult(before)
      notifyPostError(error)
      // post apagado por outra pessoa: atualiza a lista
      if (error.response?.status === 404) onChanged()
    }
    setLiking(false)
  }

  // clicar no texto ou na imagem abre o post (sem atrapalhar quem está selecionando texto)
  function openPost() {
    if (!linkToPost || window.getSelection()?.toString()) return
    navigate(`/comunidade/${post.id}`)
  }

  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <header className="flex items-center gap-3">
        <Link to={profilePath(user, post.author.id)} aria-label={`Perfil de ${post.author.name}`}>
          <Avatar>
            <AvatarImage src={post.author.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-primary font-medium text-primary-foreground">{getInitials(post.author.name)}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={profilePath(user, post.author.id)} className="block truncate text-sm font-medium hover:underline">{post.author.name}</Link>
          <p className="text-sm text-muted-foreground">{timeAgo(post.createdAt)}</p>
        </div>

        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Opções do post">
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="min-h-11" onSelect={() => setEditing(true)}><Pencil /> Editar</DropdownMenuItem>
              <DropdownMenuItem className="min-h-11 text-destructive" onSelect={() => setDeleting(true)}><Trash2 /> Excluir</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>

      {/* o corpo inteiro abre o post; os botões e links ficam fora dele */}
      <div onClick={openPost} className={linkToPost ? 'cursor-pointer' : undefined}>
        <p className="mt-3 text-sm break-words whitespace-pre-wrap">{post.content}</p>

        {post.imageUrl && !imageFailed && (
          <img
            src={post.imageUrl}
            alt={`Imagem do post de ${post.author.name}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="mt-3 max-h-96 w-full rounded-lg object-cover"
          />
        )}
      </div>

      <footer className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
        <Button
          variant="ghost"
          className={`-ml-2 h-11 px-2 ${liked ? 'text-primary hover:text-primary' : ''}`}
          onClick={toggleLike}
          disabled={liking}
          aria-label={`${liked ? 'Descurtir' : 'Curtir'} post (${likes} curtidas)`}
          aria-pressed={liked}
        >
          <Heart className={liked ? 'fill-primary text-primary' : ''} aria-hidden /> {likes}
        </Button>
        <Button asChild variant="ghost" className="h-11 px-2">
          <Link to={`/comunidade/${post.id}`} aria-label={`Ver comentários (${post._count.comments})`}>
            <MessageCircle aria-hidden /> {post._count.comments}
          </Link>
        </Button>
      </footer>

      {/* o conteúdo só existe enquanto aberto, assim o formulário sempre começa com os dados atuais */}
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar post</DialogTitle>
          </DialogHeader>
          <PostForm
            initialContent={post.content}
            initialImageUrl={post.imageUrl ?? ''}
            submitLabel="Salvar"
            onSubmit={editPost}
            onCancel={() => setEditing(false)}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este post?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={deletePost}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  )
}
