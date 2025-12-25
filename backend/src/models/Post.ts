import mongoose, { Schema, Document } from 'mongoose'

export interface IComment {
  userId: mongoose.Types.ObjectId
  content: string
  createdAt: Date
}

export interface IPost extends Document {
  userId: mongoose.Types.ObjectId
  title: string
  content: string
  type: 'POST' | 'QUESTION' | 'NEWS' | 'UPDATE'
  tags: string[]
  images: string[]
  likes: mongoose.Types.ObjectId[]
  comments: IComment[]
  createdAt: Date
  updatedAt: Date
}

const CommentSchema = new Schema<IComment>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const PostSchema = new Schema<IPost>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['POST', 'QUESTION', 'NEWS', 'UPDATE'],
      default: 'POST',
    },
    tags: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
    comments: {
      type: [CommentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

PostSchema.index({ type: 1, createdAt: -1 })
PostSchema.index({ userId: 1 })

export default mongoose.model<IPost>('Post', PostSchema)
