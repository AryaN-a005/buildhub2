import { Router } from 'express'
import MatchingController from '../controllers/MatchingController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()

router.get(
  '/developers/:projectId',
  authenticate,
  asyncHandler((req, res) => MatchingController.getSuggestedDevelopers(req, res))
)

router.get(
  '/projects',
  authenticate,
  asyncHandler((req, res) => MatchingController.getSuggestedProjects(req, res))
)

export default router
