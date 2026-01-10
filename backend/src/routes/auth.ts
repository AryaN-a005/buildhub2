import { Router } from 'express'
import AuthController from '../controllers/AuthController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { registerSchema, loginSchema, changePasswordSchema } from '../validations/auth.validation'

const router = Router()

router.post('/register', validate(registerSchema), asyncHandler((req, res) => AuthController.register(req, res)))
router.post('/login', validate(loginSchema), asyncHandler((req, res) => AuthController.login(req, res)))
router.post('/refresh', asyncHandler((req, res) => AuthController.refreshToken(req, res)))
router.post('/logout', authenticate, asyncHandler((req, res) => AuthController.logout(req, res)))
router.get('/profile', authenticate, asyncHandler((req, res) => AuthController.getProfile(req, res)))
router.put('/password', authenticate, validate(changePasswordSchema), asyncHandler((req, res) => AuthController.changePassword(req, res)))

export default router
