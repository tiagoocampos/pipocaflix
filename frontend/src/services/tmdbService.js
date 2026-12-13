import { tmdbRoutes } from './apiRoutes'

// Monta a URL de uma imagem do TMDB (tamanhos: w185, w342, w1280)
export function imageUrl(path, size = 'w342') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null
}

// srcSet com vários tamanhos da mesma imagem (o navegador escolhe o melhor). Ex.: [['w185', 185], ['w342', 342]]
export function imageSrcSet(path, sizes) {
  if (!path) return undefined
  return sizes.map(([size, width]) => `${imageUrl(path, size)} ${width}w`).join(', ')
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

// Escolhe o id do vídeo no YouTube: primeiro Trailer, depois Teaser. Sem nenhum: null
export function getTrailerKey(videos) {
  const youtube = videos.filter((video) => video.site === 'YouTube')
  for (const type of ['Trailer', 'Teaser']) {
    const candidates = youtube.filter((video) => video.type === type)
    // prefere oficial, depois português, depois inglês
    const best =
      candidates.find((video) => video.official && video.iso_639_1 === 'pt') ??
      candidates.find((video) => video.official) ??
      candidates.find((video) => video.iso_639_1 === 'pt') ??
      candidates.find((video) => video.iso_639_1 === 'en') ??
      candidates[0]
    if (best) return best.key
  }
  return null
}

// Converte os detalhes (com trailer, elenco e onde assistir)
function toDetails(raw, tmdbType) {
  const media = toMedia(raw, tmdbType)
  const brazil = raw['watch/providers']?.results?.BR ?? {}

  return {
    ...media,
    tagline: raw.tagline ?? '',
    genres: (raw.genres ?? []).map((genre) => genre.name),
    runtime: tmdbType === 'movie' ? raw.runtime || null : null,
    seasons: tmdbType === 'tv' ? (raw.number_of_seasons ?? null) : null,
    episodes: tmdbType === 'tv' ? (raw.number_of_episodes ?? null) : null,
    trailerKey: getTrailerKey(raw.videos?.results ?? []),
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

// GET /tmdb/genres/:type (backend). Devolve [{ id, name }]
export async function getGenres(type) {
  const data = await tmdbRoutes.genres(type)
  return data.genres
}

// GET /tmdb/discover/:type (backend). sort: 'popular' ou 'top_rated'. Mesmo formato de getList
export async function discover(type, genreId, sort, page = 1) {
  const apiSort = sort === 'top_rated' ? 'vote_average.desc' : 'popularity.desc'
  const data = await tmdbRoutes.discover(type, genreId, apiSort, page)
  return {
    results: data.results.map((item) => toMedia(item, type)),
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
