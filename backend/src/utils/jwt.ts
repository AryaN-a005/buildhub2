import jwt from 'jsonwebtoken'
import { Response } from 'express'

export interface TokenPayload {
  userId: string
  email: string
}

export const generateAccessToken = (payload: TokenPayload): string => {
  const secret: string = process.env.JWT_SECRET || 'secret'
  return jwt.sign(payload, secret, { expiresIn: (process.env.JWT_EXPIRE || '15m') as jwt.SignOptions['expiresIn'] })
}

export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret: string = process.env.JWT_REFRESH_SECRET || 'refresh-secret'
  return jwt.sign(payload, secret, { expiresIn: (process.env.JWT_REFRESH_EXPIRE || '7d') as jwt.SignOptions['expiresIn'] })
}

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, process.env.JWT_SECRET || 'secret') as TokenPayload
}

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'refresh-secret') as TokenPayload
}

export const setRefreshTokenCookie = (res: Response, token: string) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export const clearRefreshTokenCookie = (res: Response) => {
  res.clearCookie('refreshToken')
}
