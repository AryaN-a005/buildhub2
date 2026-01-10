import { z } from 'zod'

const objectIdRegex = /^[0-9a-fA-F]{24}$/

export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).trim().optional(),
    content: z.string().min(1).max(5000).trim(),
    type: z.enum(['POST', 'QUESTION', 'NEWS', 'UPDATE']).default('POST'),
    tags: z.array(z.string().min(1).max(50)).max(10).optional(),
    images: z.array(z.string().url('Invalid image URL')).max(4).optional(),
  }),
})

export const getPostSchema = z.object({
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID'),
  }),
})

export const getUserPostsSchema = z.object({
  params: z.object({
    userId: z.string().regex(objectIdRegex, 'Invalid user ID'),
  }),
})

export const getAllPostsSchema = z.object({
  query: z.object({
    type: z.enum(['POST', 'QUESTION', 'NEWS', 'UPDATE']).optional(),
    tags: z.union([z.string(), z.array(z.string())]).optional(),
    limit: z.string().regex(/^\d+$/).optional().transform(Number),
    skip: z.string().regex(/^\d+$/).optional().transform(Number),
  }),
})

export const likePostSchema = z.object({
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID'),
  }),
})

export const addCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(1000).trim(),
  }),
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID'),
  }),
})

export const deletePostSchema = z.object({
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID'),
  }),
})
