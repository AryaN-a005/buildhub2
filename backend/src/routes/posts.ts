import { Router } from 'express'
import PostController from '../controllers/PostController'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { validate, validateObjectId } from '../middleware/validate'
import { createPostSchema, getPostSchema, getUserPostsSchema, getAllPostsSchema, likePostSchema, addCommentSchema, deletePostSchema } from '../validations/post.validation'

const router = Router()

router.post('/', authenticate, validate(createPostSchema), asyncHandler((req, res) => PostController.createPost(req, res)))
router.get('/', validate(getAllPostsSchema), asyncHandler((req, res) => PostController.getAllPosts(req, res)))
router.get('/trending', asyncHandler((req, res) => PostController.getTrendingPosts(req, res)))
router.get('/:postId', validateObjectId('postId'), validate(getPostSchema), asyncHandler((req, res) => PostController.getPost(req, res)))
router.get('/user/:userId', validateObjectId('userId'), validate(getUserPostsSchema), asyncHandler((req, res) => PostController.getUserPosts(req, res)))
router.post('/:postId/like', authenticate, validateObjectId('postId'), validate(likePostSchema), asyncHandler((req, res) => PostController.likePost(req, res)))
router.post(
  '/:postId/comment',
  authenticate,
  validateObjectId('postId'),
  validate(addCommentSchema),
  asyncHandler((req, res) => PostController.addComment(req, res)),
)
router.put(
  '/:postId/comment/:commentId',
  authenticate,
  validateObjectId(['postId', 'commentId']),
  validate(addCommentSchema), // Reuse addCommentSchema for content validation
  asyncHandler((req, res) => PostController.updateComment(req, res)),
)
router.delete(
  '/:postId/comment/:commentId',
  authenticate,
  validateObjectId(['postId', 'commentId']),
  asyncHandler((req, res) => PostController.deleteComment(req, res)),
)
router.delete('/:postId', authenticate, validateObjectId('postId'), validate(deletePostSchema), asyncHandler((req, res) => PostController.deletePost(req, res)))

export default router
