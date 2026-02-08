import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import PostService from '../services/PostService'

interface PopulatedUser {
  _id: string
  username: string
  avatar?: string
}

interface AuthorInfo {
  _id: string
  username: string
  avatar: string
}

export class PostController {
  private formatAuthor(userId: unknown): AuthorInfo {
    if (typeof userId === 'object' && userId !== null) {
      const user = userId as PopulatedUser
      return {
        _id: user._id?.toString() || '',
        username: user.username || '',
        avatar: user.avatar || '',
      }
    }
    return {
      _id: String(userId),
      username: '',
      avatar: '',
    }
  }
  async createPost(req: AuthRequest, res: Response) {
    const { title, content, type = 'POST', tags, images, imagePublicIds } = req.body

    const post = await PostService.createPost(
      req.userId!,
      title || content.substring(0, 50),
      content,
      type,
      tags || [],
      images || [],
      imagePublicIds || [],
    )

    res.status(201).json({
      message: 'Post created',
      post: {
        _id: post._id.toString(),
        title: post.title,
        content: post.content,
        type: post.type,
        tags: post.tags,
        images: post.images,
        author: this.formatAuthor(post.userId),
        createdAt: post.createdAt,
      },
    })
  }

  async getPost(req: AuthRequest, res: Response) {
    const { postId } = req.params

    const post = await PostService.getPostById(postId)

    res.json({
      message: 'Post retrieved',
      post: {
        _id: post._id.toString(),
        title: post.title,
        content: post.content,
        type: post.type,
        tags: post.tags,
        images: post.images,
        author: this.formatAuthor(post.userId),
        likes: post.likes,
        comments: post.comments || [],
        likeCount: post.likes.length,
        commentCount: (post.comments || []).length,
        createdAt: post.createdAt,
      },
    })
  }

  async getAllPosts(req: AuthRequest, res: Response) {
    const { type, tags, limit = 20, skip = 0 } = req.query

    const tagsArray = Array.isArray(tags) ? (tags as string[]) : tags ? [tags as string] : []

    const posts = await PostService.getAllPosts(
      type as string | undefined,
      tagsArray,
      Number(limit),
      Number(skip),
    )

    res.json({
      message: 'Posts retrieved',
      count: posts.length,
      data: posts.map((post) => ({
        _id: post._id.toString(),
        title: post.title,
        content: post.content,
        type: post.type,
        tags: post.tags,
        images: post.images,
        author: this.formatAuthor(post.userId),
        likeCount: post.likes.length,
        commentCount: (post.comments || []).length,
        createdAt: post.createdAt,
      })),
    })
  }

  async getTrendingPosts(req: AuthRequest, res: Response) {
    const { limit = 20, skip = 0 } = req.query

    const posts = await PostService.getTrendingPosts(Number(limit), Number(skip))

    res.json({
      message: 'Trending posts retrieved',
      count: posts.length,
      data: posts.map((post) => ({
        _id: post._id.toString(),
        title: post.title,
        content: post.content,
        type: post.type,
        tags: post.tags,
        images: post.images,
        author: this.formatAuthor(post.userId),
        likeCount: post.likes.length,
        commentCount: (post.comments || []).length,
        createdAt: post.createdAt,
      })),
    })
  }

  async getUserPosts(req: AuthRequest, res: Response) {
    const { userId } = req.params

    const posts = await PostService.getUserPosts(userId)

    res.json({
      message: 'User posts retrieved',
      count: posts.length,
      data: posts.map((post) => ({
        _id: post._id.toString(),
        title: post.title,
        content: post.content,
        type: post.type,
        tags: post.tags,
        images: post.images,
        author: this.formatAuthor(post.userId),
        likeCount: post.likes.length,
        commentCount: (post.comments || []).length,
        createdAt: post.createdAt,
      })),
    })
  }

  async likePost(req: AuthRequest, res: Response) {
    const { postId } = req.params

    const post = await PostService.likePost(postId, req.userId!)

    res.json({
      message: 'Post like toggled',
      post: {
        _id: post._id.toString(),
        likeCount: post.likes.length,
        isLiked: post.likes.some((id) => id.toString() === req.userId),
      },
    })
  }

  async addComment(req: AuthRequest, res: Response) {
    const { postId } = req.params
    const { content } = req.body

    const post = await PostService.addComment(postId, req.userId!, content)

    res.status(201).json({
      message: 'Comment added',
      post: {
        _id: post._id.toString(),
        commentCount: (post.comments || []).length,
        comments: post.comments || [],
      },
    })
  }

  async updateComment(req: AuthRequest, res: Response) {
    const { postId, commentId } = req.params
    const { content } = req.body

    const post = await PostService.updateComment(postId, commentId, req.userId!, content)

    res.json({
      message: 'Comment updated',
      post: {
        _id: post._id.toString(),
        commentCount: (post.comments || []).length,
        comments: post.comments || [],
      },
    })
  }

  async deleteComment(req: AuthRequest, res: Response) {
    const { postId, commentId } = req.params

    const post = await PostService.deleteComment(postId, commentId, req.userId!)

    res.json({
      message: 'Comment deleted',
      post: {
        _id: post._id.toString(),
        commentCount: (post.comments || []).length,
        comments: post.comments || [],
      },
    })
  }

  async deletePost(req: AuthRequest, res: Response) {
    const { postId } = req.params

    await PostService.deletePost(postId, req.userId!)

    res.json({ message: 'Post deleted' })
  }
}

export default new PostController()
