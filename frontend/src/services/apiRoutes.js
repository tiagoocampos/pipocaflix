import { api } from './api'

// Todas as chamadas HTTP do frontend ficam aqui, uma função por rota.
// Elas devolvem os dados crus da resposta; quem converte para o formato das telas
// são os services (tmdbService, authService...).

// ---------- Backend: autenticação e usuários ----------
export const authRoutes = {
  async register(body) {
    const { data } = await api.post('/users/register', body)
    return data
  },

  // devolve { token, user }
  async login(body) {
    const { data } = await api.post('/auth/login', body)
    return data
  },

  // endereço do login com Google (o navegador vai até ele; não é chamada do axios)
  googleLoginUrl() {
    return `${import.meta.env.VITE_API_URL}/auth/google/login`
  },

  // precisa do token. Devolve { message }
  async changePassword(body) {
    const { data } = await api.patch('/users/change-password', body)
    return data
  },

  // precisa do token. Apaga a conta de vez; body: { password? }. Devolve { message }
  async deleteAccount(body) {
    const { data } = await api.delete('/users/delete-account', { data: body })
    return data
  },

  // precisa do token
  async me() {
    const { data } = await api.get('/users/me')
    return data
  },
}

// ---------- Backend: perfis públicos e seguidores ----------
export const usersRoutes = {
  // público. Devolve [{ id, name, avatarUrl }] (lista vazia quando não acha). q precisa de 2+ letras
  async search(q) {
    const { data } = await api.get('/users/search', { params: { q } })
    return data
  },

  // público; com token, a resposta inclui isFollowing
  async get(id) {
    const { data } = await api.get(`/users/${id}`)
    return data
  },

  // atividade do usuário, paginada. Devolvem { items, page, limit, total }
  // posts e likes: posts no mesmo formato de /posts (likedByMe só com token)
  async posts(id, page = 1, limit = 10) {
    const { data } = await api.get(`/users/${id}/posts`, { params: { page, limit } })
    return data
  },

  // comentários escritos por ele (em posts ou em filmes/séries)
  async comments(id, page = 1, limit = 10) {
    const { data } = await api.get(`/users/${id}/comments`, { params: { page, limit } })
    return data
  },

  // posts que ele curtiu
  async likes(id, page = 1, limit = 10) {
    const { data } = await api.get(`/users/${id}/likes`, { params: { page, limit } })
    return data
  },

  // públicos. Devolvem uma lista de { id, name, avatarUrl }
  async followers(id) {
    const { data } = await api.get(`/users/${id}/followers`)
    return data
  },

  async following(id) {
    const { data } = await api.get(`/users/${id}/following`)
    return data
  },
}

// precisa do token
export const followsRoutes = {
  // segue ou deixa de seguir. Devolve { following, followersCount }
  async toggle(userId) {
    const { data } = await api.post(`/follows/${userId}`)
    return data
  },
}

// ---------- Backend: mensagens privadas (precisa do token) ----------
export const messagesRoutes = {
  // só entre quem se segue mutuamente. Devolve a mensagem criada
  async send(userId, content) {
    const { data } = await api.post(`/messages/${userId}`, { content })
    return data
  },

  // devolve [{ user: { id, name, avatarUrl }, lastMessage, unread }], da conversa mais recente à mais antiga
  async conversations() {
    const { data } = await api.get('/messages/conversations')
    return data
  },
}

