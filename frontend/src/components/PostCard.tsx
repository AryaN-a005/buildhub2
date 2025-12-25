import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from './Card';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
  isAuthenticated: boolean;
  onLike?: () => void;
  onComment?: () => void;
  onShowLoginModal?: () => void;
}

const PostCard = ({
  post,
  isAuthenticated,
  onLike,
  onComment,
  onShowLoginModal,
}: PostCardProps) => {
  const [showFullContent, setShowFullContent] = useState(false);

  const content = post.content || '';
  const contentPreview = content.length > 300 ? content.substring(0, 300) + '...' : content;

  const handleCommentClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onComment?.();
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      onShowLoginModal?.();
      return;
    }
    onLike?.();
  };

  return (
    <Card className="hover:border-primary/50 transition-colors">
      <div className="flex gap-4 mb-4">
        <Link to={`/profile/${post.author.username}`}>
          <img
            src={post.author.avatar || 'https://via.placeholder.com/150'}
            alt={post.author.username}
            className="w-10 h-10 rounded-full flex-shrink-0 hover:opacity-80 transition-opacity"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0 flex-1">
              <Link to={`/profile/${post.author.username}`} className="hover:text-primary transition-colors">
                <p className="font-semibold text-white truncate">{post.author.username}</p>
              </Link>
              <p className="text-sm text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</p>
            </div>
            <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full flex-shrink-0">
              {post.type}
            </span>
          </div>
        </div>
      </div>

      <Link to={`/posts/${post._id}`} className="block group">
        {post.title && (
          <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
        )}

        <p className="text-gray-300 mb-4 whitespace-pre-wrap line-clamp-5">
          {showFullContent ? content : contentPreview}
        </p>
      </Link>

      {content.length > 300 && (
        <button
          onClick={() => setShowFullContent(!showFullContent)}
          className="text-primary hover:text-primary-light text-sm mb-4 transition-colors"
        >
          {showFullContent ? 'Show less' : 'Show more'}
        </button>
      )}

      {post.images && post.images.length > 0 && (
        <Link to={`/posts/${post._id}`} className="block mb-4 space-y-2">
          {post.images.map((img, idx) => (
            <img 
              key={idx} 
              src={img} 
              alt={`Post attachment ${idx + 1}`} 
              className="rounded-lg w-full max-h-96 object-cover border border-dark-card hover:opacity-95 transition-opacity"
            />
          ))}
        </Link>
      )}

      {post.tags && post.tags.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-1 bg-dark-card text-gray-400 rounded-lg hover:text-primary transition-colors cursor-pointer"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-6 text-gray-400 pt-4 border-t border-dark-card">
        <button
          onClick={handleLikeClick}
          className="hover:text-primary transition-colors flex items-center gap-2 group"
        >
          <span className="group-hover:scale-110 transition-transform">👍</span>
          <span className="group-hover:text-primary">{post.likeCount}</span>
        </button>
        <button
          onClick={handleCommentClick}
          className="hover:text-primary transition-colors flex items-center gap-2 group"
        >
          <span className="group-hover:scale-110 transition-transform">💬</span>
          <span className="group-hover:text-primary">{post.commentCount}</span>
        </button>
      </div>
    </Card>
  );
};

export default PostCard;
