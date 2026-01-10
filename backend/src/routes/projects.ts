import { Router } from 'express'
import ProjectController from '../controllers/ProjectController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

// Project routes
const router = Router()

router.post('/', authenticate, asyncHandler((req, res) => ProjectController.createProject(req, res)))
router.get('/', asyncHandler((req, res) => ProjectController.getAllProjects(req, res)))
router.get('/my-projects', authenticate, asyncHandler((req, res) => ProjectController.getUserProjects(req, res)))
router.get('/user/:userId', asyncHandler((req, res) => ProjectController.getPublicUserProjects(req, res)))

router.post(
  '/:projectId/join',
  authenticate,
  asyncHandler((req, res) => ProjectController.requestToJoin(req, res)),
)
router.post(
  '/:projectId/accept-request',
  authenticate,
  asyncHandler((req, res) => ProjectController.acceptJoinRequest(req, res)),
)
router.post(
  '/:projectId/reject-request',
  authenticate,
  asyncHandler((req, res) => ProjectController.rejectJoinRequest(req, res)),
)
router.post(
  '/:projectId/leave',
  authenticate,
  asyncHandler((req, res) => ProjectController.leaveProject(req, res)),
)
router.post(
  '/:projectId/remove-member',
  authenticate,
  asyncHandler((req, res) => ProjectController.removeMember(req, res)),
)
router.post(
  '/:projectId/complete',
  authenticate,
  asyncHandler((req, res) => ProjectController.completeProject(req, res)),
)
router.post(
  '/:projectId/reopen',
  authenticate,
  asyncHandler((req, res) => ProjectController.reopenProject(req, res)),
)
router.post(
  '/:projectId/update-role',
  authenticate,
  asyncHandler((req, res) => ProjectController.updateMemberRole(req, res)),
)

router.post(
  '/:projectId/rate',
  authenticate,
  asyncHandler((req, res) => ProjectController.rateProject(req, res)),
)

router.post(
  '/:projectId/comment',
  authenticate,
  asyncHandler((req, res) => ProjectController.addComment(req, res)),
)

router.get(
  '/trending',
  asyncHandler((req, res) => ProjectController.getTrendingProjects(req, res)),
)

router.put(
  '/:projectId',
  authenticate,
  asyncHandler((req, res) => ProjectController.updateProject(req, res)),
)

router.get('/:projectId', asyncHandler((req, res) => ProjectController.getProject(req, res)))

export default router
