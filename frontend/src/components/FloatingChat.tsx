import { useState, useEffect, useRef } from 'react';
import socketService from '../services/socket';
import axiosInstance from '../services/axios';
import { useAuthStore } from '../app/store';
import type { Message } from '../types';

const USER_COLORS = [
  '#3498db', '#2ecc71', '#f1c40f', '#e67e22', '#e74c3c', '#9b59b6', '#e91e63', '#1abc9c',
];

const getUserColor = (userId: string) => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
};

interface FloatingChatProps {
  projectId: string;
  projectName: string;
  memberRoles?: Array<{ userId: string, role: string }>;
}

export default function FloatingChat({ projectId, projectName }: FloatingChatProps) {
  const { user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    socketService.connect();
    socketService.joinProject(projectId);

    const fetchMessages = async () => {
      try {
        const { data } = await axiosInstance.get(`/messages/${projectId}`);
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
      if (!isOpen) setHasNewMessages(true);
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
  }, [projectId, isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setHasNewMessages(false);
    }
  }, [messages, isOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    socketService.sendMessage(projectId, newMessage);
    setNewMessage('');
  };

  const handleDeleteMessage = (messageId: string) => {
    socketService.deleteMessage(projectId, messageId);
  };

  // Toggle Button
  const toggleChat = () => {
    setIsOpen(!isOpen);
    setShowTooltip(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {showTooltip && !isOpen && (
        <div className="mb-2 bg-primary text-white text-xs py-2 px-3 rounded-lg shadow-lg animate-bounce relative mr-2">
          Here's the project chat! Chat with your peers now
          <div className="absolute -bottom-1 right-4 w-2 h-2 bg-primary rotate-45"></div>
        </div>
      )}
      {isOpen && (
        <div className="w-80 md:w-96 h-[500px] bg-[#313338] rounded-2xl shadow-2xl border border-gh overflow-hidden flex flex-col mb-4 animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="p-4 border-b border-gh bg-[#2b2d31] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-gray-400 font-bold">#</span>
              <h3 className="text-sm font-bold text-white truncate max-w-[150px]">{projectName}</h3>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isMe = msg.userId._id === user?._id;
                const prevMsg = messages[index - 1];
                const isSameUser = prevMsg && prevMsg.userId._id === msg.userId._id;
                const timeDiff = prevMsg ? (new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime()) / 1000 / 60 : 60;
                const isGrouped = isSameUser && timeDiff < 5;

                return (
                  <div key={msg._id} className={`group relative flex items-start gap-3 px-2 py-[2px] -mx-2 hover:bg-[#2e3035] transition-colors ${!isGrouped ? 'mt-3' : ''}`}>
                    {!isGrouped ? (
                      <img 
                        src={msg.userId.avatar || 'https://placehold.co/32'} 
                        alt={msg.userId.username}
                        className="w-8 h-8 rounded-full mt-1"
                      />
                    ) : (
                      <div className="w-8 shrink-0 text-[9px] text-gray-500 opacity-0 group-hover:opacity-100 text-center mt-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      {!isGrouped && (
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-bold" style={{ color: getUserColor(msg.userId._id) }}>
                            {msg.userId.username}
                          </span>
                          <span className="text-[9px] text-gray-500">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-start group/msg">
                        <p className="text-gray-300 text-sm break-words whitespace-pre-wrap leading-snug">
                          {msg.content}
                        </p>
                        {isMe && (
                          <button 
                            onClick={() => handleDeleteMessage(msg._id)}
                            className="opacity-0 group-hover/msg:opacity-100 p-1 hover:text-red-500 transition-all"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-[#313338]">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full bg-[#383a40] text-gray-200 text-sm rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </form>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={toggleChat}
        className={`relative p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
          isOpen ? 'bg-gray-700 rotate-90' : 'bg-primary hover:bg-primary-light'
        }`}
      >
        {isOpen ? (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            {hasNewMessages && (
              <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
            )}
          </>
        )}
      </button>
    </div>
  );
}
