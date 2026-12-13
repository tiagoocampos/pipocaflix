import { commentsRoutes } from './apiRoutes'

export const list = (postId) => commentsRoutes.list(postId)
export const create = (data) => commentsRoutes.create(data)
export const update = (id, content) => commentsRoutes.update(id, content)
export const remove = (id) => commentsRoutes.remove(id)
