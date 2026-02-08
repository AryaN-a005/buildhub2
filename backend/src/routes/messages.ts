import { Router } from 'express'
import MessageController from '../controllers/MessageController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate, validateObjectId } from '../middleware/validate'
import { sendMessageSchema, getProjectMessagesSchema, deleteMessageSchema } from '../validations/message.validation'

const router = Router()

router.post(
  '/:projectId',
  authenticate,
  validateObjectId('projectId'),
  validate(sendMessageSchema),
  asyncHandler((req, res) => MessageController.sendMessage(req, res)),
)
router.get(
  '/:projectId',
  authenticate,
  validateObjectId('projectId'),
  validate(getProjectMessagesSchema),
  asyncHandler((req, res) => MessageController.getProjectMessages(req, res)),
)
router.delete(
  '/:messageId',
  authenticate,
  validateObjectId('messageId'),
  validate(deleteMessageSchema),
  asyncHandler((req, res) => MessageController.deleteMessage(req, res)),
)

export default router
