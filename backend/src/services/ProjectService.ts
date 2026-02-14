import mongoose from 'mongoose'
import Project, { IProject } from '../models/Project'
import Comment, { IComment } from '../models/Comment'
import { AppError } from '../utils/errors'
import { deleteFromCloudinary } from '../middleware/upload'

export class ProjectService {
  async createProject(
    ownerId: string,
    title: string,
    description: string,
    longDescription: string,
    requiredTechStack: string[],
    thumbnail?: string,
    thumbnailPublicId?: string,
    synopsis?: string,
    synopsisPublicId?: string,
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
      thumbnail,
      thumbnailPublicId,
      synopsis,
      synopsisPublicId,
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

    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const comments = await Comment.find({ refId: projectId, refType: 'Project' })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })

    const projectObj = project.toObject() as IProject
    projectObj.comments = comments as unknown as IComment[]

    return projectObj
  }

  async getAllProjects(
    status?: string,
    techStack?: string[],
    limit: number = 20,
    skip: number = 0,
  ): Promise<IProject[]> {
    const query: Record<string, unknown> = {}
    if (status) query.status = status
    if (techStack && techStack.length > 0) {
      query.requiredTechStack = { $in: techStack }
    }

    return Project.find(query)
      .populate('owner members')
      .skip(skip)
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
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.members.some((m) => m.equals(new mongoose.Types.ObjectId(userId)))) {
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

    await project.save()

    return this.getProjectById(projectId)
  }

  async acceptJoinRequest(
    projectId: string,
    requestUserId: string,
    ownerId: string,
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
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
      (req) => req.userId.toString() === requestUserId.toString() && req.status === 'PENDING',
    )

    if (!joinRequest) {
      throw new AppError(404, 'Join request not found')
    }

    joinRequest.status = 'ACCEPTED'
    const userId = new mongoose.Types.ObjectId(requestUserId)

    if (!project.members.some((m) => m.equals(userId))) {
      project.members.push(userId)
      project.memberRoles.push({ userId, role: 'Member' })
    }

    if (project.members.length === 4) {
      project.status = 'TEAM_FULL'
    }

    project.markModified('joinRequests')
    project.markModified('members')
    project.markModified('memberRoles')
    await project.save()

    return this.getProjectById(projectId)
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
      (req) => req.userId.toString() === requestUserId.toString() && req.status === 'PENDING',
    )

    if (!joinRequest) {
      throw new AppError(404, 'Join request not found')
    }

    joinRequest.status = 'REJECTED'
    project.markModified('joinRequests')
    await project.save()

    return this.getProjectById(projectId)
  }

  async leaveProject(projectId: string, userId: string): Promise<void> {
    const project = await Project.findById(projectId)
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

    await project.save()
  }

  async removeMember(projectId: string, memberId: string, ownerId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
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

    await project.save()
    
    return this.getProjectById(projectId)
  }

  async completeProject(
    projectId: string,
    ownerId: string,
    deploymentLink?: string,
    githubLink?: string,
    media?: string[],
    mediaPublicIds?: string[],
    thumbnail?: string,
    thumbnailPublicId?: string,
    synopsis?: string,
    synopsisPublicId?: string,
    projectReport?: string,
    projectReportPublicId?: string,
  ): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can mark project as complete')
    }

    // Cleanup old Cloudinary assets if they are being replaced
    if (thumbnailPublicId && project.thumbnailPublicId && thumbnailPublicId !== project.thumbnailPublicId) {
      await deleteFromCloudinary(project.thumbnailPublicId)
    }
    if (synopsisPublicId && project.synopsisPublicId && synopsisPublicId !== project.synopsisPublicId) {
      await deleteFromCloudinary(project.synopsisPublicId)
    }
    if (projectReportPublicId && project.projectReportPublicId && projectReportPublicId !== project.projectReportPublicId) {
      await deleteFromCloudinary(project.projectReportPublicId)
    }
    
    // For media array, it's more complex. If we replace the whole array, we should ideally delete old ones not in the new list.
    if (mediaPublicIds && project.mediaPublicIds) {
      const toDelete = project.mediaPublicIds.filter(id => !mediaPublicIds.includes(id))
      for (const id of toDelete) {
        await deleteFromCloudinary(id)
      }
    }

    const updateData: Record<string, unknown> = {
      status: 'COMPLETED'
    }

    const unsetData: Record<string, unknown> = {}

    if (deploymentLink !== undefined) {
      if (deploymentLink === '') unsetData.deploymentLink = 1
      else updateData.deploymentLink = deploymentLink
    }
    if (githubLink !== undefined) {
      if (githubLink === '') unsetData.githubLink = 1
      else updateData.githubLink = githubLink
    }
    
    if (media !== undefined) updateData.media = media
    if (mediaPublicIds !== undefined) updateData.mediaPublicIds = mediaPublicIds

    if (thumbnail !== undefined) {
      if (thumbnail === '') {
        if (project.thumbnailPublicId) await deleteFromCloudinary(project.thumbnailPublicId)
        unsetData.thumbnail = 1
        unsetData.thumbnailPublicId = 1
      } else {
        updateData.thumbnail = thumbnail
        if (thumbnailPublicId) updateData.thumbnailPublicId = thumbnailPublicId
      }
    }

    if (synopsis !== undefined) {
      if (synopsis === '') {
        if (project.synopsisPublicId) await deleteFromCloudinary(project.synopsisPublicId)
        unsetData.synopsis = 1
        unsetData.synopsisPublicId = 1
      } else {
        updateData.synopsis = synopsis
        if (synopsisPublicId) updateData.synopsisPublicId = synopsisPublicId
      }
    }

    if (projectReport !== undefined) {
      if (projectReport === '') {
        if (project.projectReportPublicId) await deleteFromCloudinary(project.projectReportPublicId)
        unsetData.projectReport = 1
        unsetData.projectReportPublicId = 1
      } else {
        updateData.projectReport = projectReport
        if (projectReportPublicId) updateData.projectReportPublicId = projectReportPublicId
      }
    }

    const finalUpdate: mongoose.UpdateQuery<IProject> = { $set: updateData }
    if (Object.keys(unsetData).length > 0) {
      finalUpdate.$unset = unsetData as mongoose.UpdateQuery<IProject>['$unset']
    }

    await Project.findByIdAndUpdate(projectId, finalUpdate, { runValidators: true, new: true })
    return this.getProjectById(projectId)
  }

  async updateProject(
    projectId: string,
    ownerId: string,
    updates: {
      description?: string
      longDescription?: string
      thumbnail?: string
      thumbnailPublicId?: string
      githubLink?: string
      deploymentLink?: string
      media?: string[]
      mediaPublicIds?: string[]
      synopsis?: string
      synopsisPublicId?: string
      projectReport?: string
      projectReportPublicId?: string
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

    // Cleanup old Cloudinary assets if they are being replaced
    if (updates.thumbnailPublicId && project.thumbnailPublicId && updates.thumbnailPublicId !== project.thumbnailPublicId) {
      await deleteFromCloudinary(project.thumbnailPublicId)
    }
    if (updates.synopsisPublicId && project.synopsisPublicId && updates.synopsisPublicId !== project.synopsisPublicId) {
      await deleteFromCloudinary(project.synopsisPublicId)
    }
    if (updates.projectReportPublicId && project.projectReportPublicId && updates.projectReportPublicId !== project.projectReportPublicId) {
      await deleteFromCloudinary(project.projectReportPublicId)
    }
    if (updates.mediaPublicIds && project.mediaPublicIds) {
      const toDelete = project.mediaPublicIds.filter(id => !updates.mediaPublicIds?.includes(id))
      for (const id of toDelete) {
        await deleteFromCloudinary(id)
      }
    }

    const updateData: Record<string, unknown> = {}
    const unsetData: Record<string, unknown> = {}

    const fields = [
      'description', 'longDescription', 'thumbnail', 'thumbnailPublicId', 'githubLink', 'deploymentLink', 
      'media', 'mediaPublicIds', 'synopsis', 'synopsisPublicId', 'projectReport', 'projectReportPublicId',
      'requiredTechStack', 'requiredSkillsGrouped', 'lookingForRoles', 'experienceRequired'
    ]

    for (const field of fields) {
      // @ts-expect-error - indexing with string
      const val = updates[field]
      if (val !== undefined) {
        if (val === '' || (Array.isArray(val) && val.length === 0 && !['requiredTechStack', 'media', 'mediaPublicIds'].includes(field))) {
           unsetData[field] = 1
        } else {
           updateData[field] = val
        }
      }
    }

    // Special handling for unsetting PublicIds when their corresponding URLs are unset
    if (unsetData.thumbnail) unsetData.thumbnailPublicId = 1
    if (unsetData.synopsis) unsetData.synopsisPublicId = 1
    if (unsetData.projectReport) unsetData.projectReportPublicId = 1

    const finalUpdate: Record<string, unknown> = {}
    if (Object.keys(updateData).length > 0) finalUpdate.$set = updateData
    if (Object.keys(unsetData).length > 0) finalUpdate.$unset = unsetData

    if (Object.keys(finalUpdate).length > 0) {
      await Project.findByIdAndUpdate(projectId, finalUpdate, { runValidators: true, new: true })
    }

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
    return this.getProjectById(projectId)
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
    if (memberRole) {
      memberRole.role = role
    } else {
      // If memberRole doesn't exist but user is a member, create it
      if (project.members.some((m) => m.equals(new mongoose.Types.ObjectId(memberId)))) {
        project.memberRoles.push({ userId: new mongoose.Types.ObjectId(memberId), role })
      } else {
        throw new AppError(404, 'Member not found in project')
      }
    }

    await project.save()
    return this.getProjectById(projectId)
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
    return this.getProjectById(projectId)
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

    await Comment.create({
      userId,
      content,
      refId: projectId,
      refType: 'Project',
    })

    return this.getProjectById(projectId)
  }

  async updateComment(projectId: string, commentId: string, userId: string, content: string): Promise<IProject> {
    const comment = await Comment.findById(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    if (comment.userId.toString() !== userId) {
      throw new AppError(403, 'Not authorized to edit this comment')
    }

    comment.content = content
    await comment.save()
    return this.getProjectById(projectId)
  }

  async deleteComment(projectId: string, commentId: string, userId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    const comment = await Comment.findById(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    // Author of comment or Project owner can delete
    const isAuthor = comment.userId.toString() === userId
    const isProjectOwner = project.owner.toString() === userId

    if (!isAuthor && !isProjectOwner) {
      throw new AppError(403, 'Not authorized to delete this comment')
    }

    await Comment.findByIdAndDelete(commentId)
    return this.getProjectById(projectId)
  }

  async deleteProject(projectId: string, ownerId: string): Promise<void> {
    const project = await Project.findById(projectId)
    if (!project) {
      throw new AppError(404, 'Project not found')
    }

    if (project.owner.toString() !== ownerId) {
      throw new AppError(403, 'Only project owner can delete the project')
    }

    // Cleanup all Cloudinary assets
    if (project.thumbnailPublicId) {
      await deleteFromCloudinary(project.thumbnailPublicId)
    }
    if (project.synopsisPublicId) {
      await deleteFromCloudinary(project.synopsisPublicId)
    }
    if (project.projectReportPublicId) {
      await deleteFromCloudinary(project.projectReportPublicId)
    }
    if (project.mediaPublicIds && project.mediaPublicIds.length > 0) {
      for (const id of project.mediaPublicIds) {
        await deleteFromCloudinary(id)
      }
    }

    // Delete all comments associated with the project
    await Comment.deleteMany({ refId: projectId, refType: 'Project' })
    
    // Delete the project itself
    await Project.findByIdAndDelete(projectId)
  }
}

export default new ProjectService()
