import { Router } from 'express'
import PostController from '../controllers/PostController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'

const router = Router()

router.post('/', authenticate, asyncHandler((req, res) => PostController.createPost(req, res)))
router.get('/', asyncHandler((req, res) => PostController.getAllPosts(req, res)))
router.get('/trending', asyncHandler((req, res) => PostController.getTrendingPosts(req, res)))
router.get('/:postId', asyncHandler((req, res) => PostController.getPost(req, res)))
router.get('/user/:userId', asyncHandler((req, res) => PostController.getUserPosts(req, res)))
router.post('/:postId/like', authenticate, asyncHandler((req, res) => PostController.likePost(req, res)))
router.post(
  '/:postId/comment',
  authenticate,
  asyncHandler((req, res) => PostController.addComment(req, res)),
)
router.delete('/:postId', authenticate, asyncHandler((req, res) => PostController.deletePost(req, res)))

export default router
