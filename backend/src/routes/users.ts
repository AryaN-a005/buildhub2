import { Router } from 'express'
import UserController from '../controllers/UserController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { updateProfileSchema, getPublicProfileSchema, searchByTechStackSchema, getAvailableUsersSchema } from '../validations/user.validation'

const router = Router()

router.get('/me', authenticate, asyncHandler((req, res) => UserController.getProfile(req, res)))
router.get('/profile', authenticate, asyncHandler((req, res) => UserController.getProfile(req, res)))
router.put(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  asyncHandler((req, res) => UserController.updateProfile(req, res)),
)
router.get(
  '/search/techstack',
  authenticate,
  validate(searchByTechStackSchema),
  asyncHandler((req, res) => UserController.searchByTechStack(req, res)),
)
router.get(
  '/search/available',
  validate(getAvailableUsersSchema),
  asyncHandler((req, res) => UserController.getAvailableUsers(req, res)),
)
router.get(
  '/:username',
  validate(getPublicProfileSchema),
  asyncHandler((req, res) => UserController.getPublicProfile(req, res)),
)

export default router
