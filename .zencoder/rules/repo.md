---
description: Repository Information Overview
alwaysApply: true
---

# BuildHub - Developer Collaboration Platform

## Summary
BuildHub is a full-stack monorepo project featuring a **React + TypeScript + Vite frontend** and a **Node.js + Express + MongoDB backend**. The platform enables developers to share project ideas, discover collaborators, form teams (max 4 members), collaborate via real-time chat, and engage in community discussions. The project includes Docker containerization, JWT authentication, and WebSocket support for real-time messaging.

## Repository Structure
- **Root Level**: Monorepo orchestration with shared npm scripts for building and development
- **`frontend/` (src/ directory)**: React 19 application with TypeScript and Vite
- **`backend/`**: Node.js/Express REST API with MongoDB persistence and Socket.io integration
- **Docker Support**: `docker-compose.yml` for MongoDB + backend, individual Dockerfile for backend

### Main Components
- **Frontend**: React + TypeScript + Vite for development and building
- **Backend API**: Express.js REST API with comprehensive endpoint coverage
- **Database**: MongoDB with Mongoose ORM
- **Real-Time**: Socket.io for project chat rooms with JWT authentication
- **Authentication**: JWT-based with access/refresh tokens and bcrypt password hashing

## Language & Runtime

**Languages**: TypeScript (frontend & backend), JavaScript  
**Node.js Version**: >=22.0.0  
**TypeScript Version**: ~5.8.3  

**Frontend Build System**: Vite 7.0.4  
**Backend Build System**: TypeScript Compiler (tsc)  

**Module Systems**:
- Frontend: ES modules (`"type": "module"`)
- Backend: CommonJS (compiled target for production; dev uses ts-node with ESM loader)

## Dependencies

### Frontend
**Main Dependencies**:
- react (^19.1.0)
- react-dom (^19.1.0)

**Development Dependencies**:
- @vitejs/plugin-react (^4.6.0)
- vite (^7.0.4)
- typescript (~5.8.3)
- eslint, @eslint/js, typescript-eslint, eslint-plugin-react-*
- @types/react, @types/react-dom

### Backend
**Main Dependencies**:
- express (^4.18.2)
- mongoose (^8.0.0)
- bcrypt (^5.1.1)
- jsonwebtoken (^9.0.0)
- socket.io (^4.7.0)
- dotenv (^16.3.1)
- cors, helmet, express-async-errors

**Development Dependencies**:
- typescript (~5.8.3)
- ts-node (^10.9.2)
- @types/node, @types/express, @types/bcrypt, @types/jsonwebtoken
- eslint, @eslint/js, typescript-eslint

## Build & Installation

### Root Level
```bash
npm install                    # Install root and frontend dependencies
cd backend && npm install && cd ..  # Install backend dependencies
npm run build                  # Build both frontend and backend
npm run build:frontend         # Build frontend only (Vite)
npm run build:backend          # Build backend only (tsc)
```

### Backend Compilation
```bash
cd backend
npm run build                  # Compiles TypeScript to dist/
tsc                           # Manual TypeScript compilation
tsc --noEmit                  # Type checking without output
```

### Development Workflow

**Option 1: Separate Terminals**
```bash
npm run dev:frontend          # Vite dev server on http://localhost:5173
npm run dev:backend           # Backend on http://localhost:5000
```

**Option 2: Concurrent (Known Issue)**
```bash
npm run dev                   # Runs both concurrently using concurrently package
                              # Note: ts-node ESM loader has circular dependency issue
```

**Option 3: Workaround for Development**
```bash
npm run build:backend && npm start:backend  # Use compiled version
npm run dev:frontend                        # In another terminal
```

**Option 4: Docker Stack**
```bash
npm run dev:docker            # Starts MongoDB + backend containers
npm run dev:frontend          # Run frontend separately
```

## Docker

**Dockerfile**: `backend/Dockerfile`

**Backend Image**:
- Base: `node:22-alpine`
- Port: 5000 (configurable via PORT env var)
- Entry: `node dist/server.js`
- Mode: Production (compiled CommonJS)

**Docker Compose Services**:
- **mongodb**: mongo:7-alpine with persistent volumes
  - Port: 27017
  - Auth: root/password (dev only)
  - Database: buildhub
  - Health check included
- **backend**: Custom image built from `backend/Dockerfile`
  - Port: 5000 (maps to 5000)
  - Environment: NODE_ENV, PORT, MONGODB_URI, JWT_SECRET, CORS_ORIGIN
  - Depends on: MongoDB (with health check)

**Network**: `buildhub-network` (bridge)

## Entry Points & Configuration

### Frontend
- **Main Entry**: `src/main.tsx`
- **App Component**: `src/App.tsx`
- **Configuration**: `vite.config.ts`, `tsconfig.app.json`, `index.html`

### Backend
- **Server Entry**: `backend/src/server.ts`
- **Application Setup**: `backend/src/app.ts`
- **Configuration**: `backend/tsconfig.json`
- **Environment**: `backend/.env` (variables: MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET, PORT, CORS_ORIGIN)

### Backend Architecture
**Controllers**: 5 modules (Auth, User, Project, Post, Message)  
**Services**: 5 modules (Auth, User, Project, Post, Message)  
**Models**: 4 Mongoose schemas (User, Project, Message, Post)  
**Routes**: 5 route modules (auth, users, projects, posts, messages)  
**Middleware**: Authentication (JWT), Error handler with custom AppError  
**Sockets**: `backend/src/sockets/chatSocket.ts` for real-time project chat  

## Testing

**No testing framework configured yet** in either frontend or backend. Manual testing has been performed:
- Health check: Verified 200 OK response
- User registration/login: Validated JWT token generation
- MongoDB connection: Confirmed successful
- Password hashing: Bcrypt verified
- Socket.io: Server ready status confirmed

## Development Notes

### Known Issues
- **Development Mode**: `npm run dev` using `node --loader ts-node/esm` encounters an `ERR_REQUIRE_CYCLE_MODULE` error due to circular dependencies in TypeScript source when loaded with ESM loader
- **Workaround**: Use compiled version with `npm run build:backend && npm start:backend` for development

### Configuration Files
- Root: `.env` (not present, backend only)
- Backend: `backend/.env` and `backend/.env.example`
- Build: `tsconfig.json` (references), `tsconfig.app.json`, `tsconfig.node.json`, `backend/tsconfig.json`
- Linting: Root `eslint.config.js`, backend `eslint.config.js`

### Package Manager
- npm (v10+, recommended for Node.js 22.x)

### Node Engine
- Minimum: Node.js 22.0.0
