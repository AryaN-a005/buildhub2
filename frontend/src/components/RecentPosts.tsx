import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../services/axios';
import type { Post } from '../types';

interface RecentPostsProps {
  showTitle?: boolean;
  variant?: 'default' | 'landing';
}

const postTypeClasses: Record<Post['type'], string> = {
  POST: 'bg-heirlock-blue text-dark',
  QUESTION: 'bg-heirlock-yellow text-dark',
  NEWS: 'bg-heirlock-pink text-dark',
  UPDATE: 'bg-heirlock-green text-dark',
};

const RecentPosts = ({ showTitle = true, variant = 'default' }: RecentPostsProps) => {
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

  const isLanding = variant === 'landing';

  if (loading) {
    return (
      <div>
        {showTitle && <h2 className="mb-6 text-2xl font-bold text-white">Recent Posts</h2>}
        <p className={`py-8 text-center ${isLanding ? 'text-dark/60' : 'text-gray-400'}`}>Loading posts...</p>
      </div>
    );
  }

  return (
    <div>
      {showTitle && <h2 className={`mb-6 text-2xl font-bold ${isLanding ? 'text-dark' : 'text-white'}`}>Recent Posts</h2>}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <p className={`py-8 text-center ${isLanding ? 'text-dark/60' : 'text-gray-400'}`}>No posts yet.</p>
        ) : (
          posts.map((post) => (
            <Link
              to={`/posts/${post._id}`}
              key={post._id}
              className={
                isLanding
                  ? 'group block rounded-[1.7rem] border-2 border-dark bg-white p-6 shadow-[8px_8px_0_#1A1A1A] transition duration-200 hover:-translate-y-1'
                  : 'block rounded-lg border-l-4 border-primary bg-card-bg p-6 transition-colors hover:border-accent'
              }
            >
              <div className="mb-3 flex items-start justify-between gap-4">
                <div>
                  <h3 className={`text-lg font-semibold ${isLanding ? 'text-dark' : 'text-white'}`}>
                    {post.title || post.content.substring(0, 50)}
                  </h3>
                  <p className={`mt-2 text-sm ${isLanding ? 'text-dark/60' : 'text-gray-400'}`}>
                    {post.tags.slice(0, 3).join(' • ')}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] ${
                    isLanding ? postTypeClasses[post.type] : 'bg-primary/20 text-primary'
                  }`}
                >
                  {post.type}
                </span>
              </div>

              <p className={`mt-4 text-sm leading-7 ${isLanding ? 'text-dark/75' : 'text-gray-300'}`}>
                {post.content.length > 140 ? `${post.content.slice(0, 140)}...` : post.content}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-3 py-1 text-[11px] font-mono uppercase tracking-[0.12em] ${
                      isLanding ? 'border border-dark/15 bg-cream text-dark/70' : 'border border-gh bg-secondary text-gray-400'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className={`mt-5 flex items-center justify-between gap-3 border-t pt-4 ${isLanding ? 'border-border-gray' : 'border-gh'}`}>
                <div className="flex items-center gap-3">
                  <img
                    src={post.author.avatar || 'https://placehold.co/48x48/F5F3C1/1A1A1A?text=BH'}
                    alt={post.author.username}
                    className={`h-10 w-10 rounded-full object-cover ${isLanding ? 'border-2 border-dark' : ''}`}
                  />
                  <div>
                    <span className={`block text-sm font-medium ${isLanding ? 'text-dark' : 'text-gray-300'}`}>
                      {post.author.username}
                    </span>
                    <span className={`text-xs ${isLanding ? 'text-dark/55' : 'text-gray-500'}`}>
                      {post.commentCount} comments
                    </span>
                  </div>
                </div>

                <span className={`text-xs font-mono uppercase tracking-[0.18em] ${isLanding ? 'text-dark/55' : 'text-gray-500'}`}>
                  Open thread
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentPosts;
