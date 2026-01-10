import { Router } from 'express'
import PostController from '../controllers/PostController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { createPostSchema, getPostSchema, getUserPostsSchema, getAllPostsSchema, likePostSchema, addCommentSchema, deletePostSchema } from '../validations/post.validation'

const router = Router()

router.post('/', authenticate, validate(createPostSchema), asyncHandler((req, res) => PostController.createPost(req, res)))
router.get('/', validate(getAllPostsSchema), asyncHandler((req, res) => PostController.getAllPosts(req, res)))
router.get('/trending', asyncHandler((req, res) => PostController.getTrendingPosts(req, res)))
router.get('/:postId', validate(getPostSchema), asyncHandler((req, res) => PostController.getPost(req, res)))
router.get('/user/:userId', validate(getUserPostsSchema), asyncHandler((req, res) => PostController.getUserPosts(req, res)))
router.post('/:postId/like', authenticate, validate(likePostSchema), asyncHandler((req, res) => PostController.likePost(req, res)))
router.post(
  '/:postId/comment',
  authenticate,
  validate(addCommentSchema),
  asyncHandler((req, res) => PostController.addComment(req, res)),
)
router.delete('/:postId', authenticate, validate(deletePostSchema), asyncHandler((req, res) => PostController.deletePost(req, res)))

export default router
