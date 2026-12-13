import { authRoutes } from './apiRoutes'

export const register = ({ name, email, password }) => authRoutes.register({ name, email, password })
export const login = ({ email, password }) => authRoutes.login({ email, password })
export const me = () => authRoutes.me()
export const changePassword = ({ currentPassword, newPassword }) => authRoutes.changePassword({ currentPassword, newPassword })
