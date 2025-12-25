# BuildHub - Developer Collaboration Platform

A full-stack web application where developers can share project ideas, discover collaborators, form teams, and engage in a technical community.

**Tagline**: *Build ideas. Build teams.*

## Quick Start

### Prerequisites

- Node.js 22.x or later
- MongoDB 7.x (local or MongoDB Atlas)
- Docker & Docker Compose (optional, for containerized development)

### Installation

1. **Install root dependencies**:
```bash
npm install
```

2. **Install backend dependencies**:
```bash
cd backend && npm install && cd ..
```

3. **Setup environment files**:
```bash
cp backend/.env.example backend/.env
```

4. **Configure backend/.env**:
```
MONGODB_URI=mongodb://localhost:27017/buildhub
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

### Development

#### Option 1: Run Frontend & Backend Separately
```bash
npm run dev:frontend     # Terminal 1 - Frontend on http://localhost:5173
npm run dev:backend      # Terminal 2 - Backend on http://localhost:5000
```

#### Option 2: Run Both Concurrently
```bash
npm run dev
```

#### Option 3: Run with Docker (requires MongoDB locally)
```bash
npm run dev:docker       # Uses docker-compose to run backend + MongoDB
npm run dev:frontend     # In another terminal, run frontend
```

#### Option 4: Full Docker Stack
```bash
npm run dev:docker:build # Builds and runs backend + MongoDB in containers
npm run dev:frontend     # In another terminal, run frontend
```

### Build for Production

```bash
npm run build            # Builds both backend and frontend
npm run build:frontend   # Frontend only
npm run build:backend    # Backend only
```

### Testing & Validation

```bash
npm run lint             # Lint frontend and backend
npm run type-check       # TypeScript type checking
npm run lint:frontend    # Frontend linting only
npm run lint:backend     # Backend linting only
```

---

## Project Structure

```
buildhub/
├── src/                      # Frontend - React + TypeScript
│   ├── api/                  # API client and services
│   ├── components/           # Reusable React components
│   ├── pages/                # Page-level components
│   ├── hooks/                # Custom React hooks
│   ├── context/              # React Context (auth state)
│   ├── utils/                # Utility functions
│   ├── assets/               # Images, icons, static assets
│   ├── App.tsx               # Main application component
│   └── main.tsx              # Entry point
├── backend/                  # Backend - Node.js + Express
│   ├── src/
│   │   ├── config/           # Configuration (database)
│   │   ├── models/           # Mongoose schemas (User, Project, Post, Message)
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── routes/           # API route definitions
│   │   ├── middleware/       # Express middleware (auth, errors)
│   │   ├── sockets/          # Socket.io event handlers
│   │   ├── utils/            # Utility functions (JWT, helpers)
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── README.md
├── public/                   # Static assets
├── index.html                # HTML entry point
├── package.json              # Root dependencies & scripts
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite configuration
├── eslint.config.js          # ESLint configuration
├── docker-compose.yml        # Docker Compose (backend + MongoDB)
├── API.md                    # API documentation
└── README.md                 # This file
```

---

## Technology Stack

### Frontend
- **React 19.1** with TypeScript
- **Vite** - Build tool with fast HMR
- **React Router v6** - Client-side routing (to be integrated)
- **Tailwind CSS** - Utility-first CSS (to be integrated)
- **Axios** - HTTP client (to be integrated)
- **Socket.io-client** - Real-time communication (to be integrated)

### Backend
- **Node.js 22** - JavaScript runtime
- **Express 4.18** - Web framework
- **MongoDB 7** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Socket.io 4.7** - Real-time WebSocket server
- **JWT** - Authentication (jsonwebtoken)
- **bcrypt** - Password hashing
- **TypeScript 5.8** - Type-safe development

### Infrastructure
- **Docker & Docker Compose** - Containerization
- **Vite 7** - Frontend build & dev server

---

## Architecture

### Authentication Flow
1. User registers/logs in via `/api/auth/login`
2. Backend returns JWT access token (15m) + refresh token (7d in HTTP-only cookie)
3. Frontend stores access token in memory
4. All authenticated requests include `Authorization: Bearer <token>`
5. Refresh token used automatically to get new access token when expired

### Database Design
- **Users**: Profiles, tech stack, interests, availability
- **Projects**: Team collaboration, members (max 4), join requests
- **Posts**: Community discussion, likes, comments
- **Messages**: Project chat, persisted messages

### Real-Time Communication
- **Project Chat**: Socket.io with JWT authentication per project
- **Community Feed**: HTTP-based (non-real-time)

### Key Constraints
- Max 4 members per project (enforced with MongoDB transactions)
- Max 2 active projects per user
- Password hashing with bcrypt (10 salt rounds)
- Server-side authorization on all protected endpoints

---

## API Documentation

See [API.md](./API.md) for complete API endpoint documentation.

**Key Endpoints**:
- Authentication: `/api/auth/*`
- Users: `/api/users/*`
- Projects: `/api/projects/*`
- Community Posts: `/api/posts/*`
- Messages: `/api/messages/*`
- Real-time: WebSocket via Socket.io

---

## Development Workflow

### 1. Running the Application
```bash
npm run dev              # Start frontend + backend
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

### 2. Making API Changes
- Modify service logic in `backend/src/services/`
- Update routes in `backend/src/routes/`
- Test with curl or Postman
- Frontend automatically has access to updated API

### 3. Adding New Features
- Backend: Service → Controller → Route
- Frontend: Component → Hook → API call → State management

### 4. Code Quality
```bash
npm run lint             # Check all code
npm run type-check       # TypeScript validation
```

---

## Environmental Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/buildhub
JWT_SECRET=dev-secret-key
JWT_REFRESH_SECRET=dev-refresh-secret
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CORS_ORIGIN=http://localhost:5173
```

### Frontend
Uses Vite environment variables:
- `VITE_API_URL` - Backend API URL (optional, defaults to localhost:5000)

---

## Docker Deployment

### Local MongoDB + Backend
```bash
npm run dev:docker       # Starts MongoDB + Backend containers
```

### Full Stack with Docker
```bash
docker-compose up --build
# Starts MongoDB on port 27017
# Starts Backend on port 5000
# Frontend still runs locally on port 5173
```

### Production Build
```bash
npm run build            # Build both frontend and backend
npm run start:backend    # Start production backend
# Frontend dist/ is ready for static hosting
```

---

## Testing

Currently, no test framework is configured. Recommended setup:
- **Backend**: Jest with Supertest for API testing
- **Frontend**: Vitest + React Testing Library

---

## Common Issues

### MongoDB Connection Error
```
⚠️ Error: MongoDB connection failed
```
- Ensure MongoDB is running locally on port 27017
- Check `.env` MONGODB_URI is correct
- For Docker: ensure `docker-compose up` was successful

### CORS Error from Frontend
```
⚠️ Access-Control-Allow-Origin header missing
```
- Verify backend is running on port 5000
- Check CORS_ORIGIN in backend/.env matches frontend URL
- Ensure frontend makes requests to correct API URL

### Port Already in Use
```
⚠️ Error: listen EADDRINUSE: address already in use :::5000
```
- Kill process: `lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9`
- Or change PORT in backend/.env

---

## Next Steps

- [ ] Implement frontend components and pages
- [ ] Integrate React Router for navigation
- [ ] Add Tailwind CSS styling
- [ ] Setup Axios API client in frontend
- [ ] Implement Socket.io chat functionality
- [ ] Add unit and integration tests
- [ ] Setup CI/CD pipeline
- [ ] Deploy to production (AWS/Heroku/Vercel)

---

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "feat: your feature"`
3. Run linting: `npm run lint`
4. Push and create a Pull Request

---

## License

Proprietary - BuildHub 2025
