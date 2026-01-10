import { Router } from 'express'
import ProjectController from '../controllers/ProjectController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { 
  createProjectSchema, 
  updateProjectSchema, 
  commentSchema, 
  rateProjectSchema,
  joinProjectSchema,
  approveRequestSchema,
  updateRoleSchema,
} from '../validations/project.validation'

// Project routes
const router = Router()

router.post(
  '/', 
  authenticate, 
  validate(createProjectSchema),
  asyncHandler((req, res) => ProjectController.createProject(req, res))
)
router.get('/', asyncHandler((req, res) => ProjectController.getAllProjects(req, res)))
router.get('/my-projects', authenticate, asyncHandler((req, res) => ProjectController.getUserProjects(req, res)))
router.get('/user/:userId', asyncHandler((req, res) => ProjectController.getPublicUserProjects(req, res)))

router.post(
  '/:projectId/join',
  authenticate,
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.requestToJoin(req, res)),
)
router.post(
  '/:projectId/accept-request',
  authenticate,
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.acceptJoinRequest(req, res)),
)
router.post(
  '/:projectId/reject-request',
  authenticate,
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.rejectJoinRequest(req, res)),
)
router.post(
  '/:projectId/leave',
  authenticate,
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.leaveProject(req, res)),
)
router.post(
  '/:projectId/remove-member',
  authenticate,
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.removeMember(req, res)),
)
router.post(
  '/:projectId/complete',
  authenticate,
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.completeProject(req, res)),
)
router.post(
  '/:projectId/reopen',
  authenticate,
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.reopenProject(req, res)),
)
router.post(
  '/:projectId/update-role',
  authenticate,
  validate(updateRoleSchema),
  asyncHandler((req, res) => ProjectController.updateMemberRole(req, res)),
)

router.post(
  '/:projectId/rate',
  authenticate,
  validate(rateProjectSchema),
  asyncHandler((req, res) => ProjectController.rateProject(req, res)),
)

router.post(
  '/:projectId/comment',
  authenticate,
  validate(commentSchema),
  asyncHandler((req, res) => ProjectController.addComment(req, res)),
)

router.put(
  '/:projectId/comment/:commentId',
  authenticate,
  validate(commentSchema),
  asyncHandler((req, res) => ProjectController.updateComment(req, res)),
)

router.delete(
  '/:projectId/comment/:commentId',
  authenticate,
  asyncHandler((req, res) => ProjectController.deleteComment(req, res)),
 )

router.get(
  '/trending',
  asyncHandler((req, res) => ProjectController.getTrendingProjects(req, res)),
)

router.put(
  '/:projectId',
  authenticate,
  validate(updateProjectSchema),
  asyncHandler((req, res) => ProjectController.updateProject(req, res)),
)

router.get('/:projectId', asyncHandler((req, res) => ProjectController.getProject(req, res)))

export default router
