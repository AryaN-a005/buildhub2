import Message, { IMessage } from '../models/Message'
import Project from '../models/Project'
import { AppError } from '../utils/errors'

export class MessageService {
  async createMessage(
    projectId: string,
    userId: string,
    content: string,
  ): Promise<IMessage> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const isMember = project.members.some((id) => id.toString() === userId)
    const isOwner = project.owner.toString() === userId

    if (!isMember && !isOwner) {
      throw new AppError(403, 'You are not a member of this project')
    }

    const message = new Message({
      projectId,
      userId,
      content,
    })

    await message.save()
    await message.populate('userId', 'username avatar')
    return message
  }

  async getProjectMessages(
    projectId: string,
    userId: string,
    limit: number = 50,
    skip: number = 0,
  ): Promise<IMessage[]> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const isMember = project.members.some((id) => id.toString() === userId)
    const isOwner = project.owner.toString() === userId

    if (!isMember && !isOwner) {
      throw new AppError(403, 'You are not a member of this project')
    }

    return Message.find({ projectId })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .then((messages) => messages.reverse())
  }

  async deleteMessage(messageId: string, userId: string): Promise<void> {
    const message = await Message.findById(messageId)
    if (!message) {
      throw new AppError(404, 'Message not found')
    }

    const project = await Project.findById(message.projectId)
    const isProjectOwner = project?.owner.toString() === userId
    const isMessageAuthor = message.userId.toString() === userId

    if (!isMessageAuthor && !isProjectOwner) {
      throw new AppError(403, 'You are not authorized to delete this message')
    }

    await Message.findByIdAndDelete(messageId)
  }
}

export default new MessageService()
