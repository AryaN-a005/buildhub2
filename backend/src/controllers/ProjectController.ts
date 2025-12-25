import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import ProjectService from '../services/ProjectService'

export class ProjectController {
  async createProject(req: AuthRequest, res: Response) {
    const { title, description, longDescription, requiredTechStack, synopsis, projectReport } = req.body

    const project = await ProjectService.createProject(
      req.userId!,
      title,
      description,
      longDescription || '',
      requiredTechStack || [],
      synopsis,
      projectReport
    )

    res.status(201).json({
      project: {
        _id: project._id.toString(),
        title: project.title,
        description: project.description,
        longDescription: project.longDescription,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        members: project.members,
        requiredTechStack: project.requiredTechStack,
        status: project.status,
        joinRequests: project.joinRequests,
      },
    })
  }

  async getProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.getProjectById(projectId)

    res.json({
      _id: project._id.toString(),
      title: project.title,
      description: project.description,
      longDescription: project.longDescription,
      synopsis: project.synopsis,
      projectReport: project.projectReport,
      owner: project.owner,
      members: project.members,
      requiredTechStack: project.requiredTechStack,
      status: project.status,
      joinRequests: project.joinRequests,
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
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        requiredTechStack: project.requiredTechStack,
        status: project.status,
        members: project.members,
        joinRequests: project.joinRequests,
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
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        status: project.status,
        members: project.members,
        requiredTechStack: project.requiredTechStack,
        joinRequests: project.joinRequests,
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
        synopsis: project.synopsis,
        projectReport: project.projectReport,
        owner: project.owner,
        status: project.status,
        members: project.members,
        requiredTechStack: project.requiredTechStack,
        joinRequests: project.joinRequests,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      }))
    })
  }

  async completeProject(req: AuthRequest, res: Response) {
    const { projectId } = req.params
    const { deploymentLink, media, synopsis, projectReport } = req.body

    const project = await ProjectService.completeProject(
      projectId,
      req.userId!,
      deploymentLink,
      media,
      synopsis,
      projectReport,
    )

    res.json({
      message: 'Project marked as complete',
      project: {
        _id: project._id,
        status: project.status,
        deploymentLink: project.deploymentLink,
        media: project.media,
        synopsis: project.synopsis,
        projectReport: project.projectReport,
      },
    })
  }
}

export default new ProjectController()
