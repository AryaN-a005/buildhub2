export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  PROJECT_DETAILS: '/projects/:id',
  MY_PROJECTS: '/my-projects',
  CREATE_PROJECT: '/create-project',
  COMMUNITY: '/community',
  PROFILE: '/profile/:username',
  SETTINGS: '/settings',
};

export const COLORS = {
  PRIMARY: '#6366F1',
  SECONDARY: '#0F172A',
  CARD_BG: '#020617',
  ACCENT: '#22C55E',
  DARK_BG: '#0F172A',
  DARK_CARD: '#1E293B',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  USERS: {
    GET_PROFILE: '/users/:id',
    UPDATE_PROFILE: '/users/:id',
    GET_PUBLIC_PROFILE: '/users/profile/:username',
  },
  PROJECTS: {
    LIST: '/projects',
    CREATE: '/projects',
    GET: '/projects/:id',
    UPDATE: '/projects/:id',
    DELETE: '/projects/:id',
    MY_PROJECTS: '/projects/my',
  },
  POSTS: {
    LIST: '/posts',
    CREATE: '/posts',
    GET: '/posts/:id',
    UPDATE: '/posts/:id',
    DELETE: '/posts/:id',
  },
  MESSAGES: {
    LIST: '/messages/:roomId',
    SEND: '/messages',
  },
};
