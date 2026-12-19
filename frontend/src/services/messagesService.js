import { messagesRoutes } from './apiRoutes'

export const send = (userId, content) => messagesRoutes.send(userId, content)
export const conversations = () => messagesRoutes.conversations()
