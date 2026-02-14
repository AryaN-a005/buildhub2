import Post, { IPost } from '../models/Post'
import Comment, { IComment } from '../models/Comment'
import { AppError } from '../utils/errors'
import mongoose from 'mongoose'
import { deleteFromCloudinary } from '../middleware/upload'

export class PostService {
  async createPost(
    userId: string,
    title: string,
    content: string,
    type: 'POST' | 'QUESTION' | 'NEWS' | 'UPDATE',
    tags: string[] = [],
    images: string[] = [],
    imagePublicIds: string[] = [],
  ): Promise<IPost> {
    const post = new Post({
      userId,
      title,
      content,
      type,
      tags,
      images,
      imagePublicIds,
    })

    await post.save()
    await post.populate('userId', 'username avatar')
    return post
  }

  async getPostById(postId: string): Promise<IPost> {
    const post = await Post.findById(postId)
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')

    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    const comments = await Comment.find({ refId: postId, refType: 'Post' })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })

    const postObj = post.toObject() as IPost
    postObj.comments = comments as unknown as IComment[]
    postObj.engagement = (post.likes?.length || 0) + (comments.length || 0)

    return postObj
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

    const posts = await Post.find(query)
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const comments = await Comment.find({
      refId: { $in: posts.map((p) => p._id) },
      refType: 'Post',
    })

    const postsWithEngagement = posts.map((post) => {
      const postComments = comments.filter((c) => c.refId.toString() === post._id.toString())
      const postObj = post.toObject() as IPost
      postObj.comments = postComments as unknown as IComment[]
      postObj.engagement = (post.likes?.length || 0) + (postComments.length || 0)
      return postObj
    })

    return postsWithEngagement.filter((post) => post.userId !== null)
  }

  async getTrendingPosts(limit: number = 20, skip: number = 0): Promise<IPost[]> {
    return Post.aggregate([
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'refId',
          as: 'commentDocs'
        }
      },
      {
        $addFields: {
          engagement: { 
            $add: [
              { $size: { $ifNull: ['$likes', []] } }, 
              { $size: { $ifNull: ['$commentDocs', []] } }
            ] 
          },
        },
      },
      { $sort: { engagement: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          commentDocs: 0
        }
      }
    ])
      .then((posts) =>
        Post.populate(posts, [
          { path: 'userId', select: 'username avatar' },
          { path: 'likes', select: 'username avatar' }
        ]),
      )
      .then(posts => posts.filter((post: IPost) => post.userId !== null))
  }

  async getUserPosts(userId: string, limit: number = 20): Promise<IPost[]> {
    const posts = await Post.find({ userId })
      .populate('userId', 'username avatar')
      .populate('likes', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)

    const comments = await Comment.find({
      refId: { $in: posts.map((p) => p._id) },
      refType: 'Post',
    })

    return posts.map((post) => {
      const postComments = comments.filter((c) => c.refId.toString() === post._id.toString())
      const postObj = post.toObject() as IPost
      postObj.comments = postComments as unknown as IComment[]
      postObj.engagement = (post.likes?.length || 0) + (postComments.length || 0)
      return postObj
    })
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

    await Comment.create({
      userId,
      content,
      refId: postId,
      refType: 'Post',
    })

    return this.getPostById(postId)
  }

  async updateComment(postId: string, commentId: string, userId: string, content: string): Promise<IPost> {
    const comment = await Comment.findById(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    if (comment.userId.toString() !== userId) {
      throw new AppError(403, 'Not authorized to edit this comment')
    }

    comment.content = content
    await comment.save()
    return this.getPostById(postId)
  }

  async deleteComment(postId: string, commentId: string, userId: string): Promise<IPost> {
    const post = await Post.findById(postId)
    if (!post) {
      throw new AppError(404, 'Post not found')
    }

    const comment = await Comment.findById(commentId)
    if (!comment) {
      throw new AppError(404, 'Comment not found')
    }

    // Author of comment or Post owner can delete
    const isAuthor = comment.userId.toString() === userId
    const isPostOwner = post.userId.toString() === userId

    if (!isAuthor && !isPostOwner) {
      throw new AppError(403, 'Not authorized to delete this comment')
    }

    await Comment.findByIdAndDelete(commentId)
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

    // Cleanup Cloudinary images
    if (post.imagePublicIds && post.imagePublicIds.length > 0) {
      for (const id of post.imagePublicIds) {
        await deleteFromCloudinary(id)
      }
    }

    // Delete comments associated with the post
    await Comment.deleteMany({ refId: postId, refType: 'Post' })

    await Post.deleteOne({ _id: postId })
  }
}

export default new PostService()
