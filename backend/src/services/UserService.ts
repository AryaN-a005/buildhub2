import User, { IUser } from '../models/User'
import { AppError } from '../middleware/errorHandler'

export class UserService {
  async getProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId)
    if (!user) {
      throw new AppError(404, 'User not found')
    }
    return user
  }

  async updateProfile(
    userId: string,
    updates: Partial<{
      bio: string
      location: string
      skills: string[]
      groupedSkills?: {
        frontend?: string[]
        backend?: string[]
        cloud?: string[]
        other?: string[]
      }
      experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert'
      socialLinks: {
        github?: string
        linkedin?: string
        twitter?: string
        portfolio?: string
      }
      profileComplete: boolean
      name: string
      techStack: string[]
      interests: string[]
      availability: 'OPEN' | 'BUSY'
      headline?: string
      newAvailability?: 'open' | 'busy' | 'not_open'
      publicProfile?: boolean
    }>,
  ): Promise<IUser> {
    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    })
    if (!user) {
      throw new AppError(404, 'User not found')
    }
    return user
  }

  async searchByTechStack(techStack: string[], limit: number = 20): Promise<IUser[]> {
    return User.find({
      techStack: { $in: techStack },
    })
      .limit(limit)
      .select('-password')
  }

  async searchAvailableUsers(limit: number = 20): Promise<IUser[]> {
    return User.find({ availability: 'OPEN' })
      .limit(limit)
      .select('-password')
  }

  async getPublicProfile(username: string): Promise<IUser | null> {
    return User.findOne({ username })
      .select('-password -email')
  }

  async getUserByUsername(username: string): Promise<IUser | null> {
    return User.findOne({ username })
      .select('-password')
  }
}

export default new UserService()
