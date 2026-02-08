import mongoose, { Schema, Document } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  username: string
  email: string
  password: string
  avatar?: string
  avatarPublicId?: string
  bio?: string
  location?: string
  skills?: string[]
  groupedSkills?: {
    frontend?: string[]
    backend?: string[]
    cloud?: string[]
    other?: string[]
  }
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  profileComplete: boolean
  socialLinks?: {
    github?: string
    linkedin?: string
    twitter?: string
    portfolio?: string
  }
  techStack?: string[]
  interests?: string[]
  availability?: 'OPEN' | 'BUSY'
  headline?: string
  newAvailability?: 'open' | 'busy' | 'not_open'
  publicProfile?: boolean
  currentProject?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscore, and dash'],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    avatarPublicId: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
    profileComplete: {
      type: Boolean,
      default: false,
    },
    socialLinks: {
      github: String,
      linkedin: String,
      twitter: String,
      portfolio: String,
    },
    techStack: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    availability: {
      type: String,
      enum: ['OPEN', 'BUSY'],
      default: 'OPEN',
    },
    groupedSkills: {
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
      other: {
        type: [String],
        default: [],
      },
    },
    headline: {
      type: String,
      default: '',
    },
    newAvailability: {
      type: String,
      enum: ['open', 'busy', 'not_open'],
      default: 'open',
    },
    publicProfile: {
      type: Boolean,
      default: false,
    },
    currentProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
})

UserSchema.methods.comparePassword = async function (candidatePassword: string) {
  return await bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.model<IUser>('User', UserSchema)
