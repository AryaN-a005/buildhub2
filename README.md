# BuildHub - Developer Collaboration Platform

BuildHub is a professional platform designed for software developers to collaborate on technical projects. It facilitates project sharing, contributor discovery, team formation, and real-time communication through a centralized technical community.

## System Prerequisites

- Node.js version 22.0.0 or higher
- MongoDB version 7.0 or higher
- Docker and Docker Compose (optional)

## Installation and Configuration

### 1. Dependency Installation
Execute the following command at the root directory to install orchestration dependencies:
```bash
npm install
```

Install backend-specific dependencies:
```bash
cd backend && npm install && cd ..
```

### 2. Environment Configuration
Create a `.env` file in the `backend/` directory by duplicating the provided template:
```bash
cp backend/.env.example backend/.env
```

Configure the following variables in `backend/.env`:
- **MONGODB_URI**: Connection string for the MongoDB instance.
- **JWT_SECRET**: Primary secret key for JSON Web Token generation.
- **JWT_REFRESH_SECRET**: Secret key for JWT refresh token generation.
- **PORT**: Backend server port (default: 5000).
- **CORS_ORIGIN**: Authorized frontend origin URL (default: http://localhost:5173).

## Development Environment

### Simultaneous Execution
The following command initiates both the frontend and backend services concurrently:
```bash
npm run dev
```

### Isolated Execution
To run services in separate terminal sessions:
- **Frontend**: `npm run dev:frontend`
- **Backend**: `npm run dev:backend`

### Containerized Development
To deploy the backend and database via Docker Compose:
```bash
npm run dev:docker
```

## Security and Production Readiness

The platform incorporates several security measures for production environments:

- **Environment Protection**: All sensitive `.env` files and configuration directories (including `.zencoder`) are excluded from version control via `.gitignore`.
- **API Security**: 
    - Helmet.js is utilized to secure HTTP headers.
    - CORS is configured to restrict access to authorized origins.
    - Rate limiting is implemented for all API endpoints, with stricter limits on authentication and file upload routes.
- **Database Performance**: Critical fields, such as project ownership and chat message timestamps, are indexed to optimize query performance and prevent bottlenecks.
- **Graceful Shutdown**: The backend server handles SIGINT and SIGTERM signals to ensure proper closure of database connections and active sockets.

## Build Process

To generate production-ready builds for both services:
```bash
npm run build
```

The resulting files will be located in the `dist/` directory of the respective service folders.

## Code Quality Standards

The project enforces strict code quality through ESLint and TypeScript validation:
- **Linting**: `npm run lint`
- **Type Checking**: `npm run type-check`

## Project Architecture

```
buildhub/
├── frontend/                # React + TypeScript Frontend
│   ├── src/
│   │   ├── api/             # API services
│   │   ├── components/      # UI components
│   │   ├── pages/           # Application views
│   │   └── services/        # External service integrations
├── backend/                 # Node.js + Express Backend
│   ├── src/
│   │   ├── config/          # System configuration
│   │   ├── models/          # Data schemas
│   │   ├── controllers/     # Request orchestration
│   │   ├── middleware/      # Security and logic filters
│   │   └── sockets/         # Real-time event handling
```

## License

Proprietary - BuildHub 2025

