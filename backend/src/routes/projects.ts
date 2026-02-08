import { Router } from 'express'
import ProjectController from '../controllers/ProjectController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate, validateObjectId } from '../middleware/validate'
import { 
  createProjectSchema, 
  updateProjectSchema, 
  commentSchema, 
  rateProjectSchema,
  joinProjectSchema,
  approveRequestSchema,
  updateRoleSchema,
  completeProjectSchema,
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
  validateObjectId('projectId'),
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.requestToJoin(req, res)),
)
router.post(
  '/:projectId/accept-request',
  authenticate,
  validateObjectId('projectId'),
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.acceptJoinRequest(req, res)),
)
router.post(
  '/:projectId/reject-request',
  authenticate,
  validateObjectId('projectId'),
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.rejectJoinRequest(req, res)),
)
router.post(
  '/:projectId/leave',
  authenticate,
  validateObjectId('projectId'),
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.leaveProject(req, res)),
)
router.post(
  '/:projectId/remove-member',
  authenticate,
  validateObjectId('projectId'),
  validate(approveRequestSchema),
  asyncHandler((req, res) => ProjectController.removeMember(req, res)),
)
router.post(
  '/:projectId/complete',
  authenticate,
  validateObjectId('projectId'),
  validate(completeProjectSchema),
  asyncHandler((req, res) => ProjectController.completeProject(req, res)),
)
router.post(
  '/:projectId/reopen',
  authenticate,
  validateObjectId('projectId'),
  validate(joinProjectSchema),
  asyncHandler((req, res) => ProjectController.reopenProject(req, res)),
)
router.post(
  '/:projectId/update-role',
  authenticate,
  validateObjectId('projectId'),
  validate(updateRoleSchema),
  asyncHandler((req, res) => ProjectController.updateMemberRole(req, res)),
)

router.post(
  '/:projectId/rate',
  authenticate,
  validateObjectId('projectId'),
  validate(rateProjectSchema),
  asyncHandler((req, res) => ProjectController.rateProject(req, res)),
)

router.post(
  '/:projectId/comment',
  authenticate,
  validateObjectId('projectId'),
  validate(commentSchema),
  asyncHandler((req, res) => ProjectController.addComment(req, res)),
)

router.put(
  '/:projectId/comment/:commentId',
  authenticate,
  validateObjectId(['projectId', 'commentId']),
  validate(commentSchema),
  asyncHandler((req, res) => ProjectController.updateComment(req, res)),
)

router.delete(
  '/:projectId/comment/:commentId',
  authenticate,
  validateObjectId(['projectId', 'commentId']),
  asyncHandler((req, res) => ProjectController.deleteComment(req, res)),
 )

router.get(
  '/trending',
  asyncHandler((req, res) => ProjectController.getTrendingProjects(req, res)),
)

router.put(
  '/:projectId',
  authenticate,
  validateObjectId('projectId'),
  validate(updateProjectSchema),
  asyncHandler((req, res) => ProjectController.updateProject(req, res)),
)

router.get('/:projectId', validateObjectId('projectId'), asyncHandler((req, res) => ProjectController.getProject(req, res)))

export default router
