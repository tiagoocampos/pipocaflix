import { authRoutes } from './apiRoutes'

export const register = ({ name, email, password }) => authRoutes.register({ name, email, password })
export const login = ({ email, password }) => authRoutes.login({ email, password })
export const me = () => authRoutes.me()
export const changePassword = ({ currentPassword, newPassword }) => authRoutes.changePassword({ currentPassword, newPassword })
// conta do Google não tem senha: nesse caso o campo nem é enviado
export const deleteAccount = (password) => authRoutes.deleteAccount({ password: password || undefined })
