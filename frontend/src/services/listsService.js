import { listsRoutes } from './apiRoutes'

export const list = () => listsRoutes.list()
export const get = (id) => listsRoutes.get(id)
export const create = (name) => listsRoutes.create(name)
export const rename = (id, name) => listsRoutes.rename(id, name)
export const remove = (id) => listsRoutes.remove(id)

// Só os campos que o backend aceita
export const addItem = (listId, media) =>
  listsRoutes.addItem(listId, {
    tmdbId: media.tmdbId,
    mediaType: media.mediaType,
    title: media.title,
    posterPath: media.posterPath ?? undefined,
    releaseDate: media.releaseDate ?? undefined,
  })

export const removeItem = (listId, mediaId) => listsRoutes.removeItem(listId, mediaId)
