import { followsRoutes, usersRoutes } from './apiRoutes'

export const get = (id) => usersRoutes.get(id)
export const toggleFollow = (id) => followsRoutes.toggle(id)
