import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { FileUpload } from '../../components/FileUpload';
import { MultiImageUpload } from '../../components/MultiImageUpload';
import { useUIStore } from '../../app/store';
import axiosInstance from '../../services/axios';

const CreateProject = () => {
  const navigate = useNavigate();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    longDescription: '',
    synopsis: '',
    projectReport: '',
    media: [] as string[],
    technologies: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (field: string, url: string) => {
    setFormData(prev => ({ ...prev, [field]: url }));
  };

  const handleMediaUpload = (urls: string[]) => {
    setFormData(prev => ({ ...prev, media: urls }));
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
        synopsis: formData.synopsis,
        projectReport: formData.projectReport,
        media: formData.media,
        requiredTechStack,
      });

      addNotification('Project created successfully!', 'success');
      navigate(`/projects/${response.data.project._id}`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create project';
      addNotification(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="section-title">Create New Project</h1>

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

            <FileUpload 
              label="Project Synopsis (Text/PDF)"
              onUpload={(url) => handleFileUpload('synopsis', url)}
              accept=".txt,.pdf,.doc,.docx"
            />

            <FileUpload 
              label="Initial Project Report"
              onUpload={(url) => handleFileUpload('projectReport', url)}
              accept=".pdf,.doc,.docx"
            />

            <div className="md:col-span-2">
              <MultiImageUpload 
                label="Project Media / Screenshots"
                onUpload={handleMediaUpload}
                maxFiles={4}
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
  );
};

export default CreateProject;
