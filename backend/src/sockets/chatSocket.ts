import { Server, Socket } from 'socket.io'
import { verifyAccessToken } from '../utils/jwt'
import Project from '../models/Project'
import MessageService from '../services/MessageService'

export const setupChatSocket = (io: Server) => {
  io.on('connection', async (socket: Socket) => {
    try {
      const token = socket.handshake.auth.token
      if (!token) {
        socket.disconnect()
        return
      }

      const payload = verifyAccessToken(token)
      const userId = payload.userId

      socket.on('join-project', async (projectId: string) => {
        try {
          const project = await Project.findById(projectId)
          if (!project) {
            socket.emit('error', { message: 'Project not found' })
            return
          }

          const isMember = project.members.some((id) => id.toString() === userId)
          const isOwner = project.owner.toString() === userId

          if (!isMember && !isOwner) {
            socket.emit('error', { message: 'You are not a member of this project' })
            return
          }

          socket.join(`project-${projectId}`)
          socket.emit('joined-project', { projectId })
        } catch (error) {
          socket.emit('error', { message: 'Failed to join project' })
        }
      })

      socket.on('send-message', async (data: { projectId: string; content: string }) => {
        try {
          const message = await MessageService.createMessage(data.projectId, userId, data.content)

          io.to(`project-${data.projectId}`).emit('new-message', {
            _id: message._id,
            projectId: message.projectId,
            userId: message.userId,
            content: message.content,
            createdAt: message.createdAt,
          })
        } catch (error) {
          socket.emit('error', { message: 'Failed to send message' })
        }
      })

      socket.on('leave-project', (projectId: string) => {
        socket.leave(`project-${projectId}`)
        socket.emit('left-project', { projectId })
      })

      socket.on('delete-message', async (data: { projectId: string; messageId: string }) => {
        try {
          await MessageService.deleteMessage(data.messageId, userId)
          io.to(`project-${data.projectId}`).emit('message-deleted', { messageId: data.messageId })
        } catch (error) {
          socket.emit('error', { message: 'Failed to delete message' })
        }
      })

      socket.on('disconnect', () => {
      })
    } catch (error) {
      socket.disconnect()
    }
  })
}
