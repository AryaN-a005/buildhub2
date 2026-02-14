import User, { IUser } from '../models/User'
import Post from '../models/Post'
import Comment from '../models/Comment'
import { AppError } from '../utils/errors'
import { deleteFromCloudinary } from '../middleware/upload'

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
      avatar: string
      avatarPublicId: string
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
    const user = await User.findById(userId)
    if (!user) {
      throw new AppError(404, 'User not found')
    }

    // Cleanup old Cloudinary avatar if it's being replaced
    if (updates.avatarPublicId && user.avatarPublicId && updates.avatarPublicId !== user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId)
    }

    // Handle avatar removal
    if (updates.avatar === '' && user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId)
      updates.avatarPublicId = ''
    }

    Object.assign(user, updates)
    await user.save()

    return user
  }

  async searchByTechStack(techStack: string[], limit: number = 20, skip: number = 0): Promise<IUser[]> {
    return User.find({
      techStack: { $in: techStack },
    })
      .skip(skip)
      .limit(limit)
      .select('-password')
  }

  async searchAvailableUsers(limit: number = 20, skip: number = 0): Promise<IUser[]> {
    return User.find({ availability: 'OPEN' })
      .skip(skip)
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

  async deleteUser(userId: string): Promise<void> {
    const user = await User.findById(userId)
    if (!user) {
      throw new AppError(404, 'User not found')
    }

    // Cleanup Cloudinary avatar
    if (user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId)
    }

    // Delete user's posts and their images from Cloudinary
    const userPosts = await Post.find({ userId })
    for (const post of userPosts) {
      if (post.imagePublicIds && post.imagePublicIds.length > 0) {
        for (const id of post.imagePublicIds) {
          await deleteFromCloudinary(id)
        }
      }
    }
    await Post.deleteMany({ userId })

    // Delete user's comments
    await Comment.deleteMany({ userId })

    await User.findByIdAndDelete(userId)
  }
}

export default new UserService()
