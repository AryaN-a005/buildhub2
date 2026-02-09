import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import ProjectService from '../services/ProjectService'

export class ProjectController {
  async createProject(req: AuthRequest, res: Response) {
    const { title, description, longDescription, thumbnail, requiredTechStack, synopsis, requiredSkillsGrouped, lookingForRoles, experienceRequired } = req.body

    const project = await ProjectService.createProject(
      req.userId!,
      title,
      description,
      longDescription || '',
      requiredTechStack || [],
      thumbnail,
      synopsis,
      requiredSkillsGrouped,
      lookingForRoles,
      experienceRequired
    )

    res.status(201).json({
      project: {
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        longDescription: project.longDescription,
        thumbnail: project.thumbnail,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        members: project.members,
        requiredTechStack: project.requiredTechStack,
        status: project.status,
        joinRequests: project.joinRequests,
        memberRoles: project.memberRoles,
        requiredSkillsGrouped: project.requiredSkillsGrouped,
        lookingForRoles: project.lookingForRoles,
        experienceRequired: project.experienceRequired,
      },
    })
  }

  async getProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.getProjectById(projectId)

    const isOwner = project.owner && (typeof project.owner === 'string' 
      ? project.owner === req.userId 
      : (project.owner as any)._id?.toString() === req.userId)

    const isMember = project.members.some((member: any) => 
      (typeof member === 'string' ? member === req.userId : member._id?.toString() === req.userId)
    )

    const canSeePrivateInfo = isOwner || isMember

