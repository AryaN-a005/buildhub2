import { z } from 'zod'

const objectIdRegex = /^[0-9a-fA-F]{24}$/

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(100).trim(),
    description: z.string().min(10).max(1000).trim(),
    longDescription: z.string().max(5000).optional(),
    thumbnail: z.string().url('Invalid thumbnail URL').optional().or(z.literal('')),
    thumbnailPublicId: z.string().optional().or(z.literal('')),
    requiredTechStack: z.array(z.string()).min(1),
    synopsis: z.string().optional().or(z.literal('')),
    synopsisPublicId: z.string().optional().or(z.literal('')),
    requiredSkillsGrouped: z.object({
      frontend: z.array(z.string()).optional(),
      backend: z.array(z.string()).optional(),
      cloud: z.array(z.string()).optional(),
    }).optional(),
    lookingForRoles: z.array(z.string()).optional(),
    experienceRequired: z.enum(['any', 'intermediate', 'advanced']).optional(),
  }),
})

export const updateProjectSchema = z.object({
  body: z.object({
    description: z.string().min(10).max(1000).optional(),
    longDescription: z.string().max(5000).optional(),
    thumbnail: z.string().url('Invalid thumbnail URL').optional().or(z.literal('')),
    thumbnailPublicId: z.string().optional().or(z.literal('')),
    githubLink: z.string().url().optional().or(z.literal('')),
    deploymentLink: z.string().url().optional().or(z.literal('')),
    media: z.array(z.string()).max(4, 'Maximum 4 images allowed').optional(),
    mediaPublicIds: z.array(z.string()).max(4).optional(),
    synopsis: z.string().optional().or(z.literal('')),
    synopsisPublicId: z.string().optional().or(z.literal('')),
    projectReport: z.string().optional().or(z.literal('')),
    projectReportPublicId: z.string().optional().or(z.literal('')),
    requiredTechStack: z.array(z.string()).optional(),
    requiredSkillsGrouped: z.object({
      frontend: z.array(z.string()).optional(),
      backend: z.array(z.string()).optional(),
      cloud: z.array(z.string()).optional(),
    }).optional(),
    lookingForRoles: z.array(z.string()).optional(),
    experienceRequired: z.enum(['any', 'intermediate', 'advanced']).optional(),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const completeProjectSchema = z.object({
  body: z.object({
    deploymentLink: z.string().url().optional().or(z.literal('')),
    githubLink: z.string().url().optional().or(z.literal('')),
    media: z.array(z.string()).min(1, 'Please add at least one image').max(4, 'Maximum 4 images allowed'),
    mediaPublicIds: z.array(z.string()).min(1).max(4).optional(),
    thumbnail: z.string().url('Invalid thumbnail URL').optional().or(z.literal('')),
    thumbnailPublicId: z.string().optional().or(z.literal('')),
    synopsis: z.string().optional().or(z.literal('')),
    synopsisPublicId: z.string().optional().or(z.literal('')),
    projectReport: z.string().optional().or(z.literal('')),
    projectReportPublicId: z.string().optional().or(z.literal('')),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const commentSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(1000).trim(),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
    commentId: z.string().regex(objectIdRegex, 'Invalid comment ID').optional(),
  }),
})

export const rateProjectSchema = z.object({
  body: z.object({
    rating: z.number().min(1).max(5),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const joinProjectSchema = z.object({
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const approveRequestSchema = z.object({
  body: z.object({
    userId: z.string().regex(objectIdRegex, 'Invalid user ID'),
    action: z.enum(['approve', 'reject']),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const updateRoleSchema = z.object({
  body: z.object({
    userId: z.string().regex(objectIdRegex, 'Invalid user ID'),
    role: z.string().min(1).max(50),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})
