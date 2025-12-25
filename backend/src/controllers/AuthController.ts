import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import AuthService from '../services/AuthService'
import { setRefreshTokenCookie, clearRefreshTokenCookie } from '../utils/jwt'

export class AuthController {
  async register(req: AuthRequest, res: Response) {
    const { username, email, password } = req.body || {}

    const { user, accessToken, refreshToken } = await AuthService.register(username, email, password)

    setRefreshTokenCookie(res, refreshToken)

    res.status(201).json({
      accessToken,
      user: {
        _id: user._id.toString(),
        username: user.username,
        email: user.email,
        profileComplete: user.profileComplete,
      },
    })
  }

  async login(req: AuthRequest, res: Response) {
    const { email, password } = req.body

    const { user, accessToken, refreshToken } = await AuthService.login(email, password)

    setRefreshTokenCookie(res, refreshToken)

    res.json({
      accessToken,
      user: {
        _id: user._id.toString(),
        username: user.username,
        email: user.email,
        profileComplete: user.profileComplete,
        avatar: user.avatar,
        bio: user.bio,
        skills: user.skills,
        experienceLevel: user.experienceLevel,
        socialLinks: user.socialLinks,
      },
    })
  }

  async refreshToken(req: AuthRequest, res: Response): Promise<void> {
    const refreshToken = req.cookies?.refreshToken
    if (!refreshToken) {
      res.status(401).json({ message: 'Refresh token not found' })
      return
    }

    const newAccessToken = await AuthService.refreshAccessToken(refreshToken)

    res.json({
      message: 'Token refreshed',
      accessToken: newAccessToken,
    })
  }

  async logout(_req: AuthRequest, res: Response): Promise<void> {
    clearRefreshTokenCookie(res)
    res.json({ message: 'Logout successful' })
  }

  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const user = await AuthService.getUserById(req.userId!)

    res.json({
      _id: user?._id?.toString(),
      username: user?.username,
      email: user?.email,
      profileComplete: user?.profileComplete,
    })
  }

  async changePassword(req: AuthRequest, res: Response): Promise<void> {
    const { currentPassword, newPassword } = req.body
    
    if (!currentPassword || !newPassword) {
      res.status(400).json({ message: 'Current and new password are required' })
      return
    }

    if (newPassword.length < 6) {
      res.status(400).json({ message: 'New password must be at least 6 characters long' })
      return
    }

    await AuthService.changePassword(req.userId!, currentPassword, newPassword)
    res.json({ message: 'Password updated successfully' })
  }
}

export default new AuthController()
