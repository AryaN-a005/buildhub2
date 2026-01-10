import { io, Socket } from 'socket.io-client';
import type { Message } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// Remove /api from the end to get the base URL
const SOCKET_URL = API_URL.replace(/\/api$/, '');

class SocketService {
  public socket: Socket | null = null;

  connect() {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (this.socket && this.socket.connected) return;

    this.socket = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinProject(projectId: string) {
    if (this.socket) {
      this.socket.emit('join-project', projectId);
    }
  }

  leaveProject(projectId: string) {
    if (this.socket) {
      this.socket.emit('leave-project', projectId);
    }
  }

  sendMessage(projectId: string, content: string) {
    if (this.socket) {
      this.socket.emit('send-message', { projectId, content });
    }
  }

  deleteMessage(projectId: string, messageId: string) {
    if (this.socket) {
      this.socket.emit('delete-message', { projectId, messageId });
    }
  }

  onNewMessage(callback: (message: Message) => void) {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  onMessageDeleted(callback: (data: { messageId: string }) => void) {
    if (this.socket) {
      this.socket.on('message-deleted', callback);
    }
  }
  
  offMessageDeleted(callback?: (data: { messageId: string }) => void) {
    if (this.socket) {
      if (callback) {
        this.socket.off('message-deleted', callback);
      } else {
        this.socket.off('message-deleted');
      }
    }
  }

  offNewMessage(callback?: (message: Message) => void) {
      if (this.socket) {
          if (callback) {
            this.socket.off('new-message', callback);
          } else {
            this.socket.off('new-message');
          }
      }
  }

  onProjectJoined(callback: (data: { projectId: string; userId: string }) => void) {
      if (this.socket) {
          this.socket.on('joined-project', callback);
      }
  }

  onError(callback: (error: Error | string) => void) {
      if (this.socket) {
          this.socket.on('error', callback);
      }
  }
}

export default new SocketService();
