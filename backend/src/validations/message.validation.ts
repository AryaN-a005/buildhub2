import { z } from 'zod'

const objectIdRegex = /^[0-9a-fA-F]{24}$/

export const sendMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(2000).trim(),
  }),
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
})

export const getProjectMessagesSchema = z.object({
  params: z.object({
    projectId: z.string().regex(objectIdRegex, 'Invalid project ID'),
  }),
  query: z.object({
    limit: z.string().regex(/^\d+$/).optional().transform(Number),
    skip: z.string().regex(/^\d+$/).optional().transform(Number),
  }),
})

export const deleteMessageSchema = z.object({
  params: z.object({
    messageId: z.string().regex(objectIdRegex, 'Invalid message ID'),
  }),
})
