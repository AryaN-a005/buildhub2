import { useState, useEffect, useRef } from 'react';
import socketService from '../services/socket';
import axiosInstance from '../services/axios';
import { useAuthStore } from '../app/store';
import Button from './Button';
import TrashIcon from '../icons/trash';
import type { Message } from '../types';

const USER_COLORS = [
  '#3498db', // Blue
  '#2ecc71', // Green
  '#f1c40f', // Yellow
  '#e67e22', // Orange
  '#e74c3c', // Red
  '#9b59b6', // Purple
  '#e91e63', // Pink
  '#1abc9c', // Cyan
];

const getUserColor = (userId: string) => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
};

const ProjectChat = ({ projectId, memberRoles }: { projectId: string, memberRoles?: Array<{ userId: string, role: string }> }) => {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socketService.connect();
    socketService.joinProject(projectId);

    const fetchMessages = async () => {
      try {
        const { data } = await axiosInstance.get(`/messages/${projectId}`);
        // API returns reversed array (oldest first) due to .then(messages => messages.reverse()) in backend
        setMessages(data.data);
      } catch (error) {
        console.error('Failed to fetch messages', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    const handleNewMessage = (message: Message) => {
        setMessages((prev) => [...prev, message]);
    };

    const handleMessageDeleted = ({ messageId }: { messageId: string }) => {
        setMessages((prev) => prev.filter(m => m._id !== messageId));
    };

    socketService.onNewMessage(handleNewMessage);
    socketService.onMessageDeleted(handleMessageDeleted);

    return () => {
      socketService.leaveProject(projectId);
      socketService.offNewMessage(handleNewMessage);
      socketService.offMessageDeleted(handleMessageDeleted);
    };
  }, [projectId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    socketService.sendMessage(projectId, newMessage);
    setNewMessage('');
  };

  const handleDeleteMessage = (messageId: string) => {
    socketService.deleteMessage(projectId, messageId);
  };

  return (
    <div className="flex flex-col h-[600px] bg-secondary rounded-xl overflow-hidden border border-gh">
      <div className="p-4 border-b border-gh bg-secondary shadow-sm flex items-center gap-3">
        <span className="text-2xl text-muted-text">#</span>
        <h3 className="text-base font-bold text-white tracking-wide">project-chat</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
        {loading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="text-muted-text text-sm font-medium">Loading history...</p>
            </div>
        ) : (
            messages.map((msg, index) => {
                const isMe = msg.userId._id === user?._id;
                const username = msg.userId.username;
                const avatar = msg.userId.avatar;
                
                // Group messages from same user within 5 minutes
                const prevMsg = messages[index - 1];
                const isSameUser = prevMsg && prevMsg.userId._id === msg.userId._id;
                const timeDiff = prevMsg ? (new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime()) / 1000 / 60 : 60;
                const isGrouped = isSameUser && timeDiff < 5;

                return (
                    <div 
                        key={msg._id} 
                        className={`group relative flex items-start gap-4 px-4 py-[2px] -mx-4 hover:bg-card-bg transition-colors ${!isGrouped ? 'mt-4' : ''}`}
                    >
                        {!isGrouped ? (
                            <div className="flex-shrink-0 mt-1">
                                <img 
                                    src={avatar || 'https://placehold.co/40'} 
                                    alt={username}
                                    className="w-10 h-10 rounded-full hover:shadow-lg transition-shadow cursor-pointer"
                                />
                            </div>
                        ) : (
                            <div className="w-10 flex-shrink-0 text-[10px] text-muted-text opacity-0 group-hover:opacity-100 text-center mt-1">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                            </div>
                        )}

                        <div className="flex-1 min-w-0">
                            {!isGrouped && (
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span 
                                        className="font-bold hover:underline cursor-pointer"
                                        style={{ color: getUserColor(msg.userId._id) }}
                                    >
                                        {username}
                                    </span>
                                    {memberRoles?.find(mr => mr.userId === msg.userId._id) && (
                                        <span className="text-[10px] bg-card-bg text-muted-text px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                            {memberRoles.find(mr => mr.userId === msg.userId._id)?.role}
                                        </span>
                                    )}
                                    <span className="text-[10px] text-muted-text font-medium">
                                        {new Date(msg.createdAt).toLocaleDateString() === new Date().toLocaleDateString() 
                                            ? `Today at ${new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                            : new Date(msg.createdAt).toLocaleDateString()
                                        }
                                    </span>
                                </div>
                            )}
                            <div className="flex items-start justify-between gap-4">
                                <p className="text-[#dbdee1] leading-[1.375rem] break-words whitespace-pre-wrap">
                                    {msg.content}
                                </p>
                                
                                {isMe && (
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-2 bg-secondary border border-gh rounded shadow-xl flex overflow-hidden">
                                        <button 
                                            onClick={() => handleDeleteMessage(msg._id)}
                                            className="p-2 hover:bg-[#da373c] text-muted-text hover:text-white transition-colors"
                                            title="Delete Message"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="px-4 pb-6 pt-2 bg-secondary">
        <div className="relative flex items-center">
            <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={`Message #project-chat`}
                className="w-full bg-card-bg text-[#dbdee1] text-sm rounded-lg px-4 py-3 focus:outline-none placeholder-muted-text focus:ring-1 focus:ring-primary/30"
            />
            <div className="absolute right-3 flex items-center gap-2">
                <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={!newMessage.trim()}
                    className="!py-1.5 !px-3 !text-xs !rounded-md"
                >
                    Send
                </Button>
            </div>
        </div>
      </form>
    </div>
  );
};

export default ProjectChat;