    res.json({
      _id: project._id.toString(),
      title: project.title,
      description: project.description,
      longDescription: project.longDescription,
      thumbnail: project.thumbnail,
      synopsis: project.synopsis,
      projectReport: project.projectReport,
      owner: project.owner,
      members: project.members.map((member: any) => ({
        _id: member._id,
        username: member.username,
        avatar: member.avatar,
        headline: member.headline,
        // Only show email to members/owner
        email: canSeePrivateInfo ? member.email : undefined,
      })),
      memberRoles: project.memberRoles,
      requiredTechStack: project.requiredTechStack,
      status: project.status,
      joinRequests: isOwner ? project.joinRequests : [],
      averageRating: project.averageRating,
      totalRatings: project.totalRatings,
      ratings: project.ratings,
      comments: project.comments,
      deploymentLink: project.deploymentLink,
      githubLink: project.githubLink,
      media: project.media,
      requiredSkillsGrouped: project.requiredSkillsGrouped,
      lookingForRoles: project.lookingForRoles,
      experienceRequired: project.experienceRequired,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    })
  }

  async getAllProjects(req: AuthRequest, res: Response) {
    const { status, techStack, limit = 20 } = req.query

    const techStackArray = Array.isArray(techStack)
      ? (techStack as string[])
      : techStack
        ? [techStack as string]
        : []

    const projects = await ProjectService.getAllProjects(
      status as string | undefined,
      techStackArray,
      Number(limit),
    )

    res.json({
      message: 'Projects retrieved',
      count: projects.length,
      projects: projects.map((project) => ({
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        longDescription: project.longDescription,
        thumbnail: project.thumbnail,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        requiredTechStack: project.requiredTechStack,
        status: project.status,
        members: project.members.map((member: any) => ({
          _id: member._id,
          username: member.username,
          avatar: member.avatar,
        })),
        memberRoles: project.memberRoles,
        deploymentLink: project.deploymentLink,
        githubLink: project.githubLink,
        media: project.media,
        requiredSkillsGrouped: project.requiredSkillsGrouped,
        lookingForRoles: project.lookingForRoles,
        experienceRequired: project.experienceRequired,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      }))
    })
  }

  async getUserProjects(req: AuthRequest, res: Response) {
    const projects = await ProjectService.getUserProjects(req.userId!)

    res.json({
      message: 'User projects retrieved',
      count: projects.length,
      projects: projects.map((project) => ({
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        longDescription: project.longDescription,
        thumbnail: project.thumbnail,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        status: project.status,
        members: project.members.map((member: any) => ({
          _id: member._id,
          username: member.username,
          avatar: member.avatar,
        })),
        memberRoles: project.memberRoles,
        requiredTechStack: project.requiredTechStack,
        deploymentLink: project.deploymentLink,
        githubLink: project.githubLink,
        media: project.media,
        requiredSkillsGrouped: project.requiredSkillsGrouped,
        lookingForRoles: project.lookingForRoles,
        experienceRequired: project.experienceRequired,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      }))
    })
  }

  async requestToJoin(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.requestToJoin(projectId, req.userId!)

    res.json({
      message: 'Join request sent',
      project: {
        id: project._id,
        title: project.title,
        joinRequests: project.joinRequests,
      },
    })
  }

  async acceptJoinRequest(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { userId } = req.body

    const project = await ProjectService.acceptJoinRequest(projectId, userId, req.userId!)

    res.json({
      message: 'Join request accepted',
      project: {
        id: project._id,
        members: project.members,
        status: project.status,
        memberCount: `${project.members.length}/4`,
      },
    })
  }

  async rejectJoinRequest(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { userId } = req.body

    const project = await ProjectService.rejectJoinRequest(projectId, userId, req.userId!)

    res.json({
      message: 'Join request rejected',
      project: {
        id: project._id,
        joinRequests: project.joinRequests,
      },
    })
  }

  async leaveProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    await ProjectService.leaveProject(projectId, req.userId!)

    res.json({ message: 'Left project successfully' })
  }

  async removeMember(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { userId } = req.body

    const project = await ProjectService.removeMember(projectId, userId, req.userId!)

    res.json({
      message: 'Member removed successfully',
      project: {
        id: project._id,
        members: project.members,
        status: project.status,
        memberCount: `${project.members.length}/4`,
      },
    })
  }

  async getPublicUserProjects(req: AuthRequest, res: Response) {
    const { userId } = req.params
    const projects = await ProjectService.getUserProjects(userId)

    res.json({
      message: 'User projects retrieved',
      count: projects.length,
      projects: projects.map((project) => ({
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        longDescription: project.longDescription,
        thumbnail: project.thumbnail,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        status: project.status,
        members: project.members.map((member: any) => ({
          _id: member._id,
          username: member.username,
          avatar: member.avatar,
        })),
        memberRoles: project.memberRoles,
        requiredTechStack: project.requiredTechStack,
        deploymentLink: project.deploymentLink,
        githubLink: project.githubLink,
        media: project.media,
        requiredSkillsGrouped: project.requiredSkillsGrouped,
        lookingForRoles: project.lookingForRoles,
        experienceRequired: project.experienceRequired,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      }))
    })
  }

  async completeProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { deploymentLink, githubLink, media, thumbnail, synopsis, projectReport } = req.body

    const project = await ProjectService.completeProject(
      projectId,
      req.userId!,
      deploymentLink,
      githubLink,
      media,
      thumbnail,
      synopsis,
      projectReport,
    )

    res.json({
      message: 'Project marked as complete',
      project,
    })
  }

  async updateProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { 
      description, 
      longDescription, 
      thumbnail,
      githubLink, 
      deploymentLink, 
      media,
      synopsis, 
      projectReport, 
      requiredTechStack, 
      requiredSkillsGrouped, 
      lookingForRoles, 
      experienceRequired 
    } = req.body

    const project = await ProjectService.updateProject(projectId, req.userId!, {
      description,
      longDescription,
      thumbnail,
      githubLink,
      deploymentLink,
      media,
      synopsis,
      projectReport,
      requiredTechStack,
      requiredSkillsGrouped,
      lookingForRoles,
      experienceRequired,
    })

    res.json({
      message: 'Project updated successfully',
      project,
    })
  }

  async reopenProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.reopenProject(projectId, req.userId!)

    res.json({
      message: 'Project reopened successfully',
      project: {
        _id: project._id,
        status: project.status,
      },
    })
  }

  async updateMemberRole(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { userId, role } = req.body

    const project = await ProjectService.updateMemberRole(projectId, userId, req.userId!, role)

    res.json({
      message: 'Member role updated successfully',
      project: {
        _id: project._id,
        memberRoles: project.memberRoles,
      },
    })
  }

  async rateProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { rating } = req.body

    const project = await ProjectService.rateProject(projectId, req.userId!, rating)

    res.json({
      message: 'Project rated successfully',
      project: {
        _id: project._id,
        averageRating: project.averageRating,
        totalRatings: project.totalRatings,
      },
    })
  }

  async getTrendingProjects(req: AuthRequest, res: Response) {
    const { limit = 3 } = req.query
    const projects = await ProjectService.getTrendingProjects(Number(limit))

    res.json({
      message: 'Trending projects retrieved',
      count: projects.length,
      projects: projects.map((project: any) => ({
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        thumbnail: project.thumbnail,
        requiredTechStack: project.requiredTechStack,
        status: project.status,
        members: project.members,
        averageRating: project.averageRating,
        totalRatings: project.totalRatings,
        deploymentLink: project.deploymentLink,
        githubLink: project.githubLink,
        media: project.media,
        requiredSkillsGrouped: project.requiredSkillsGrouped,
        lookingForRoles: project.lookingForRoles,
        experienceRequired: project.experienceRequired,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      }))
    })
  }

  async addComment(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { content } = req.body

    const project = await ProjectService.addComment(projectId, req.userId!, content)

    res.json({
      message: 'Comment added successfully',
      project: {
        _id: project._id,
        comments: project.comments,
      },
    })
  }
   async updateComment(req: AuthRequest, res: Response) {
    const { projectId, commentId } = req.params
    const { content } = req.body
     const project = await ProjectService.updateComment(projectId, commentId, req.userId!, content)

    res.json({
      message: 'Comment updated successfully',
     project: {
        _id: project._id,
        comments: project.comments,
      },
    })
  }

   async deleteComment(req: AuthRequest, res: Response) {
    const { projectId, commentId } = req.params

    const project = await ProjectService.deleteComment(projectId, commentId, req.userId!)

     res.json({
       message: 'Comment deleted successfully',
       project: {
         _id: project._id,
         comments: project.comments,
       },
     })
   }
 }

export default new ProjectController()
