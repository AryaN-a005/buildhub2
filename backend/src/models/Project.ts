import mongoose, { Schema, Document } from 'mongoose'

export interface IProject extends Document {
  title: string
  description: string
  longDescription?: string
  owner: mongoose.Types.ObjectId
  members: mongoose.Types.ObjectId[]
  requiredTechStack: string[]
  requiredSkillsGrouped?: {
    frontend?: string[]
    backend?: string[]
    cloud?: string[]
  }
  lookingForRoles?: string[]
  experienceRequired?: 'any' | 'intermediate' | 'advanced'
  status: 'OPEN' | 'TEAM_FULL' | 'IN_PROGRESS' | 'COMPLETED'
  deploymentLink?: string
  media?: string[]
  synopsis?: string
  projectReport?: string
  joinRequests: Array<{
    userId: mongoose.Types.ObjectId
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
    createdAt: Date
  }>
  createdAt: Date
  updatedAt: Date
}

const JoinRequestSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
      default: 'PENDING',
    },
  },
  { timestamps: true }
)

const ProjectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    longDescription: {
      type: String,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: [],
      validate: {
        validator: function (v: mongoose.Types.ObjectId[]) {
          return v.length <= 4
        },
        message: 'Project cannot have more than 4 members',
      },
    },
    requiredTechStack: {
      type: [String],
      default: [],
    },
    requiredSkillsGrouped: {
      frontend: {
        type: [String],
        default: [],
      },
      backend: {
        type: [String],
        default: [],
      },
      cloud: {
        type: [String],
        default: [],
      },
    },
    lookingForRoles: {
      type: [String],
      default: [],
    },
    experienceRequired: {
      type: String,
      enum: ['any', 'intermediate', 'advanced'],
      default: 'any',
    },
    status: {
      type: String,
      enum: ['OPEN', 'TEAM_FULL', 'IN_PROGRESS', 'COMPLETED'],
      default: 'OPEN',
    },
    deploymentLink: {
      type: String,
      trim: true,
    },
    media: {
      type: [String],
      default: [],
    },
    synopsis: {
      type: String,
    },
    projectReport: {
      type: String,
    },
    joinRequests: {
      type: [JoinRequestSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model<IProject>('Project', ProjectSchema)
