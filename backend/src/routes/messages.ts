import { Router } from 'express'
import MessageController from '../controllers/MessageController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()

router.post(
  '/:projectId',
  authenticate,
  asyncHandler((req, res) => MessageController.sendMessage(req, res)),
)
router.get(
  '/:projectId',
  authenticate,
  asyncHandler((req, res) => MessageController.getProjectMessages(req, res)),
)
router.delete(
  '/:messageId',
  authenticate,
  asyncHandler((req, res) => MessageController.deleteMessage(req, res)),
)

export default router
