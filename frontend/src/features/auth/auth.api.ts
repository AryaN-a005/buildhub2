import axiosInstance from '../../services/axios';
import type { User, AuthResponse } from '../../types';

export const authAPI = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await axiosInstance.post('/auth/login', { email, password });
    return data;
  },

  register: async (
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const { data } = await axiosInstance.post('/auth/register', {
      username,
      email,
      password,
    });
    return data;
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post('/auth/logout');
  },

  getCurrentUser: async (): Promise<User> => {
    const { data } = await axiosInstance.get('/users/me');
    return data;
  },

  completeProfile: async (profileData: {
    bio?: string;
    skills?: string[];
    experienceLevel?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    socialLinks?: {
      github?: string;
      linkedin?: string;
      twitter?: string;
      portfolio?: string;
    };
  }): Promise<User> => {
    const { data } = await axiosInstance.put('/users/profile', profileData);
    return data;
  },
};
