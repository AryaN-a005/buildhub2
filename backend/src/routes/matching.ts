import { Router } from 'express'
import MatchingController from '../controllers/MatchingController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validateObjectId } from '../middleware/validate'

const router = Router()

router.get(
  '/developers/:projectId',
  authenticate,
  validateObjectId('projectId'),
  asyncHandler(MatchingController.getSuggestedDevelopers.bind(MatchingController))
)

router.get(
  '/projects',
  authenticate,
  asyncHandler(MatchingController.getSuggestedProjects.bind(MatchingController))
)

export default router
