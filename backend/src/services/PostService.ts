import Post, { IPost } from '../models/Post'
import { AppError } from '../middleware/errorHandler'
import mongoose from 'mongoose'

export class PostService {
  async createPost(
    userId: string,
    title: string,
    content: string,
    type: 'POST' | 'QUESTION' | 'NEWS' | 'UPDATE',
    tags: string[] = [],
    images: string[] = [],
  ): Promise<IPost> {
    const post = new Post({
      userId,
      title,
      content,
      type,
      tags,
      images,
    })

    await post.save()
    await post.populate('userId', 'username avatar')
    return post
  }

  async getPostById(postId: string): Promise<IPost> {
    const post = await Post.findById(postId)
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')
      .populate('comments.userId', 'username avatar')

    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    return post
  }

  async getAllPosts(
    type?: string,
    tags?: string[],
    limit: number = 20,
    skip: number = 0,
  ): Promise<IPost[]> {
    const query: Record<string, unknown> = {}
    if (type) query.type = type
    if (tags && tags.length > 0) {
      query.tags = { $in: tags }
    }

    return Post.find(query)
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
  }

  async getTrendingPosts(limit: number = 20, skip: number = 0): Promise<IPost[]> {
    return Post.aggregate([
      {
        $addFields: {
          engagement: { $add: [{ $size: '$likes' }, { $size: '$comments' }] },
        },
      },
      { $sort: { engagement: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ])
      .then((posts) =>
        Post.populate(posts, [
          { path: 'userId', select: 'username avatar' },
          { path: 'likes', select: 'username avatar' },
          { path: 'comments.userId', select: 'username avatar' },
        ]),
      )
  }

  async getUserPosts(userId: string, limit: number = 20): Promise<IPost[]> {
    return Post.find({ userId })
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
  }

  async likePost(postId: string, userId: string): Promise<IPost> {
    const post = await Post.findById(postId)
    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    const userIdObj = new mongoose.Types.ObjectId(userId)
    const alreadyLiked = post.likes.some((id) => id.equals(userIdObj))

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => !id.equals(userIdObj))
    } else {
      post.likes.push(userIdObj)
    }

    await post.save()
    return this.getPostById(postId)
  }

  async addComment(postId: string, userId: string, content: string): Promise<IPost> {
    const post = await Post.findById(postId)
    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    post.comments.push({
      userId: new mongoose.Types.ObjectId(userId),
      content,
      createdAt: new Date(),
    })

    await post.save()
    return this.getPostById(postId)
  }

  async deletePost(postId: string, userId: string): Promise<void> {
    const post = await Post.findById(postId)
    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    if (post.userId.toString() !== userId) {
      throw new AppError(403, 'You can only delete your own posts')
    }

    await Post.deleteOne({ _id: postId })
  }
}

export default new PostService()
