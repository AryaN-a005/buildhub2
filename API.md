# BuildHub API Documentation

## Base URL

**Development**: `http://localhost:5000`  
**Production**: (TBD)

## Authentication

All authenticated endpoints require an `Authorization` header with a Bearer token:

```
Authorization: Bearer <access_token>
```

The access token is obtained from the login endpoint and expires in 15 minutes.

### Refresh Token

The refresh token is stored in an HTTP-only cookie and is automatically sent with requests. Use the `/api/auth/refresh` endpoint to get a new access token.

---

## Endpoints

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}

Response (201):
{
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}

Response (200):
{
  "message": "Login successful",
  "accessToken": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Refresh Token
```
POST /api/auth/refresh
(refresh token sent via HTTP-only cookie automatically)

Response (200):
{
  "message": "Token refreshed",
  "accessToken": "new_jwt_token"
}
```

#### Logout
```
POST /api/auth/logout
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Logout successful"
}
```

#### Get Profile
```
GET /api/auth/profile
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Profile retrieved",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

### User Management

#### Get Profile Details
```
GET /api/users/profile
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Profile retrieved",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "bio": "Software developer",
    "techStack": ["React", "Node.js", "MongoDB"],
    "interests": ["AI", "Web Development"],
    "availability": "OPEN",
    "currentProject": null
  }
}
```

#### Update Profile
```
PUT /api/users/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "John Doe",
  "bio": "Full-stack developer",
  "techStack": ["React", "Node.js", "MongoDB", "TypeScript"],
  "interests": ["AI", "Web Development", "DevOps"],
  "availability": "OPEN"
}

Response (200):
{
  "message": "Profile updated",
  "user": { ... }
}
```

#### Search Users by Tech Stack
```
GET /api/users/search/techstack?techStack=React&techStack=Node.js&limit=20
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Users found",
  "count": 5,
  "users": [
    {
      "id": "user_id",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "techStack": ["React", "Node.js"],
      "interests": ["Web Development"],
      "availability": "OPEN"
    },
    ...
  ]
}
```

#### Get Available Users
```
GET /api/users/search/available?limit=20
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Available users found",
  "count": 10,
  "users": [ ... ]
}
```

---

### Projects

#### Create Project
```
POST /api/projects
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "AI Chat Application",
  "description": "Building an AI-powered chat app with real-time features",
  "requiredTechStack": ["React", "Node.js", "Python"]
}

Response (201):
{
  "message": "Project created",
  "project": {
    "id": "project_id",
    "title": "AI Chat Application",
    "description": "...",
    "owner": { ... },
    "members": [ ... ],
    "requiredTechStack": ["React", "Node.js", "Python"],
    "status": "OPEN"
  }
}
```

#### Get All Projects
```
GET /api/projects?status=OPEN&techStack=React&limit=20
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Projects retrieved",
  "count": 5,
  "projects": [
    {
      "id": "project_id",
      "title": "AI Chat Application",
      "description": "...",
      "owner": { ... },
      "requiredTechStack": ["React", "Node.js", "Python"],
      "status": "OPEN",
      "memberCount": "1/4"
    },
    ...
  ]
}
```

Query Parameters:
- `status`: OPEN, TEAM_FULL, or IN_PROGRESS
- `techStack`: Filter by tech stack (can be multiple)
- `limit`: Max results (default: 20)

#### Get User's Projects
```
GET /api/projects/my-projects
Authorization: Bearer <access_token>

Response (200):
{
  "message": "User projects retrieved",
  "count": 2,
  "projects": [ ... ]
}
```

#### Get Project Details
```
GET /api/projects/{projectId}
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Project retrieved",
  "project": {
    "id": "project_id",
    "title": "AI Chat Application",
    "description": "...",
    "owner": { ... },
    "members": [ ... ],
    "requiredTechStack": ["React", "Node.js", "Python"],
    "status": "OPEN",
    "joinRequests": [
      {
        "userId": "user_id",
        "status": "PENDING",
        "createdAt": "2025-01-01T00:00:00Z"
      }
    ],
    "memberCount": "1/4"
  }
}
```

#### Request to Join Project
```
POST /api/projects/{projectId}/join
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Join request sent",
  "project": {
    "id": "project_id",
    "title": "AI Chat Application",
    "joinRequests": [ ... ]
  }
}
```

#### Accept Join Request
```
POST /api/projects/{projectId}/accept-request
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "userId": "user_id_to_accept"
}

Response (200):
{
  "message": "Join request accepted",
  "project": {
    "id": "project_id",
    "members": [ ... ],
    "status": "OPEN",
    "memberCount": "2/4"
  }
}
```

#### Reject Join Request
```
POST /api/projects/{projectId}/reject-request
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "userId": "user_id_to_reject"
}

