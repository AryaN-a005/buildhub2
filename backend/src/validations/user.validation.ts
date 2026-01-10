import { z } from 'zod'

const usernameRegex = /^[a-zA-Z0-9_-]+$/

export const updateProfileSchema = z.object({
  body: z.object({
    bio: z.string().max(500).optional(),
    headline: z.string().max(200).optional(),
    location: z.string().max(100).optional(),
    avatar: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
    skills: z.array(z.string().min(1).max(100)).max(50).optional(),
    experienceLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
    newAvailability: z.enum(['open', 'busy']).optional(),
    socialLinks: z.object({
      github: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
      linkedin: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
      twitter: z.string().url('Invalid Twitter URL').optional().or(z.literal('')),
      portfolio: z.string().url('Invalid portfolio URL').optional().or(z.literal('')),
    }).optional(),
    groupedSkills: z.object({
      frontend: z.array(z.string()).optional(),
      backend: z.array(z.string()).optional(),
      cloud: z.array(z.string()).optional(),
    }).optional(),
  }),
})

export const getPublicProfileSchema = z.object({
  params: z.object({
    username: z.string().min(1).regex(usernameRegex, 'Invalid username format'),
  }),
})

export const searchByTechStackSchema = z.object({
  query: z.object({
    techStack: z.string().optional(),
    limit: z.string().regex(/^\d+$/).optional().transform(Number),
    skip: z.string().regex(/^\d+$/).optional().transform(Number),
  }),
})

export const getAvailableUsersSchema = z.object({
  query: z.object({
    limit: z.string().regex(/^\d+$/).optional().transform(Number),
    skip: z.string().regex(/^\d+$/).optional().transform(Number),
  }),
})
