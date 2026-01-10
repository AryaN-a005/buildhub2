import User, { IUser } from '../models/User'
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
} from '../utils/jwt'
import { AppError } from '../middleware/errorHandler'

export class AuthService {
  async register(
    username: string,
    email: string,
    password: string
  ): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const existingUser = await User.findOne({ $or: [{ email }, { username }] })
    if (existingUser) {
      throw new AppError(400, 'User already exists with this email or username')
    }

    const user = new User({
      username,
      email,
      password,
      profileComplete: false,
    })

    await user.save()

    const payload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
    }

    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)

    user.password = undefined as unknown as string
    return { user, accessToken, refreshToken }
  }

  async login(email: string, password: string): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      throw new AppError(401, 'Invalid email or password')
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password')
    }

    const payload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
    }

    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)

    user.password = undefined as unknown as string
    return { user, accessToken, refreshToken }
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    const payload = verifyRefreshToken(refreshToken)
    // Only pass the required fields to generate a new token
    return generateAccessToken({
      userId: payload.userId,
      email: payload.email,
    })
  }

  async getUserById(userId: string): Promise<IUser | null> {
    return User.findById(userId)
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findById(userId).select('+password')
    if (!user) {
      throw new AppError(404, 'User not found')
    }

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      throw new AppError(401, 'Invalid current password')
    }

    user.password = newPassword
    await user.save()
  }
}

export default new AuthService()
