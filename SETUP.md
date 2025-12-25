# BuildHub Setup Guide

## Current Status

✅ **Backend Complete**
- Express.js server with TypeScript
- MongoDB models (User, Project, Message, Post)
- Complete API with authentication, projects, community, and messaging
- Socket.io for real-time chat
- Error handling and middleware setup
- Fully documented

⏳ **Frontend**: Basic React + Vite setup (ready for development)

---

## Installation Steps

### 1. Install Dependencies

**Root dependencies**:
```bash
npm install
```

**Backend dependencies**:
```bash
cd backend
npm install
cd ..
```

### 2. Configure Environment

**Create backend/.env**:
```bash
cp backend/.env.example backend/.env
```

**Edit backend/.env** (for local development):
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/buildhub
JWT_SECRET=dev-secret-key-change-in-prod
JWT_REFRESH_SECRET=dev-refresh-secret-key-change-in-prod
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Setup MongoDB

**Option A: Local MongoDB**
```bash
# macOS with Homebrew
brew services start mongodb-community

# Windows - use MongoDB Compass or Docker
docker run -d -p 27017:27017 --name mongodb mongo:7-alpine

# Or use docker-compose (see next option)
```

**Option B: Docker (Recommended)**
```bash
npm run dev:docker       # Starts MongoDB + Backend
# In another terminal:
npm run dev:frontend     # Starts Frontend
```

---

## Running the Application

### Development (All in One)
```bash
npm run dev              # Starts frontend + backend concurrently
```

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Docs: See [API.md](./API.md)

### Development (Separate Terminals)
```bash
# Terminal 1: Frontend
npm run dev:frontend

# Terminal 2: Backend
npm run dev:backend
```

### Production Build
```bash
npm run build            # Compiles both frontend and backend
npm run start:backend    # Runs backend in production
# Frontend dist/ is ready for static hosting
```

---

## Testing the Backend

### Health Check
```bash
curl http://localhost:5000/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Get the `accessToken` from the response.

### Get User Profile
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create a Project
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "AI Chat App",
    "description": "Building an AI-powered chat application",
    "requiredTechStack": ["React", "Node.js"]
  }'
```

See [API.md](./API.md) for complete API documentation.

---

## Frontend Development (Next Steps)

### 1. Install Frontend Dependencies
```bash
npm install react-router-dom axios socket.io-client
npm install -D tailwindcss postcss autoprefixer
```

### 2. Setup Tailwind CSS
```bash
npx tailwindcss init -p
```

### 3. Create Frontend Structure
```
src/
├── api/              # API client
│   ├── client.ts     # Axios instance
│   └── auth.ts       # Auth API calls
├── components/       # Reusable components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── Card.tsx
│   └── ...
├── pages/            # Full-page components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProjectsPage.tsx
│   ├── CommunityPage.tsx
│   └── ProfilePage.tsx
├── context/          # Context API
│   └── AuthContext.tsx
├── hooks/            # Custom hooks
│   ├── useAuth.ts
│   ├── useProjects.ts
│   └── ...
├── utils/            # Utility functions
│   ├── constants.ts
│   └── validators.ts
└── types/            # TypeScript types
    └── index.ts
```

### 4. Setup API Client (Axios)
```typescript
// src/api/client.ts
import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true, // For HTTP-only cookies
})

// Add access token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default client
```

### 5. Setup Auth Context
```typescript
// src/context/AuthContext.tsx
import { createContext, useState, useCallback } from 'react'
import client from '../api/client'

interface AuthContextType {
  user: any | null
  isLoggedIn: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (name: string, email: string, password: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(null)

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await client.post('/auth/login', { email, password })
    localStorage.setItem('accessToken', data.accessToken)
    setUser(data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken')
    setUser(null)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    await client.post('/auth/register', { name, email, password })
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}
```

### 6. Setup React Router
```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import CommunityPage from './pages/CommunityPage'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
```

---

## Code Style & Quality

### Linting
```bash
npm run lint             # Check all code
npm run lint:frontend    # Frontend only
npm run lint:backend     # Backend only
```

### Type Checking
```bash
npm run type-check       # TypeScript validation
```

### Fix Linting Issues
```bash
npm run lint -- --fix    # Auto-fix issues
```

---

## Database

### MongoDB Collections

**users**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  bio: String,
  techStack: [String],
  interests: [String],
  availability: 'OPEN' | 'BUSY',
  currentProject: ObjectId (ref),
  createdAt: Date,
  updatedAt: Date
}
```

**projects**
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  owner: ObjectId (ref: users),
  members: [ObjectId] (ref: users, max 4),
  requiredTechStack: [String],
  status: 'OPEN' | 'TEAM_FULL' | 'IN_PROGRESS',
  joinRequests: [
    {
      userId: ObjectId (ref: users),
      status: 'PENDING' | 'ACCEPTED' | 'REJECTED',
      createdAt: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

**posts**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: users),
  title: String,
  content: String,
  type: 'POST' | 'QUESTION' | 'NEWS' | 'UPDATE',
  tags: [String],
  likes: [ObjectId] (ref: users),
  comments: [
    {
      userId: ObjectId (ref: users),
      content: String,
      createdAt: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

**messages**
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: projects),
  userId: ObjectId (ref: users),
  content: String,
  createdAt: Date
}
```

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change PORT in .env
```

### MongoDB connection error
```bash
# Ensure MongoDB is running
# Local: brew services start mongodb-community
# Docker: docker run -d -p 27017:27017 mongo:7

# Check connection string in .env
MONGODB_URI=mongodb://localhost:27017/buildhub
```

### CORS errors
```bash
# Ensure CORS_ORIGIN in backend/.env matches frontend URL
CORS_ORIGIN=http://localhost:5173
```

### Module not found errors
```bash
# Reinstall dependencies
rm -rf node_modules backend/node_modules
npm install
cd backend && npm install && cd ..
```

---

## Deployment Checklist

- [ ] Environment variables configured
- [ ] MongoDB database setup
- [ ] Backend build succeeds: `npm run build:backend`
- [ ] Frontend build succeeds: `npm run build:frontend`
- [ ] All tests passing
- [ ] Linting passes: `npm run lint`
- [ ] Type checking passes: `npm run type-check`
- [ ] Docker build succeeds: `docker build -t buildhub-backend backend/`

---

## Resources

- [API Documentation](./API.md)
- [Backend README](./backend/README.md)
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Manual](https://docs.mongodb.com/manual)
- [Socket.io Documentation](https://socket.io/docs)

---

## Next Development Tasks

### High Priority
1. Frontend structure and React Router setup
2. Authentication pages (Login, Register)
3. API client and context setup
4. Dashboard page
5. Tailwind CSS styling

### Medium Priority
6. Projects page and project detail page
7. Community feed page
8. User profile page
9. Real-time chat with Socket.io
10. Error handling and toasts

### Low Priority
11. Advanced filtering and search
12. User notifications
13. Deployment to production
14. Testing suite
15. Analytics

---

## Questions?

See [README.md](./README.md) for architecture overview or [API.md](./API.md) for endpoint details.
