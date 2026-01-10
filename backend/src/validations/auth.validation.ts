import { z } from 'zod'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordMinLength = 6

export const registerSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(30).trim().regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),
    email: z.string().email('Invalid email address').regex(emailRegex, 'Invalid email format'),
    password: z.string().min(passwordMinLength).max(128),
  }),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address').regex(emailRegex, 'Invalid email format'),
    password: z.string().min(1, 'Password is required'),
  }),
})

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(passwordMinLength).max(128, 'Password too long'),
  }),
})
