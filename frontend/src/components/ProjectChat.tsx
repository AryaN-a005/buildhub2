import { useState, useEffect, useRef } from 'react';
import socketService from '../services/socket';
import axiosInstance from '../services/axios';
import { useAuthStore } from '../app/store';
import Button from './Button';
import type { Message } from '../types';

const ProjectChat = ({ projectId }: { projectId: string }) => {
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
    <div className="flex flex-col h-[500px] bg-dark-card rounded-xl overflow-hidden border border-dark-card">
      <div className="p-4 border-b border-dark-bg bg-dark-card">
        <h3 className="text-lg font-semibold text-white">Project Chat</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
            <p className="text-center text-gray-500">Loading chat...</p>
        ) : (
            messages.map((msg) => {
                const isMe = msg.userId._id === user?._id;
                const username = msg.userId.username;
                const avatar = msg.userId.avatar;

                return (
                    <div key={msg._id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                         <div className="flex-shrink-0">
                             <img 
                                src={avatar || 'https://via.placeholder.com/32'} 
                                alt={username}
                                className="w-8 h-8 rounded-full"
                             />
                         </div>
                         <div className={`max-w-[70%] rounded-lg p-3 relative group/msg ${
                             isMe ? 'bg-primary text-white' : 'bg-dark-bg text-gray-200'
                         }`}>
                             {!isMe && <p className="text-xs text-gray-400 mb-1">{username}</p>}
                             {isMe && (
                                 <button 
                                     onClick={() => handleDeleteMessage(msg._id)}
                                     className="absolute -left-8 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-500 opacity-0 group-hover/msg:opacity-100 transition-opacity"
                                     title="Delete message"
                                 >
                                     🗑️
                                 </button>
                             )}
                             <p className="break-words">{msg.content}</p>
                             <span className={`text-[10px] block mt-1 text-right ${isMe ? 'text-blue-200' : 'text-gray-500'}`}>
                                 {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </span>
                         </div>
                    </div>
                );
            })
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="p-4 border-t border-dark-bg bg-dark-card">
        <div className="flex gap-2">
            <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-dark-bg text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button variant="primary" type="submit" disabled={!newMessage.trim()}>
                Send
            </Button>
        </div>
      </form>
    </div>
  );
};

export default ProjectChat;
