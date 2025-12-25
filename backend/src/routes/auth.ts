import { Router } from 'express'
import AuthController from '../controllers/AuthController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()

router.post('/register', asyncHandler((req, res) => AuthController.register(req, res)))
router.post('/login', asyncHandler((req, res) => AuthController.login(req, res)))
router.post('/refresh', asyncHandler((req, res) => AuthController.refreshToken(req, res)))
router.post('/logout', authenticate, asyncHandler((req, res) => AuthController.logout(req, res)))
router.get('/profile', authenticate, asyncHandler((req, res) => AuthController.getProfile(req, res)))
router.put('/password', authenticate, asyncHandler((req, res) => AuthController.changePassword(req, res)))

export default router