Response (200):
{
  "message": "Join request rejected",
  "project": {
    "id": "project_id",
    "joinRequests": [ ... ]
  }
}
```

#### Leave Project
```
POST /api/projects/{projectId}/leave
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Left project successfully"
}
```

---

### Community Posts

#### Create Post
```
POST /api/posts
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Tips for learning React",
  "content": "Here are some useful tips...",
  "type": "POST",
  "tags": ["React", "Learning"]
}

Response (201):
{
  "message": "Post created",
  "post": {
    "id": "post_id",
    "title": "Tips for learning React",
    "content": "Here are some useful tips...",
    "type": "POST",
    "tags": ["React", "Learning"],
    "userId": { ... },
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

#### Get All Posts
```
GET /api/posts?type=POST&tags=React&limit=20&skip=0
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Posts retrieved",
  "count": 5,
  "posts": [
    {
      "id": "post_id",
      "title": "Tips for learning React",
      "content": "...",
      "type": "POST",
      "tags": ["React", "Learning"],
      "userId": { ... },
      "likeCount": 10,
      "commentCount": 3,
      "createdAt": "2025-01-01T00:00:00Z"
    },
    ...
  ]
}
```

Query Parameters:
- `type`: POST, QUESTION, NEWS, or UPDATE
- `tags`: Filter by tags (can be multiple)
- `limit`: Max results (default: 20)
- `skip`: Pagination offset (default: 0)

#### Get Post Details
```
GET /api/posts/{postId}
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Post retrieved",
  "post": {
    "id": "post_id",
    "title": "Tips for learning React",
    "content": "...",
    "type": "POST",
    "tags": ["React", "Learning"],
    "userId": { ... },
    "likes": [ ... ],
    "comments": [
      {
        "userId": { ... },
        "content": "Great tips!",
        "createdAt": "2025-01-01T00:00:00Z"
      }
    ],
    "likeCount": 10,
    "commentCount": 3,
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

#### Get User's Posts
```
GET /api/posts/user/{userId}
Authorization: Bearer <access_token>

Response (200):
{
  "message": "User posts retrieved",
  "count": 5,
  "posts": [ ... ]
}
```

#### Like/Unlike Post
```
POST /api/posts/{postId}/like
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Post like toggled",
  "post": {
    "id": "post_id",
    "likeCount": 11,
    "isLiked": true
  }
}
```

#### Add Comment
```
POST /api/posts/{postId}/comment
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Great tips!"
}

Response (201):
{
  "message": "Comment added",
  "post": {
    "id": "post_id",
    "commentCount": 4,
    "comments": [ ... ]
  }
}
```

#### Delete Post
```
DELETE /api/posts/{postId}
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Post deleted"
}
```

---

### Messages (Project Chat - HTTP)

#### Send Message
```
POST /api/messages/{projectId}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Hello team!"
}

Response (201):
{
  "message": "Message sent",
  "data": {
    "id": "message_id",
    "projectId": "project_id",
    "userId": { ... },
    "content": "Hello team!",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

#### Get Project Messages
```
GET /api/messages/{projectId}?limit=50
Authorization: Bearer <access_token>

Response (200):
{
  "message": "Messages retrieved",
  "count": 50,
  "data": [
    {
      "id": "message_id",
      "projectId": "project_id",
      "userId": { ... },
      "content": "Hello team!",
      "createdAt": "2025-01-01T00:00:00Z"
    },
    ...
  ]
}
```

---

## Real-Time Chat (Socket.io)

Connect to WebSocket with authentication:

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-access-token'
  }
})

// Join a project chat room
socket.emit('join-project', projectId)

// Listen for successful join
socket.on('joined-project', (data) => {
  console.log('Joined project:', data.projectId)
})

// Send a message
socket.emit('send-message', {
  projectId: 'project_id',
  content: 'Hello team!'
})

// Listen for new messages
socket.on('new-message', (message) => {
  console.log('New message:', message)
  // {
  //   id: 'message_id',
  //   userId: '...',
  //   content: 'Hello team!',
  //   createdAt: '2025-01-01T00:00:00Z'
  // }
})

// Leave a project chat room
socket.emit('leave-project', projectId)

// Listen for successful leave
socket.on('left-project', (data) => {
  console.log('Left project:', data.projectId)
})

// Listen for errors
socket.on('error', (error) => {
  console.error('Error:', error.message)
})
```

---

## Error Responses

All errors return a JSON response with status code and message:

```json
{
  "message": "Error description",
  "status": 400
}
```

Common status codes:
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (no permission)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting & Constraints

- **Max project members**: 4 per project
- **Max active projects per user**: 2
- **Message limit**: 50 most recent messages per query
- **Post pagination**: 20 items per page by default
