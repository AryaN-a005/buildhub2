import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  userId: mongoose.Types.ObjectId
  content: string
  refId: mongoose.Types.ObjectId
  refType: 'Project' | 'Post'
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
    refId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    refType: {
      type: String,
      enum: ['Project', 'Post'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

CommentSchema.index({ refId: 1, refType: 1, createdAt: -1 })
CommentSchema.index({ userId: 1 })

export default mongoose.model<IComment>('Comment', CommentSchema)
