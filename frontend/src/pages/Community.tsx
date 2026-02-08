import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Card from '../components/Card';
import PostCard from '../components/PostCard';
import LoginModal from '../components/LoginModal';
import { FilterButton } from '../components/FilterButton';
import Button from '../components/Button';
import axiosInstance from '../services/axios';
import { useAuthStore } from '../app/store';
import type { Post } from '../types';

export default function Community() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('trending');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMessage, setLoginMessage] = useState('Sign in to continue');

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      let endpoint = '/posts';
      if (activeTab === 'trending') {
        endpoint = '/posts/trending';
      } else if (activeTab === 'discussions') {
        endpoint = '/posts?type=QUESTION'; // Assuming 'QUESTION' maps to discussions
      } else {
        // latest
        endpoint = '/posts';
      }

      const { data } = await axiosInstance.get(endpoint);
      const allPosts = data.data || [];
      // Filter out posts that don't have an author (orphaned posts)
      setPosts(allPosts.filter((post: Post) => post.author));
    } catch (error) {
      console.error('Failed to fetch posts', error);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleShowLoginModal = (message?: string) => {
    setLoginMessage(message || 'Sign in to join the community');
    setIsLoginModalOpen(true);
  };

  const handleLike = async (postId: string) => {
    if (!isAuthenticated) {
      handleShowLoginModal('Sign in to like this post');
      return;
    }
    try {
      await axiosInstance.post(`/posts/${postId}/like`);
      // Update local state
      setPosts(posts.map(post => {
        if (post._id === postId) {
          // Toggle like logic locally for immediate feedback
           // Note: Backend toggles. If we don't know if we liked it, we might need to rely on response or check 'isLiked' if backend sends it.
           // Backend 'likePost' returns { post: { _id, likeCount, isLiked } }
           return post; // Will be updated by re-fetching or we should use the response
        }
        return post;
      }));
      // Re-fetch or specific update
      const { data } = await axiosInstance.get(`/posts/${postId}`); // Get updated post
      const updatedPost = data.post || data.data || data;
      setPosts(posts.map(p => p._id === postId ? updatedPost : p)); 
      
      // Optimization: use the response from likePost
      // But getPost response structure might differ from getAllPosts items slightly?
      // Let's just refetch for now or implement better optimistic update later.
      // fetchPosts(); // Removed refetch to avoid double loading if we update locally
    } catch (error) {
      console.error('Failed to like post', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-4">
          <div className="flex-1">
            <h1 className="section-title mb-4">Community</h1>
            <p className="text-muted-text text-lg max-w-2xl">
              Join the conversation, share your ideas, and connect with other developers.
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/create-post" className="w-full sm:w-auto">
              <Button variant="primary" className="w-full sm:px-6">+ Create Post</Button>
            </Link>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 mt-6">
          {[
            { id: 'trending', label: 'Trending' },
            { id: 'latest', label: 'Latest' },
            { id: 'discussions', label: 'Discussions' },
          ].map((tab) => (
            <FilterButton
              key={tab.id}
              label={tab.label}
              isActive={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            <Card>
              <div className="text-center py-12">
                <p className="text-gray-400">Loading posts...</p>
              </div>
            </Card>
          ) : posts.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <p className="text-gray-400">No posts found in this section.</p>
              </div>
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                isAuthenticated={isAuthenticated}
                onLike={() => handleLike(post._id)}
                onComment={() => {
                   navigate(`/posts/${post._id}`);
                }}
                onShowLoginModal={() => handleShowLoginModal('Sign in to interact with posts')}
              />
            ))
          )}
        </div>

        <div className="space-y-6">
           <Card>
            <h3 className="text-lg font-bold text-white mb-4">About Community</h3>
            <p className="text-gray-400 text-sm mb-4">
              BuildHub Community is a place for developers to share projects, ask questions, and find collaborators.
            </p>
            {!isAuthenticated && (
                <button 
                  onClick={() => handleShowLoginModal()}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2 px-4 rounded transition-colors"
                >
                  Join Now
                </button>
            )}
           </Card>

           {/* Placeholder for Trending Projects or other widgets */}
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
