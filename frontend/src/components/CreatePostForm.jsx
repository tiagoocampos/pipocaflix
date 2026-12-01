import { toast } from 'sonner'
import { PostForm } from '@/components/PostForm'
import * as postsService from '@/services/postsService'
import { notifyPostError } from '@/utils/helpers'

// Formulário de novo post. Depois de publicar, avisa a página para recarregar a lista.
export function CreatePostForm({ onCreated }) {
  async function createPost(data) {
    try {
      await postsService.create(data)
      toast.success('Post publicado!')
      onCreated()
      return true
    } catch (error) {
      notifyPostError(error)
      return false
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <PostForm submitLabel="Publicar" onSubmit={createPost} />
    </div>
  )
}
