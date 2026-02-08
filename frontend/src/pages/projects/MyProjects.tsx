import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuthStore, useUIStore } from '../../app/store';
import axiosInstance from '../../services/axios';
import type { Project } from '../../types';

const MyProjects = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addNotification } = useUIStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await axiosInstance.get('/projects/my-projects');
        setProjects(Array.isArray(data) ? data : data.projects || []);
      } catch (error) {
        const axiosError = error as Record<string, unknown>;
        if (axiosError.code !== 'ERR_CANCELED') {
          addNotification('Failed to load projects', 'error');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [addNotification]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-green-500/20 text-green-400';
      case 'TEAM_FULL':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'IN_PROGRESS':
        return 'bg-blue-500/20 text-blue-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const pendingRequests = (project: Project) =>
    project.joinRequests?.filter((req) => req.status === 'PENDING').length || 0;

  const isOwner = (project: Project) => {
    if (!project.owner) return false;
    const ownerId = typeof project.owner === 'string' ? project.owner : project.owner._id;
    return ownerId === user?._id;
  };

  if (loading) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">Loading...</p>
      </Card>
    );
  }

  if (projects.length === 0) {
    return (
      <Card>
        <div className="text-center py-12">
          <p className="text-gray-400 mb-4">You haven't created or joined any projects yet.</p>
          <Link to="/create-project">
            <Button variant="primary">Create Your First Project</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">My Projects</h1>
        <Link to="/create-project">
          <Button variant="primary" className="px-6">+ New Project</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <Card key={project._id} className="h-full hover:border-primary/50 transition-colors cursor-pointer flex flex-col overflow-hidden">
            {project.thumbnail && (
              <div className="h-40 w-full overflow-hidden border-b border-dark-card">
                <img crossOrigin="anonymous" 
                  src={project.thumbnail} 
                  alt={project.title} 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" 
                />
              </div>
            )}
            <div className="flex-1 p-6">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="text-lg font-bold text-white flex-1">{project.title}</h3>
                {isOwner(project) && (
                  <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full">
                    Owner
                  </span>
                )}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full inline-block mb-3 ${getStatusColor(project.status)}`}>
                {project.status}
              </span>
              <p className="text-gray-400 text-sm mb-4 line-clamp-3">{project.description}</p>

              <div className="mb-3">
                <div className="flex items-center gap-1 text-sm text-gray-300 mb-2">
                  <span>👥</span>
                  <span>{(project.members?.length || 0)}/4 members</span>
                </div>
                {isOwner(project) && pendingRequests(project) > 0 && (
                  <div className="flex items-center gap-1 text-sm text-yellow-400">
                    <span>📋</span>
                    <span>{pendingRequests(project)} pending request{pendingRequests(project) !== 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>

              {project.requiredTechStack?.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-4">
                  {project.requiredTechStack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="text-xs bg-primary/20 text-primary px-2 py-1 rounded"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.requiredTechStack.length > 3 && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                      +{project.requiredTechStack.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => navigate(`/projects/${project._id}`)}
              >
                View
              </Button>
              {isOwner(project) && (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate(`/projects/${project._id}/manage`)}
                >
                  Manage
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MyProjects;
