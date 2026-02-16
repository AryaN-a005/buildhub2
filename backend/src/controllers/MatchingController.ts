import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import MatchingService from '../services/MatchingService'
import UserService from '../services/UserService'
import ProjectService from '../services/ProjectService'
import User, { IUser } from '../models/User'
import Project from '../models/Project'

export class MatchingController {
  async getSuggestedDevelopers(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.getProjectById(projectId)
    
    const isOwner = project.owner && (typeof project.owner === 'string' 
      ? project.owner === req.userId 
      : (project.owner as any as IUser)._id?.toString() === req.userId)

    if (!isOwner) {
      res.status(403).json({ message: 'Only project owner can get developer suggestions' })
      return
    }

    // Get users who are not already members or owners
    const users = await User.find({
      _id: { $nin: (project.members as any).map((m: any) => m._id || m) },
      profileComplete: true,
    })

    const suggestions = MatchingService.suggestDevelopersForProject(users, project)
    const limit = Number(req.query.limit) || 10
    const skip = Number(req.query.skip) || 0
    const paginatedSuggestions = suggestions.slice(skip, skip + limit)

    res.json({
      message: 'Suggested developers retrieved',
      count: suggestions.length,
      suggestions: paginatedSuggestions,
    })
  }

  async getSuggestedProjects(req: AuthRequest, res: Response) {
    const user = await UserService.getProfile(req.userId!)
    
    // Get open projects where user is not a member
    const projects = await Project.find({
      status: 'OPEN',
      members: { $ne: req.userId },
    })

    const suggestions = MatchingService.suggestProjectsForUser(user, projects)
    const limit = Number(req.query.limit) || 10
    const skip = Number(req.query.skip) || 0
    const paginatedSuggestions = suggestions.slice(skip, skip + limit)

    res.json({
      message: 'Suggested projects retrieved',
      count: suggestions.length,
      suggestions: paginatedSuggestions,
    })
  }
}

export default new MatchingController()
