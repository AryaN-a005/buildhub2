import { useState, useEffect } from 'react';
import axiosInstance from '../services/axios';
import type { Project } from '../types';
import { Rating } from './Rating';

const TrendingProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await axiosInstance.get('/projects/trending');
        setProjects(data.projects || []);
      } catch (error) {
        console.error('Failed to fetch projects', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Trending Projects</h2>
        <p className="text-gray-400 text-center py-8">Loading projects...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Trending Projects</h2>
      <div className="space-y-4">
        {projects.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No projects available.</p>
        ) : (
          projects.map((project) => (
            <div
              key={project._id}
              className="bg-card-bg border border-dark-card rounded-lg p-6 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start gap-4 mb-3">
                {project.thumbnail ? (
                  <img 
                    src={project.thumbnail} 
                    alt={project.title} 
                    className="w-16 h-12 rounded object-cover border border-white/10 shrink-0" 
                  />
                ) : (
                  <div className="text-xs w-16 h-12 flex items-center justify-center bg-white/5 rounded border border-white/10 shrink-0 text-gray-500 font-mono">
                    IMG
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    {project.requiredTechStack.join(' • ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-gray-400">
                  {project.members.length} members
                </span>
                <Rating 
                  initialRating={project.averageRating} 
                  totalRatings={project.totalRatings}
                  readonly 
                  size="sm"
                  showCount={false}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TrendingProjects;
