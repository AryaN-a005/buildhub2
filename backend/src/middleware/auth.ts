import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'
import User from '../models/User'

export interface AuthRequest extends Request {
  userId?: string
  userEmail?: string
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Missing or invalid authorization header' })
      return
    }

    const token = authHeader.slice(7)
    const payload = verifyAccessToken(token)
    
    // Check if user still exists in database (important after db:clean)
    const userExists = await User.exists({ _id: payload.userId })
    if (!userExists) {
      res.status(401).json({ message: 'User no longer exists' })
      return
    }

    req.userId = payload.userId
    req.userEmail = payload.email
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7)
      const payload = verifyAccessToken(token)
      
      const userExists = await User.exists({ _id: payload.userId })
      if (userExists) {
        req.userId = payload.userId
        req.userEmail = payload.email
      }
    }
    next()
  } catch {
    next()
  }
}
