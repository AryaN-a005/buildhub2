import mongoose, { Schema, Document } from 'mongoose'

export interface IJoinRequest {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: Date
  updatedAt: Date
}

export interface IMemberRole {
  userId: mongoose.Types.ObjectId
  role: string
}

export interface IRating {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  rating: number
  createdAt: Date
  updatedAt: Date
}

export interface IProjectComment {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  content: string
  createdAt: Date
  updatedAt: Date
}

export interface IProject extends Document {
  title: string
  description: string
  longDescription?: string
  thumbnail?: string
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
  githubLink?: string
  media?: string[]
  synopsis?: string
  projectReport?: string
  joinRequests: mongoose.Types.DocumentArray<IJoinRequest>
  memberRoles: mongoose.Types.DocumentArray<IMemberRole>
  ratings: mongoose.Types.DocumentArray<IRating>
  averageRating: number
  totalRatings: number
  comments: mongoose.Types.DocumentArray<IProjectComment>
  createdAt: Date
  updatedAt: Date
}

const MemberRoleSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      required: true,
      default: 'Member',
    },
  },
  { _id: false }
)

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

const RatingSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
)

const ProjectCommentSchema = new Schema(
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
    thumbnail: {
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
    githubLink: {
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
    memberRoles: {
      type: [MemberRoleSchema],
      default: [],
    },
    ratings: {
      type: [RatingSchema],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    comments: {
      type: [ProjectCommentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model<IProject>('Project', ProjectSchema)
