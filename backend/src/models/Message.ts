import mongoose, { Schema, Document } from 'mongoose'

export interface IMessage extends Document {
  projectId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  content: string
  createdAt: Date
}

const MessageSchema = new Schema<IMessage>(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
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
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
)

MessageSchema.index({ projectId: 1, createdAt: -1 })

export default mongoose.model<IMessage>('Message', MessageSchema)
