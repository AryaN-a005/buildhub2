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
    requiredSkillsGrouped?: {
      frontend?: string[]
      backend?: string[]
      cloud?: string[]
    },
    lookingForRoles?: string[],
    experienceRequired?: 'any' | 'intermediate' | 'advanced',
  ): Promise<IProject> {
    const project = new Project({
      title,
      description,
      longDescription,
      synopsis,
      owner: ownerId,
      requiredTechStack,
      requiredSkillsGrouped,
      lookingForRoles,
      experienceRequired,
      members: [ownerId],
      memberRoles: [{ userId: new mongoose.Types.ObjectId(ownerId), role: 'Owner' }],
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
      .populate('comments.userId', 'username avatar')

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
        project.memberRoles.push({ userId, role: 'Member' })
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

      // @ts-expect-error - Mongoose arrays have pull
      project.members.pull(userId)
      project.memberRoles.pull({ userId: new mongoose.Types.ObjectId(userId) })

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
      // @ts-expect-error - Mongoose arrays have pull
      project.members.pull(memberId)
      project.memberRoles.pull({ userId: new mongoose.Types.ObjectId(memberId) })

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
    githubLink?: string,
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
    if (githubLink) project.githubLink = githubLink
    if (media) project.media = media
    if (synopsis) project.synopsis = synopsis
    if (projectReport) project.projectReport = projectReport

    await project.save()
    return this.getProjectById(projectId)
  }

  async updateProject(
    projectId: string,
    ownerId: string,
    updates: {
      description?: string
      longDescription?: string
      githubLink?: string
      deploymentLink?: string
      requiredTechStack?: string[]
      requiredSkillsGrouped?: {
        frontend?: string[]
        backend?: string[]
        cloud?: string[]
      }
      lookingForRoles?: string[]
      experienceRequired?: 'any' | 'intermediate' | 'advanced'
    },
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can update project details')
    }

    if (updates.description) project.description = updates.description
    if (updates.longDescription) project.longDescription = updates.longDescription
    if (updates.githubLink) project.githubLink = updates.githubLink
    if (updates.deploymentLink) project.deploymentLink = updates.deploymentLink
    if (updates.requiredTechStack) project.requiredTechStack = updates.requiredTechStack
    if (updates.requiredSkillsGrouped) project.requiredSkillsGrouped = updates.requiredSkillsGrouped
    if (updates.lookingForRoles) project.lookingForRoles = updates.lookingForRoles
    if (updates.experienceRequired) project.experienceRequired = updates.experienceRequired

    await project.save()
    return this.getProjectById(projectId)
  }

  async reopenProject(projectId: string, ownerId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can reopen project')
    }

    // Set status back based on member count
    project.status = project.members.length >= 4 ? 'TEAM_FULL' : 'IN_PROGRESS'
    
    await project.save()
    return project
  }

  async updateMemberRole(
    projectId: string,
    memberId: string,
    ownerId: string,
    role: string,
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can update member roles')
    }

    const memberRole = project.memberRoles.find((mr) => mr.userId.toString() === memberId)
    if (!memberRole) {
      // If memberRole doesn't exist but user is a member, create it
      if (project.members.includes(new mongoose.Types.ObjectId(memberId))) {
        project.memberRoles.push({ userId: new mongoose.Types.ObjectId(memberId), role })
      } else {
        throw new AppError(404, 'Member not found in project')
      }
    } else {
      memberRole.role = role
    }

    await project.save()
    return project
  }

  async rateProject(projectId: string, userId: string, rating: number): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.members.some((m) => m.toString() === userId) || project.owner.toString() === userId) {
      throw new AppError(400, 'Project members cannot rate their own project')
    }

    const existingRatingIndex = project.ratings.findIndex((r) => r.userId.toString() === userId)
    if (existingRatingIndex > -1) {
      project.ratings[existingRatingIndex].rating = rating
    } else {
      project.ratings.push({
        userId: new mongoose.Types.ObjectId(userId),
        rating,
        createdAt: new Date(),
      })
    }

    // Recalculate average
    const totalRating = project.ratings.reduce((sum, r) => sum + r.rating, 0)
    project.totalRatings = project.ratings.length
    project.averageRating = totalRating / project.totalRatings

    await project.save()
    return project
  }

  async getTrendingProjects(limit: number = 3): Promise<IProject[]> {
    // Trending logic: Most members (10pt) + Most join requests (5pt) + Ratings (average * 20pt)
    return Project.aggregate([
      {
        $addFields: {
          score: {
            $add: [
              { $multiply: [{ $size: { $ifNull: ['$members', []] } }, 10] },
              { $multiply: [{ $size: { $ifNull: ['$joinRequests', []] } }, 5] },
              { $multiply: [{ $ifNull: ['$averageRating', 0] }, 20] }
            ]
          }
        }
      },
      { $sort: { score: -1, createdAt: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'owner',
          foreignField: '_id',
          as: 'owner'
        }
      },
      { $unwind: '$owner' },
      {
        $lookup: {
          from: 'users',
          localField: 'members',
          foreignField: '_id',
          as: 'members'
        }
      }
    ])
  }

  async addComment(projectId: string, userId: string, content: string): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project to comment on not found')
    }

    project.comments.push({
      userId: new mongoose.Types.ObjectId(userId),
      content,
      createdAt: new Date(),
    })

    await project.save()
    return this.getProjectById(projectId)
  }

  async updateComment(projectId: string, commentId: string, userId: string, content: string): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const comment = project.comments.id(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    if (comment.userId.toString() !== userId) {
      throw new AppError(403, 'Not authorized to edit this comment')
    }

    comment.content = content
    await project.save()
    return this.getProjectById(projectId)
  }

  async deleteComment(projectId: string, commentId: string, userId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const comment = project.comments.id(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    // Author of comment or Project owner can delete
    const isAuthor = comment.userId.toString() === userId
    const isProjectOwner = project.owner.toString() === userId

    if (!isAuthor && !isProjectOwner) {
      throw new AppError(403, 'Not authorized to delete this comment')
    }

    project.comments.pull(commentId)
    await project.save()
    return this.getProjectById(projectId)
  }
}

export default new ProjectService()
