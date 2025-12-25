# BuildHub Backend

Node.js + Express API server for BuildHub collaboration platform.

## Quick Start

### Prerequisites

- Node.js 22.x or later
- MongoDB (local or MongoDB Atlas)

### Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Create .env file**:
```bash
cp .env.example .env
```

3. **Configure environment variables** in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/buildhub
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

4. **Start development server**:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## Available Scripts

- `npm run dev` - Start development server with auto-reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Run compiled production build
- `npm run lint` - Check code quality with ESLint
- `npm run type-check` - Type check with TypeScript

## Project Structure

```
src/
├── config/          # Configuration files (database, env)
├── models/          # Mongoose schemas
├── controllers/     # Request handlers
├── services/        # Business logic
├── routes/          # API route definitions
├── middleware/      # Express middleware (auth, error handling)
├── sockets/         # Socket.io event handlers
├── utils/           # Utility functions (JWT, helpers)
├── app.ts          # Express app setup
└── server.ts       # Server entry point
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get authenticated user profile

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/search/techstack?techStack=...` - Search users by tech stack
- `GET /api/users/search/available` - Get available users

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - Get all projects (with filters)
- `GET /api/projects/my-projects` - Get user's projects
- `GET /api/projects/:projectId` - Get project details
- `POST /api/projects/:projectId/join` - Request to join project
- `POST /api/projects/:projectId/accept-request` - Accept join request
- `POST /api/projects/:projectId/reject-request` - Reject join request
- `POST /api/projects/:projectId/leave` - Leave project

### Posts/Community
- `POST /api/posts` - Create post
- `GET /api/posts` - Get all posts (with filters)
- `GET /api/posts/:postId` - Get post details
- `GET /api/posts/user/:userId` - Get user's posts
- `POST /api/posts/:postId/like` - Like/unlike post
- `POST /api/posts/:postId/comment` - Add comment to post
- `DELETE /api/posts/:postId` - Delete post

### Messages
- `POST /api/messages/:projectId` - Send message to project
- `GET /api/messages/:projectId` - Get project messages

## Real-Time Chat (Socket.io)

Connect to WebSocket server with authentication token:

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
})

socket.emit('join-project', projectId)
socket.emit('send-message', { projectId, content: 'message' })
socket.on('new-message', (message) => { ... })
socket.emit('leave-project', projectId)
```

## Database Schema

- **User**: Authentication, profile, tech stack, interests
- **Project**: Team collaboration, members (max 4), join requests
- **Message**: Project chat, persisted messages
- **Post**: Community discussion, likes, comments

## Key Features

- ✅ JWT-based authentication (access + refresh tokens)
- ✅ Password hashing with bcrypt
- ✅ MongoDB transactions for critical operations
- ✅ Real-time chat with Socket.io
- ✅ Team management with constraints (max 4 members)
- ✅ Community discussion feed
- ✅ Type-safe with TypeScript
- ✅ Modular Controller-Service-Model architecture