// ---------- Backend: proxy do TMDB ----------
export const tmdbRoutes = {
  async trending() {
    const { data } = await api.get('/tmdb/trending')
    return data
  },


  async list(type, sort, page = 1) {
    const { data } = await api.get(`/tmdb/list/${type}/${sort}`, { params: { page } })
    return data
  },


  async search(query) {
    const { data } = await api.get('/tmdb/search', { params: { query } })
    return data
  },

  // lista de gêneros ({ genres: [{ id, name }] })
  async genres(type) {
    const { data } = await api.get(`/tmdb/genres/${type}`)
    return data
  },

  // títulos de um gênero. sort: 'popularity.desc' ou 'vote_average.desc'
  async discover(type, genre, sort, page = 1) {
    const { data } = await api.get(`/tmdb/discover/${type}`, { params: { genre, sort, page } })
    return data
  },

  async movie(id) {
    const { data } = await api.get(`/tmdb/movie/${id}`)
    return data
  },

  async tv(id) {
    const { data } = await api.get(`/tmdb/tv/${id}`)
    return data
  },
}

// ---------- Backend: biblioteca (precisa do token) ----------
export const libraryRoutes = {
  async create(body) {
    const { data } = await api.post('/library', body)
    return data
  },

  // filters: { status, favorite, mediaType } (todos opcionais)
  async list(filters = {}) {
    const { data } = await api.get('/library', { params: filters })
    return data
  },

  // devolve o item ou null se o título não está salvo
  async byTitle(mediaType, tmdbId) {
    const { data } = await api.get(`/library/by-title/${mediaType}/${tmdbId}`)
    return data || null
  },

  async update(id, body) {
    const { data } = await api.patch(`/library/${id}`, body)
    return data
  },

  async remove(id) {
    const { data } = await api.delete(`/library/${id}`)
    return data
  },
}

// ---------- Backend: listas personalizadas (precisa do token) ----------
export const listsRoutes = {
  async create(name) {
    const { data } = await api.post('/lists', { name })
    return data
  },

  async list() {
    const { data } = await api.get('/lists')
    return data
  },

  async get(id) {
    const { data } = await api.get(`/lists/${id}`)
    return data
  },

  async rename(id, name) {
    const { data } = await api.patch(`/lists/${id}`, { name })
    return data
  },

  async remove(id) {
    const { data } = await api.delete(`/lists/${id}`)
    return data
  },

  async addItem(listId, body) {
    const { data } = await api.post(`/lists/${listId}/items`, body)
    return data
  },

  async removeItem(listId, mediaId) {
    const { data } = await api.delete(`/lists/${listId}/items/${mediaId}`)
    return data
  },
}

// ---------- Backend: estatísticas (precisa do token) ----------
export const statsRoutes = {
  async get() {
    const { data } = await api.get('/stats')
    return data
  },
}

// ---------- Backend: posts da comunidade (ler é público; o resto precisa do token) ----------
export const postsRoutes = {
  async list() {
    const { data } = await api.get('/posts')
    return data
  },

  // feed de quem eu sigo + meus posts (precisa do token). Devolve { items, page, limit, total }
  async feed(page = 1, limit = 10) {
    const { data } = await api.get('/posts/feed', { params: { page, limit } })
    return data
  },

  async get(id) {
    const { data } = await api.get(`/posts/${id}`)
    return data
  },

  // data: { content, imageUrl? }
  async create(data) {
    const { data: post } = await api.post('/posts', data)
    return post
  },

  async update(id, data) {
    const { data: post } = await api.patch(`/posts/${id}`, data)
    return post
  },

  async remove(id) {
    const { data } = await api.delete(`/posts/${id}`)
    return data
  },

  // curte ou descurte. Devolve { liked, likes, message }
  async like(id) {
    const { data } = await api.post(`/posts/${id}/like`)
    return data
  },
}

// ---------- Backend: comentários dos posts (comentar e editar precisam do token) ----------
export const commentsRoutes = {
  async list(postId) {
    const { data } = await api.get('/comments', { params: { postId } })
    return data
  },

  // data: { postId, content }
  async create(data) {
    const { data: comment } = await api.post('/comments', data)
    return comment
  },

  async update(id, content) {
    const { data } = await api.patch(`/comments/${id}`, { content })
    return data
  },

  async remove(id) {
    const { data } = await api.delete(`/comments/${id}`)
    return data
  },
}
