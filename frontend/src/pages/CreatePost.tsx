import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { MultiImageUpload } from '../components/MultiImageUpload';
import axiosInstance from '../services/axios';
import { useUIStore } from '../app/store';

export default function CreatePost() {
  const navigate = useNavigate();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: 'POST',
    content: '',
    tags: '',
    images: [] as { url: string; publicId: string }[]
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImagesUpload = (files: { url: string; publicId: string }[]) => {
    setFormData(prev => ({ ...prev, images: files }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      addNotification('Please fill in title and content', 'warning');
      return;
    }

    setLoading(true);
    try {
      const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      const imagesArray = formData.images.map(img => img.url);
      const imagePublicIdsArray = formData.images.map(img => img.publicId);

      await axiosInstance.post('/posts', {
        ...formData,
        tags: tagsArray,
        images: imagesArray,
        imagePublicIds: imagePublicIdsArray
      });

      addNotification('Post created successfully!', 'success');
      navigate('/community');
    } catch (error) {
      console.error('Failed to create post', error);
      addNotification('Failed to create post', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">Create New Post</h1>
        
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input-field"
                placeholder="What's on your mind?"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="input-field bg-dark-bg"
              >
                <option value="POST">Post</option>
                <option value="QUESTION">Question</option>
                <option value="NEWS">News</option>
                <option value="UPDATE">Update</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Content
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                className="input-field h-40 resize-y"
                placeholder="Share your thoughts, code, or questions..."
                required
              />
            </div>

            <div>
              <MultiImageUpload 
                label="Add Images"
                onUpload={handleImagesUpload}
                value={formData.images}
                maxFiles={4}
                uploadType="screenshot"
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="input-field"
                placeholder="react, nodejs, help"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="flex-1"
              >
                Create Post
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/community')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
