import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import MatchingService from '../services/MatchingService'
import UserService from '../services/UserService'
import ProjectService from '../services/ProjectService'
import User from '../models/User'
import Project from '../models/Project'

export class MatchingController {
  async getSuggestedDevelopers(req: AuthRequest, res: Response) {
    const { projectId } = req.params

    const project = await ProjectService.getProjectById(projectId)
    // Get users who are not already members or owners
    const users = await User.find({
      _id: { $nin: project.members },
      profileComplete: true,
    })

    const suggestions = MatchingService.suggestDevelopersForProject(users, project)

    res.json({
      message: 'Suggested developers retrieved',
      count: suggestions.length,
      suggestions,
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

    res.json({
      message: 'Suggested projects retrieved',
      count: suggestions.length,
      suggestions,
    })
  }
}

export default new MatchingController()
