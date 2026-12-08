import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { CommentForm } from '@/components/CommentForm'
import { useAuth } from '@/context/AuthContext'
import * as commentsService from '@/services/commentsService'
import { getInitials, notifyPostError, timeAgo } from '@/utils/helpers'

export function CommentItem({ comment, onChanged }) {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)

  // só o autor pode editar (o backend também confere)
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

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={comment.author.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-primary font-medium text-primary-foreground">{getInitials(comment.author.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{comment.author.name}</p>
          <p className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</p>
        </div>
        {isOwner && !editing && (
          <Button variant="ghost" size="icon" className="size-11" aria-label="Editar comentário" onClick={() => setEditing(true)}>
            <Pencil />
          </Button>
        )}
      </div>

      {editing ? (
        <div className="mt-3">
          <CommentForm initialContent={comment.content} submitLabel="Salvar" onSubmit={editComment} onCancel={() => setEditing(false)} />
        </div>
      ) : (
        <p className="mt-3 text-sm break-words whitespace-pre-wrap">{comment.content}</p>
      )}
    </li>
  )
}
