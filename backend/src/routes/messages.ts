import { Router } from 'express'
import MessageController from '../controllers/MessageController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { sendMessageSchema, getProjectMessagesSchema, deleteMessageSchema } from '../validations/message.validation'

const router = Router()

router.post(
  '/:projectId',
  authenticate,
  validate(sendMessageSchema),
  asyncHandler((req, res) => MessageController.sendMessage(req, res)),
)
router.get(
  '/:projectId',
  authenticate,
  validate(getProjectMessagesSchema),
  asyncHandler((req, res) => MessageController.getProjectMessages(req, res)),
)
router.delete(
  '/:messageId',
  authenticate,
  validate(deleteMessageSchema),
  asyncHandler((req, res) => MessageController.deleteMessage(req, res)),
)

export default router
