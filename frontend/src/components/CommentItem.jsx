import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { CommentForm } from '@/components/CommentForm'
import { useAuth } from '@/context/AuthContext'
import * as commentsService from '@/services/commentsService'
import { getInitials, notifyPostError, profilePath, timeAgo } from '@/utils/helpers'

export function CommentItem({ comment, onChanged }) {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // só o autor pode editar e excluir (o backend também confere)
  const isOwner = Boolean(user) && user.id === comment.author.id

  async function editComment(content) {
    try {
      await commentsService.update(comment.id, content)
      toast.success('Comentário atualizado!')
      setEditing(false)
      onChanged()
    } catch (error) {
      notifyPostError(error)
    }
    return false
  }

  async function deleteComment() {
    try {
      await commentsService.remove(comment.id)
      toast.success('Comentário excluído')
    } catch (error) {
      if (error.response?.status === 404) toast.error('Comentário não encontrado')
      else notifyPostError(error)
    }
    setDeleting(false)
    onChanged()
  }

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={comment.author.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-primary font-medium text-primary-foreground">{getInitials(comment.author.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <Link to={profilePath(user, comment.author.id)} className="block truncate text-sm font-medium hover:underline">{comment.author.name}</Link>
          <p className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</p>
        </div>
        {isOwner && !editing && (
          <>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Editar comentário" onClick={() => setEditing(true)}>
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon" className="size-11 text-destructive" aria-label="Excluir comentário" onClick={() => setDeleting(true)}>
              <Trash2 />
            </Button>
          </>
        )}
      </div>

      {editing ? (
        <div className="mt-3">
          <CommentForm initialContent={comment.content} submitLabel="Salvar" onSubmit={editComment} onCancel={() => setEditing(false)} />
        </div>
      ) : (
        <p className="mt-3 text-sm break-words whitespace-pre-wrap">{comment.content}</p>
      )}

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este comentário?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={deleteComment}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  )
}
