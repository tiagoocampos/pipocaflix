import { postsRoutes } from './apiRoutes'

export const list = () => postsRoutes.list()
export const feed = (page, limit) => postsRoutes.feed(page, limit)
export const get = (id) => postsRoutes.get(id)
export const create = (data) => postsRoutes.create(data)
export const update = (id, data) => postsRoutes.update(id, data)
export const remove = (id) => postsRoutes.remove(id)
export const like = (id) => postsRoutes.like(id)
