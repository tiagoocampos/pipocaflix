import { followsRoutes, usersRoutes } from './apiRoutes'

export const search = (q) => usersRoutes.search(q)
export const get = (id) => usersRoutes.get(id)
export const toggleFollow = (id) => followsRoutes.toggle(id)
export const followers = (id) => usersRoutes.followers(id)
export const following = (id) => usersRoutes.following(id)
export const posts = (id, page, limit) => usersRoutes.posts(id, page, limit)
export const comments = (id, page, limit) => usersRoutes.comments(id, page, limit)
export const likes = (id, page, limit) => usersRoutes.likes(id, page, limit)
