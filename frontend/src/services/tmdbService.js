import { tmdbRoutes } from './apiRoutes'

// Monta a URL de uma imagem do TMDB (tamanhos: w185, w342, w1280)
export function imageUrl(path, size = 'w342') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null
}

// Converte um filme/série do TMDB para o formato que as telas usam
function toMedia(raw, fallbackType) {
  const tmdbType = raw.media_type ?? fallbackType
  const media = {
    tmdbId: raw.id,
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    overview: raw.overview ?? '',
    rating: raw.vote_average ?? 0,
  }
  // o TMDB chama série de "tv" e usa nomes de campo diferentes
  if (tmdbType === 'tv') {
    media.mediaType = 'SERIES'
    media.title = raw.name ?? ''
    media.releaseDate = raw.first_air_date || null
  } else {
    media.mediaType = 'MOVIE'
    media.title = raw.title ?? ''
    media.releaseDate = raw.release_date || null
  }
  return media
}

function toProviders(list = []) {
  return list.map((provider) => ({
    id: provider.provider_id,
    name: provider.provider_name,
    logoPath: provider.logo_path ?? null,
  }))
}

// Converte os detalhes (com trailer, elenco e onde assistir)
function toDetails(raw, tmdbType) {
  const media = toMedia(raw, tmdbType)
  const brazil = raw['watch/providers']?.results?.BR ?? {}

  // prefere trailer em português, depois em inglês, depois o primeiro
  const trailers = (raw.videos?.results ?? []).filter((video) => video.site === 'YouTube' && video.type === 'Trailer')
  const trailer = trailers.find((video) => video.iso_639_1 === 'pt') ?? trailers.find((video) => video.iso_639_1 === 'en') ?? trailers[0]

  return {
    ...media,
    tagline: raw.tagline ?? '',
    genres: (raw.genres ?? []).map((genre) => genre.name),
    runtime: tmdbType === 'movie' ? raw.runtime || null : null,
    seasons: tmdbType === 'tv' ? (raw.number_of_seasons ?? null) : null,
    episodes: tmdbType === 'tv' ? (raw.number_of_episodes ?? null) : null,
    // sem trailer: abre uma busca no YouTube
    trailerUrl: trailer
      ? `https://www.youtube.com/watch?v=${trailer.key}`
      : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${media.title} trailer`)}`,
    providers: {
      flatrate: toProviders(brazil.flatrate),
      rent: toProviders(brazil.rent),
      buy: toProviders(brazil.buy),
    },
    cast: (raw.credits?.cast ?? []).slice(0, 8).map((person) => ({
      id: person.id,
      name: person.name,
      character: person.character ?? '',
      profilePath: person.profile_path ?? null,
    })),
  }
}

// GET /tmdb/trending (backend)
export async function getTrending() {
  const data = await tmdbRoutes.trending()
  return data.results.filter((item) => item.media_type !== 'person').map((item) => toMedia(item))
}

// GET /tmdb/list/:type/:sort (backend)
// type: 'movie' ou 'tv'. sort: 'popular', 'top_rated', 'now_playing' ou 'on_the_air'
export async function getList(type, sort, page = 1) {
  const data = await tmdbRoutes.list(type, sort, page)
  return {
    results: data.results.map((item) => toMedia(item, type)),
    // o TMDB só entrega até a página 500
    totalPages: Math.min(data.total_pages, 500),
  }
}

// GET /tmdb/search?query= (backend). scope: 'all', 'movie' ou 'tv'
export async function search(query, scope = 'all') {
  const data = await tmdbRoutes.search(query)
  const items = scope === 'all' ? data : data.filter((item) => item.media_type === scope)
  return items.map((item) => toMedia(item))
}

// mediaType: 'MOVIE' ou 'SERIES'
export async function getDetails(mediaType, tmdbId) {
  const type = mediaType === 'SERIES' ? 'tv' : 'movie'
  const data = type === 'tv' ? await tmdbRoutes.tv(tmdbId) : await tmdbRoutes.movie(tmdbId)
  return toDetails(data, type)
}
