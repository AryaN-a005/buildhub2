import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../services/axios';
import type { Project } from '../types';
import { Rating } from './Rating';

interface TrendingProjectsProps {
  showTitle?: boolean;
  variant?: 'default' | 'landing';
}

const statusClasses: Record<Project['status'], string> = {
  OPEN: 'bg-heirlock-green text-dark',
  TEAM_FULL: 'bg-heirlock-red text-dark',
  IN_PROGRESS: 'bg-heirlock-blue text-dark',
  COMPLETED: 'bg-heirlock-yellow text-dark',
};

const TrendingProjects = ({ showTitle = true, variant = 'default' }: TrendingProjectsProps) => {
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

  const isLanding = variant === 'landing';

  if (loading) {
    return (
      <div>
        {showTitle && <h2 className="mb-6 text-2xl font-bold text-white">Trending Projects</h2>}
        <p className={`py-8 text-center ${isLanding ? 'text-dark/60' : 'text-gray-400'}`}>Loading projects...</p>
      </div>
    );
  }

  return (
    <div>
      {showTitle && <h2 className={`mb-6 text-2xl font-bold ${isLanding ? 'text-dark' : 'text-white'}`}>Trending Projects</h2>}
      <div className="space-y-4">
        {projects.length === 0 ? (
          <p className={`py-8 text-center ${isLanding ? 'text-dark/60' : 'text-gray-400'}`}>No projects available.</p>
        ) : (
          projects.map((project) => (
            <Link
              to={`/projects/${project._id}`}
              key={project._id}
              className={
                isLanding
                  ? 'block rounded-[1.7rem] border-2 border-dark bg-cream p-6 shadow-[8px_8px_0_#1A1A1A] transition duration-200 hover:-translate-y-1'
                  : 'block rounded-lg border border-dark-card bg-card-bg p-6 transition-colors hover:border-primary/50'
              }
            >
              <div className="mb-3 flex items-start gap-4">
                {project.thumbnail ? (
                  <img 
                    src={project.thumbnail} 
                    alt={project.title} 
                    className={`h-14 w-20 shrink-0 rounded-2xl object-cover ${isLanding ? 'border-2 border-dark' : 'border border-white/10'}`}
                  />
                ) : (
                  <div
                    className={`flex h-14 w-20 shrink-0 items-center justify-center rounded-2xl text-xs font-mono ${
                      isLanding ? 'border-2 border-dark bg-white text-dark/55' : 'border border-white/10 bg-white/5 text-gray-500'
                    }`}
                  >
                    IMG
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className={`text-lg font-semibold ${isLanding ? 'text-dark' : 'text-white'}`}>{project.title}</h3>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] ${isLanding ? statusClasses[project.status] : 'bg-primary/20 text-primary'}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className={`mt-2 text-sm ${isLanding ? 'text-dark/65' : 'text-gray-400'}`}>
                    {project.requiredTechStack.slice(0, 3).join(' • ')}
                  </p>
                </div>
              </div>

              <p className={`text-sm leading-7 ${isLanding ? 'text-dark/75' : 'text-gray-300'}`}>
                {project.description.length > 120 ? `${project.description.slice(0, 120)}...` : project.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.requiredTechStack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className={`rounded-full px-3 py-1 text-[11px] font-mono uppercase tracking-[0.12em] ${
                      isLanding ? 'border border-dark/15 bg-white text-dark/70' : 'border border-gh bg-secondary text-gray-400'
                    }`}
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className={`mt-5 flex items-center justify-between gap-4 border-t pt-4 ${isLanding ? 'border-border-gray' : 'border-gh'}`}>
                <div>
                  <span className={`block text-sm font-medium ${isLanding ? 'text-dark' : 'text-gray-300'}`}>
                    {project.members.length} members
                  </span>
                  <span className={`text-xs ${isLanding ? 'text-dark/55' : 'text-gray-500'}`}>
                    by {project.owner.username}
                  </span>
                </div>
                <Rating 
                  initialRating={project.averageRating} 
                  totalRatings={project.totalRatings}
                  readonly 
                  size="sm"
                  showCount={false}
                />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default TrendingProjects;
