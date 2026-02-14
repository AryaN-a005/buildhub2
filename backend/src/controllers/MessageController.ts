import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import MessageService from '../services/MessageService'

export class MessageController {
  async sendMessage(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { content } = req.body

    const message = await MessageService.createMessage(projectId, req.userId!, content)

    res.status(201).json({
      message: 'Message sent',
      data: {
        _id: message._id.toString(),
        projectId: message.projectId,
        userId: message.userId,
        content: message.content,
        createdAt: message.createdAt,
      },
    })
  }

  async getProjectMessages(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { limit = 50, skip = 0 } = req.query

    const messages = await MessageService.getProjectMessages(projectId, req.userId!, Number(limit), Number(skip))

    res.json({
      message: 'Messages retrieved',
      count: messages.length,
      data: messages.map((msg) => ({
        _id: msg._id.toString(),
        projectId: msg.projectId,
        userId: msg.userId,
        content: msg.content,
        createdAt: msg.createdAt,
      })),
    })
  }

  async deleteMessage(req: AuthRequest, res: Response) {
    const { messageId } = req.params
    await MessageService.deleteMessage(messageId, req.userId!)
    res.json({ message: 'Message deleted' })
  }
}

export default new MessageController()
