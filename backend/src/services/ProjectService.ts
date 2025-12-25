import mongoose from 'mongoose'
import Project, { IProject } from '../models/Project'
import { AppError } from '../middleware/errorHandler'

export class ProjectService {
  async createProject(
    ownerId: string,
    title: string,
    description: string,
    longDescription: string,
    requiredTechStack: string[],
    synopsis?: string,
    projectReport?: string,
  ): Promise<IProject> {
    const project = new Project({
      title,
      description,
      longDescription,
      synopsis,
      projectReport,
      owner: ownerId,
      requiredTechStack,
      members: [ownerId],
      status: 'OPEN',
    })

    await project.save()
    await project.populate('owner members')
    return project
  }

  async getProjectById(projectId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
      .populate('owner')
      .populate('members')
      .populate('joinRequests.userId')

    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    return project
  }

  async getAllProjects(
    status?: string,
    techStack?: string[],
    limit: number = 20,
  ): Promise<IProject[]> {
    const query: Record<string, unknown> = {}
    if (status) query.status = status
    if (techStack && techStack.length > 0) {
      query.requiredTechStack = { $in: techStack }
    }

    return Project.find(query)
      .populate('owner members')
      .limit(limit)
      .sort({ createdAt: -1 })
  }

  async getUserProjects(userId: string): Promise<IProject[]> {
    return Project.find({
      $or: [{ owner: userId }, { members: userId }],
    })
      .populate('owner members')
      .sort({ createdAt: -1 })
  }

  async requestToJoin(projectId: string, userId: string): Promise<IProject> {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const project = await Project.findById(projectId).session(session)
      if (!project) {
        throw new AppError(404, 'Project not found')
      }

      if (project.members.includes(new mongoose.Types.ObjectId(userId))) {
        throw new AppError(400, 'User is already a member of this project')
      }

      const existingRequest = project.joinRequests.find(
        (req) => req.userId.toString() === userId && req.status === 'PENDING',
      )

      if (existingRequest) {
        throw new AppError(400, 'Join request already pending')
      }

      project.joinRequests.push({
        userId: new mongoose.Types.ObjectId(userId),
        status: 'PENDING',
        createdAt: new Date(),
      })

      await project.save({ session })
      await session.commitTransaction()

      return this.getProjectById(projectId)
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  async acceptJoinRequest(
    projectId: string,
    requestUserId: string,
    ownerId: string,
  ): Promise<IProject> {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const project = await Project.findById(projectId).session(session)
      if (!project) {
        throw new AppError(404, 'Project not found')
      }

      if (project.owner.toString() !== ownerId) {
        throw new AppError(403, 'Only project owner can accept join requests')
      }

      if (project.members.length >= 4) {
        throw new AppError(400, 'Project is full (max 4 members)')
      }

      const joinRequest = project.joinRequests.find(
        (req) => req.userId.toString() === requestUserId && req.status === 'PENDING',
      )

      if (!joinRequest) {
        throw new AppError(404, 'Join request not found')
      }

      joinRequest.status = 'ACCEPTED'
      const userId = new mongoose.Types.ObjectId(requestUserId)

      if (!project.members.includes(userId)) {
        project.members.push(userId)
      }

      if (project.members.length === 4) {
        project.status = 'TEAM_FULL'
      }

      await project.save({ session })
      await session.commitTransaction()

      return this.getProjectById(projectId)
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  async rejectJoinRequest(
    projectId: string,
    requestUserId: string,
    ownerId: string,
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can reject join requests')
    }

    const joinRequest = project.joinRequests.find(
      (req) => req.userId.toString() === requestUserId && req.status === 'PENDING',
    )

    if (!joinRequest) {
      throw new AppError(404, 'Join request not found')
    }

    joinRequest.status = 'REJECTED'
    await project.save()

    return this.getProjectById(projectId)
  }

  async leaveProject(projectId: string, userId: string): Promise<void> {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const project = await Project.findById(projectId).session(session)
      if (!project) {
        throw new AppError(404, 'Project not found')
      }

      if (project.owner.toString() === userId) {
        throw new AppError(400, 'Project owner cannot leave the project')
      }

      project.members = project.members.filter((id) => id.toString() !== userId)

      if (project.members.length < 4) {
        project.status = 'OPEN'
      }

      await project.save({ session })
      await session.commitTransaction()
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  async removeMember(projectId: string, memberId: string, ownerId: string): Promise<IProject> {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const project = await Project.findById(projectId).session(session)
      if (!project) {
        throw new AppError(404, 'Project not found')
      }

      if (project.owner.toString() !== ownerId) {
        throw new AppError(403, 'Only project owner can remove members')
      }

      if (memberId === ownerId) {
        throw new AppError(400, 'Cannot remove project owner')
      }

      const initialMemberCount = project.members.length
      project.members = project.members.filter((id) => id.toString() !== memberId)

      if (project.members.length === initialMemberCount) {
        throw new AppError(404, 'Member not found in project')
      }

      if (project.members.length < 4) {
        project.status = 'OPEN'
      }

      await project.save({ session })
      await session.commitTransaction()
      
      return this.getProjectById(projectId)
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  async completeProject(
    projectId: string,
    ownerId: string,
    deploymentLink?: string,
    media?: string[],
    synopsis?: string,
    projectReport?: string,
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can mark project as complete')
    }

    project.status = 'COMPLETED'
    if (deploymentLink) project.deploymentLink = deploymentLink
    if (media) project.media = media
    if (synopsis) project.synopsis = synopsis
    if (projectReport) project.projectReport = projectReport

    await project.save()
    return this.getProjectById(projectId)
  }
}

export default new ProjectService()
