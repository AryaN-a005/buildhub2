export interface User {
  _id: string;
  username: string;
  email?: string;
  avatar?: string;
  avatarPublicId?: string;
  bio?: string;
  headline?: string;
  location?: string;
  skills?: string[];
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  profileComplete: boolean;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    portfolio?: string;
  };
  availability?: 'OPEN' | 'BUSY';
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  longDescription?: string;
  thumbnail?: string;
  thumbnailPublicId?: string;
  requiredTechStack: string[];
  owner: User;
  members: User[];
  memberRoles: Array<{
    userId: string;
    role: string;
  }>;
  status: 'OPEN' | 'TEAM_FULL' | 'IN_PROGRESS' | 'COMPLETED';
  deploymentLink?: string;
  githubLink?: string;
  media?: string[];
  mediaPublicIds?: string[];
  synopsis?: string;
  synopsisPublicId?: string;
  projectReport?: string;
  projectReportPublicId?: string;
  joinRequests?: Array<{
    userId: string | User;
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    createdAt: string;
  }>;
  ratings?: Array<{
    userId: string;
    rating: number;
    createdAt: string;
  }>;
  averageRating?: number;
  totalRatings?: number;
  comments?: Array<{
    _id: string;
    userId: {
      _id: string;
      username: string;
      avatar?: string;
    };
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  userId: {
    _id: string;
    username: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  title: string;
  content: string;
  type: 'POST' | 'QUESTION' | 'NEWS' | 'UPDATE';
  tags: string[];
  images?: string[];
  imagePublicIds?: string[];
  author: {
    _id: string;
    username: string;
    avatar?: string;
  };
  likeCount: number;
  commentCount: number;
  comments?: Comment[];
  createdAt: string;
}

export interface Message {
  _id: string;
  projectId: string;
  userId: User;
  content: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}
