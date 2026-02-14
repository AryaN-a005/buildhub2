import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import UserService from '../services/UserService'

export class UserController {
  async getProfile(req: AuthRequest, res: Response) {
    const user = await UserService.getProfile(req.userId!)

    res.json({
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      location: user.location,
      skills: user.skills,
      experienceLevel: user.experienceLevel,
      profileComplete: user.profileComplete,
      socialLinks: user.socialLinks,
      availability: user.availability,
    })
  }

  async updateProfile(req: AuthRequest, res: Response) {
    const { bio, location, skills, experienceLevel, socialLinks, avatar, availability } = req.body

    const updates: Record<string, unknown> = {}
    if (bio !== undefined) {
      updates.bio = bio
      updates.headline = bio.substring(0, 100)
    }
    if (location !== undefined) updates.location = location
    if (skills !== undefined) {
      updates.skills = skills
      updates.techStack = skills
    }
    if (experienceLevel !== undefined) updates.experienceLevel = experienceLevel
    if (socialLinks !== undefined) updates.socialLinks = socialLinks
    if (avatar !== undefined) updates.avatar = avatar
    if (availability !== undefined) updates.availability = availability
    updates.profileComplete = true

    const user = await UserService.updateProfile(req.userId!, updates)

    res.json({
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      headline: user.headline,
      location: user.location,
      skills: user.skills,
      experienceLevel: user.experienceLevel,
      socialLinks: user.socialLinks,
      availability: user.availability,
      profileComplete: user.profileComplete,
    })
  }

  async searchByTechStack(req: AuthRequest, res: Response) {
    const { techStack, limit = 20, skip = 0 } = req.query

    const techStackArray = Array.isArray(techStack)
      ? (techStack as string[])
      : techStack
        ? [techStack as string]
        : []

    const users = await UserService.searchByTechStack(techStackArray, Number(limit), Number(skip))

    res.json({
      message: 'Users found',
      count: users.length,
      users: users.map((user) => ({
        _id: user._id,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        headline: user.headline,
        skills: user.skills,
        experienceLevel: user.experienceLevel,
        availability: user.availability,
        socialLinks: user.socialLinks,
      })),
    })
  }

  async getAvailableUsers(req: AuthRequest, res: Response) {
    const { limit = 20, skip = 0 } = req.query

    const users = await UserService.searchAvailableUsers(Number(limit), Number(skip))

    res.json({
      message: 'Available users found',
      count: users.length,
      users: users.map((user) => ({
        _id: user._id,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        headline: user.headline,
        skills: user.skills,
        experienceLevel: user.experienceLevel,
        availability: user.availability,
        socialLinks: user.socialLinks,
      })),
    })
  }

  async getPublicProfile(req: Request, res: Response) {
    const { username } = req.params
    const user = await UserService.getPublicProfile(username)

    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }

    res.json({
      _id: user._id.toString(),
      username: user.username,
      avatar: user.avatar,
      bio: user.bio,
      location: user.location,
      headline: user.headline,
      skills: user.skills,
      groupedSkills: user.groupedSkills,
      experienceLevel: user.experienceLevel,
      newAvailability: user.newAvailability,
      availability: user.availability,
      publicProfile: user.publicProfile,
      socialLinks: user.socialLinks,
      createdAt: user.createdAt,
    })
  }
}

export default new UserController()
