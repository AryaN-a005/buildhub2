import { useState, useEffect } from 'react';
import axiosInstance from '../services/axios';
import type { Post } from '../types';

const RecentPosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axiosInstance.get('/posts');
        const postsArray = Array.isArray(data.data) ? data.data : [];
        // Filter out orphaned posts and take first 3
        const validPosts = postsArray.filter((post: Post) => post.author);
        setPosts(validPosts.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch posts', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Recent Posts</h2>
        <p className="text-gray-400 text-center py-8">Loading posts...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Recent Posts</h2>
      <div className="space-y-4">
        {posts.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No posts yet.</p>
        ) : (
          posts.map((post) => (
            <div
              key={post._id}
              className="bg-card-bg border-l-4 border-primary rounded-lg p-6 hover:border-accent transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">{post.title || post.content.substring(0, 50)}</h3>
                  <p className="text-sm text-gray-400 mt-1">{post.tags.join(' • ')}</p>
                </div>
                <span className="text-xs px-3 py-1 bg-primary/20 text-primary rounded-full">
                  {post.type}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <img
                  src={post.author.avatar || 'https://placehold.co/32'}
                  alt={post.author.username}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm text-gray-400">{post.author.username}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentPosts;
