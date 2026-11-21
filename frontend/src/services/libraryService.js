import { libraryRoutes } from './apiRoutes'

// Só os campos que o backend aceita (o objeto dos detalhes tem mais coisas)
function toBody(media) {
  return {
    tmdbId: media.tmdbId,
    mediaType: media.mediaType,
    title: media.title,
    posterPath: media.posterPath ?? undefined,
    releaseDate: media.releaseDate ?? undefined,
  }
}

// filters: { status, favorite, mediaType }
export const list = (filters) => libraryRoutes.list(filters)

// item do usuário para esse título, ou null se não está salvo
export const byTitle = (mediaType, tmdbId) => libraryRoutes.byTitle(mediaType, tmdbId)

export const add = (media, status) => libraryRoutes.create({ ...toBody(media), status })

// patch pode ter status, isFavorite, rating (1 a 10 ou null) ou comment
export const update = (id, patch) => libraryRoutes.update(id, patch)

export const remove = (id) => libraryRoutes.remove(id)
