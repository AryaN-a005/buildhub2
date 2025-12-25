import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import PostCard from '../components/PostCard';
import LoginModal from '../components/LoginModal';
import axiosInstance from '../services/axios';
import { useAuthStore } from '../app/store';
import type { Post } from '../types';

export default function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data } = await axiosInstance.get(`/posts/${id}`);
        setPost(data.post || data.data || data);
      } catch (err) {
        console.error('Failed to fetch post', err);
        setError('Failed to load post');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchPost();
  }, [id]);

  const handleShowLoginModal = (message?: string) => {
    setLoginMessage(message || 'Sign in to continue');
    setIsLoginModalOpen(true);
  };

  const handleLike = async () => {
      if (!isAuthenticated) {
        handleShowLoginModal('Sign in to like this post');
        return;
      }
      if (!post) return;

      try {
        await axiosInstance.post(`/posts/${post._id}/like`);
        const { data } = await axiosInstance.get(`/posts/${post._id}`);
        setPost(data.post || data.data || data);
      } catch (error) {
        console.error('Failed to like post', error);
      }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
        handleShowLoginModal('Sign in to comment');
        return;
    }
    if (!commentContent.trim() || !post) return;

    setCommentLoading(true);
    try {
      await axiosInstance.post(`/posts/${post._id}/comment`, { content: commentContent });
      setCommentContent('');
      // Refresh post to show new comment
      const { data } = await axiosInstance.get(`/posts/${post._id}`);
      setPost(data.post || data.data || data);
    } catch (error) {
      console.error('Failed to add comment', error);
    } finally {
      setCommentLoading(false);
    }
  };

  const focusCommentInput = () => {
    commentInputRef.current?.focus();
    commentInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (loading) return <div className="container mx-auto px-4 py-8 text-white">Loading...</div>;
  if (error || !post) return <div className="container mx-auto px-4 py-8 text-red-400">{error || 'Post not found'}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white mb-4">
        ← Back
      </button>
      
      <div className="max-w-3xl mx-auto">
        <PostCard
          post={post}
          isAuthenticated={isAuthenticated}
          onLike={handleLike}
          onComment={focusCommentInput}
          onShowLoginModal={() => handleShowLoginModal('Sign in to interact')}
        />
        
        <div className="mt-8">
            <h3 className="text-xl font-bold text-white mb-6">Comments ({post.commentCount})</h3>
            
            {/* Comment Input */}
            <Card className="mb-6">
              <form onSubmit={handleAddComment}>
                <div className="flex gap-4">
                  <img
                    src={user?.avatar || 'https://via.placeholder.com/150'}
                    alt={user?.username || 'Guest'}
                    className="w-10 h-10 rounded-full flex-shrink-0"
                  />
                  <div className="flex-1">
                    <textarea
                      ref={commentInputRef}
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full bg-dark-bg text-white rounded-lg p-3 border border-dark-card focus:outline-none focus:border-primary resize-none"
                      rows={3}
                    />
                    <div className="flex justify-end mt-2">
                      <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={!commentContent.trim() || commentLoading}
                        loading={commentLoading}
                      >
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </Card>

            {/* Comments List */}
            <div className="space-y-4">
              {post.comments && post.comments.length > 0 ? (
                post.comments.map((comment) => (
                  <div key={comment._id} className="flex gap-4 p-4 bg-dark-card rounded-lg border border-dark-card/50">
                    <img
                      src={comment.userId.avatar || 'https://via.placeholder.com/150'}
                      alt={comment.userId.username}
                      className="w-8 h-8 rounded-full flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-white text-sm">{comment.userId.username}</span>
                        <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-gray-300 text-sm whitespace-pre-wrap">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <Card>
                  <p className="text-gray-400 text-center py-4">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                </Card>
              )}
            </div>
        </div>
      </div>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        message={loginMessage}
      />
    </div>
  );
}
