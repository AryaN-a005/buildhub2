import { IUser } from '../models/User'
import { IProject } from '../models/Project'

export interface MatchScore {
  userId: string
  username: string
  avatar?: string
  headline?: string
  score: number
  matchedSkills: string[]
  matchPercentage: number
  thumbnail?: string
  description?: string
}

export class MatchingService {
  calculateMatchScore(user: IUser, project: IProject): MatchScore {
    let score = 0
    const matchedSkills: Set<string> = new Set()

    if (!project.requiredSkillsGrouped) {
      return {
        userId: user._id.toString(),
        username: user.username,
        avatar: user.avatar,
        headline: user.headline,
        score: 0,
        matchedSkills: [],
        matchPercentage: 0,
      }
    }

    const requiredSkills = project.requiredSkillsGrouped
    const userSkills = user.groupedSkills || {}

    if (requiredSkills.frontend && userSkills.frontend) {
      requiredSkills.frontend.forEach((skill) => {
        if (userSkills.frontend?.includes(skill)) {
          score += 2
          matchedSkills.add(skill)
        }
      })
    }

    if (requiredSkills.backend && userSkills.backend) {
      requiredSkills.backend.forEach((skill) => {
        if (userSkills.backend?.includes(skill)) {
          score += 2
          matchedSkills.add(skill)
        }
      })
    }

    if (requiredSkills.cloud && userSkills.cloud) {
      requiredSkills.cloud.forEach((skill) => {
        if (userSkills.cloud?.includes(skill)) {
          score += 2
          matchedSkills.add(skill)
        }
      })
    }

    if (user.newAvailability === 'open') {
      score += 1
    }

    const experienceWeights: Record<string, number> = {
      beginner: 1,
      intermediate: 2,
      advanced: 3,
      expert: 4,
    }

    if (project.experienceRequired && project.experienceRequired !== 'any') {
      const userExpLevel = experienceWeights[user.experienceLevel || 'beginner'] || 1
      const projectExpLevel = experienceWeights[project.experienceRequired] || 1

      if (userExpLevel >= projectExpLevel) {
        score += 1
      }
    }

    const totalPossibleScore = this.calculateMaxScore(project)
    const matchPercentage =
      totalPossibleScore > 0 ? Math.round((score / totalPossibleScore) * 100) : 0

    return {
      userId: user._id.toString(),
      username: user.username,
      avatar: user.avatar,
      headline: user.headline,
      score,
      matchedSkills: Array.from(matchedSkills),
      matchPercentage: Math.min(100, matchPercentage),
    }
  }

  private calculateMaxScore(project: IProject): number {
    let maxScore = 0

    if (project.requiredSkillsGrouped) {
      const skillCount =
        (project.requiredSkillsGrouped.frontend?.length || 0) +
        (project.requiredSkillsGrouped.backend?.length || 0) +
        (project.requiredSkillsGrouped.cloud?.length || 0)

      maxScore += skillCount * 2
    }

    maxScore += 1

    if (project.experienceRequired && project.experienceRequired !== 'any') {
      maxScore += 1
    }

    return maxScore > 0 ? maxScore : 1
  }

  suggestDevelopersForProject(users: IUser[], project: IProject): MatchScore[] {
    const matches = users.map((user) => this.calculateMatchScore(user, project))

    return matches.sort((a, b) => b.matchPercentage - a.matchPercentage)
  }

  suggestProjectsForUser(user: IUser, projects: IProject[]): MatchScore[] {
    const matches = projects.map((project) => {
      const score = this.calculateMatchScore(user, project)
      return {
        ...score,
        userId: project._id.toString(),
        username: project.title,
        thumbnail: project.thumbnail,
        description: project.description,
      } as MatchScore
    })

    return matches.sort((a, b) => b.matchPercentage - a.matchPercentage)
  }
}

export default new MatchingService()
