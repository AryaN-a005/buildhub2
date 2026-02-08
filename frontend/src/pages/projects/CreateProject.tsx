import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { FileUpload } from '../../components/FileUpload';
import { useUIStore } from '../../app/store';
import axiosInstance from '../../services/axios';
import { AxiosError } from 'axios';

const CreateProject = () => {
  const navigate = useNavigate();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    longDescription: '',
    thumbnail: '',
    thumbnailPublicId: '',
    synopsis: '',
    synopsisPublicId: '',
    technologies: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (field: string, url: string, publicId: string) => {
    setFormData(prev => ({ 
      ...prev, 
      [field]: url,
      [`${field}PublicId`]: publicId 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const requiredTechStack = formData.technologies
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t);

      const response = await axiosInstance.post('/projects', {
        title: formData.title,
        description: formData.description,
        longDescription: formData.longDescription,
        thumbnail: formData.thumbnail,
        thumbnailPublicId: formData.thumbnailPublicId,
        synopsis: formData.synopsis,
        synopsisPublicId: formData.synopsisPublicId,
        requiredTechStack,
      });

      addNotification('Project created successfully!', 'success');
      navigate(`/projects/${response.data.project._id}`);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message = axiosError.response?.data?.message || 'Failed to create project';
      addNotification(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">Create New Project</h1>

      <Card className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-white font-semibold mb-2">Project Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input-field"
                placeholder="My Awesome Project"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-white font-semibold mb-2">Short Summary</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input-field"
                placeholder="A brief summary (will show on lists)..."
                rows={2}
                required
              />
            </div>

            <div className="md:col-span-2">
              <FileUpload 
                label="Project Thumbnail (Optional)"
                onUpload={(url, publicId) => handleFileUpload('thumbnail', url, publicId)}
                accept="image/*"
              />
              {formData.thumbnail && (
                <div className="mt-2 relative inline-block">
                  <img src={formData.thumbnail} alt="Thumbnail preview" className="w-32 h-20 object-cover rounded-lg border border-white/10" />
                  <button 
                    type="button"
                    onClick={() => handleFileUpload('thumbnail', '', '')}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <FileUpload 
                label="Project Synopsis (Optional, PDF/Doc/Text)"
                onUpload={(url, publicId) => handleFileUpload('synopsis', url, publicId)}
                accept=".txt,.pdf,.doc,.docx"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-white font-semibold mb-2">Detailed Description</label>
              <textarea
                name="longDescription"
                value={formData.longDescription}
                onChange={handleChange}
                className="input-field"
                placeholder="Detailed explanation, goals, and how to contribute..."
                rows={6}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-white font-semibold mb-2">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                name="technologies"
                value={formData.technologies}
                onChange={handleChange}
                className="input-field"
                placeholder="React, Node.js, MongoDB"
                required
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" variant="primary" loading={loading} className="flex-1">
              Create Project
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/my-projects')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
      </div>
    </div>
  );
};

export default CreateProject;
