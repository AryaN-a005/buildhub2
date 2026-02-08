import { Link } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import { StatCard } from "../components/StatCard";
import { SuggestedProjects } from "../components/SuggestedProjects";
import { useState, useEffect } from "react";
import axiosInstance from "../services/axios";
import type { Project } from "../types";

import { useAuthStore } from "../app/store";

export default function Dashboard() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [recommendedProjects, setRecommendedProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [myProjectsRes, recommendedRes] = await Promise.all([
          axiosInstance.get('/projects/my-projects'),
          axiosInstance.get('/projects', {
            params: {
              status: 'OPEN',
              techStack: user?.skills,
              limit: 5
            }
          })
        ]);

        setProjects(myProjectsRes.data.projects || myProjectsRes.data.data || []);
        
        // Filter out projects where the user is already a member or owner
        const recommendations = (recommendedRes.data.projects || []).filter((p: Project) => {
          const ownerId = p.owner && (typeof p.owner === 'string' ? p.owner : p.owner._id);
          const isMember = p.members?.some(m => m && (typeof m === 'string' ? m === user?._id : m._id === user?._id));
          return ownerId !== user?._id && !isMember;
        });
        setRecommendedProjects(recommendations);
        
        setError(null);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
        setError('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const stats = [
    { label: "Projects", value: projects.length.toString(), trend: `${projects.length} total` },
    { label: "Collaborators", value: projects.reduce((sum, p) => sum + (p.members?.length || 0), 0).toString(), trend: "Across all projects" },
    { label: "Status", value: projects.filter(p => p.status === 'OPEN').length.toString(), trend: "Open projects" },
  ];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-400">Loading dashboard...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-400">{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title mb-2">Dashboard</h1>
          <p className="text-muted-text">
            Welcome back! Here's what's happening with your projects.
          </p>
        </div>
        <Link to="/create-project">
          <Button variant="primary" className="px-6">+ New Project</Button>
        </Link>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mb-8">
        {stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} trend={stat.trend} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Recent Projects</h3>
              <Link to="/my-projects">
                <button type="button" className="text-primary hover:text-primary/80 text-sm">View all</button>
              </Link>
            </div>
            <div className="space-y-3">
              {projects.length === 0 ? (
                <p className="text-gray-400 text-sm">No projects yet. Create one to get started!</p>
              ) : (
                projects.slice(0, 3).map((project) => (
                  <Link key={project._id} to={`/projects/${project._id}`}>
                    <div className="flex gap-3 p-3 rounded-lg border border-gh bg-card-bg hover:border-primary/50 hover:bg-secondary/30 transition-colors group cursor-pointer">
                      {project.thumbnail ? (
                        <img crossOrigin="anonymous"
                          src={project.thumbnail}
                          alt={project.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-gh"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-primary/20 border border-gh flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {project.title.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white group-hover:text-primary transition-colors truncate">
                          {project.title}
                        </h4>
                        <p className="text-sm text-gray-400 truncate">{project.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {project.requiredTechStack?.slice(0, 2).map((tech) => (
                            <span key={tech} className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Recommended for You</h3>
              <Link to="/projects">
                <button type="button" className="text-primary hover:text-primary/80 text-sm">Browse all</button>
              </Link>
            </div>
            <div className="space-y-4">
              {recommendedProjects.length === 0 ? (
                <p className="text-gray-400 text-sm">Add skills to your profile to get recommendations!</p>
              ) : (
                recommendedProjects.slice(0, 3).map((project) => (
                  <Link key={project._id} to={`/projects/${project._id}`} className="block">
                    <div className="flex items-start gap-3 text-sm p-3 rounded-lg hover:bg-secondary/50 transition-colors group cursor-pointer border border-transparent hover:border-primary/30">
                      {project.thumbnail ? (
                        <img crossOrigin="anonymous"
                          src={project.thumbnail}
                          alt={project.title}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-gh"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center text-xs font-bold shrink-0 border border-gh text-primary">
                          {project.title.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-white group-hover:text-primary transition-colors truncate">{project.title}</span>
                          <span className="text-xs bg-green-500/10 text-green-500 px-2 py-0.5 rounded-full whitespace-nowrap ml-2">Match</span>
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-2 mt-1">{project.description}</p>
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {project.requiredTechStack?.filter(t => user?.skills?.includes(t)).slice(0, 3).map(tech => (
                            <span key={tech} className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Suggested Projects Based on Skills */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-white mb-4">Discover Opportunities</h2>
        <SuggestedProjects />
      </div>
    </div>
  );
}
