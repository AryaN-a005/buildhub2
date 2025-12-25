import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import ProjectChat from "../../components/ProjectChat";
import { FileUpload } from "../../components/FileUpload";
import { MultiImageUpload } from "../../components/MultiImageUpload";
import axiosInstance from "../../services/axios";
import { useAuthStore } from "../../app/store";
import type { Project } from "../../types";

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasRequested, setHasRequested] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completionData, setCompletionData] = useState({ 
    deploymentLink: '', 
    media: [] as string[],
    projectReport: ''
  });
  const [completionLoading, setCompletionLoading] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await axiosInstance.get(`/projects/${id}`);
        setProject(data);
        
        // Check if user has already requested
        if (user && data.joinRequests) {
            const hasPendingRequest = data.joinRequests.some(
                (req: any) => {
                  const reqUserId = typeof req.userId === 'string' ? req.userId : req.userId._id;
                  return reqUserId === user._id && req.status === 'PENDING';
                }
            );
            setHasRequested(hasPendingRequest);
        }
      } catch (err) {
        console.error("Failed to fetch project", err);
        setError("Failed to load project details");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id, user]);

  const handleRequestToJoin = async () => {
    if (!user) return;
    
    setRequestLoading(true);
    try {
      await axiosInstance.post(`/projects/${id}/join`);
      setHasRequested(true);
    } catch (err) {
      console.error("Failed to request to join", err);
    } finally {
      setRequestLoading(false);
    }
  };

  const handleCompleteProject = async () => {
    if (!project || !user) return;
    
    setCompletionLoading(true);
    try {
      const { data } = await axiosInstance.post(`/projects/${id}/complete`, {
        deploymentLink: completionData.deploymentLink,
        media: completionData.media,
        projectReport: completionData.projectReport
      });
      
      setProject({ 
        ...project, 
        status: 'COMPLETED', 
        deploymentLink: data.project.deploymentLink, 
        media: data.project.media,
        synopsis: data.project.synopsis,
        projectReport: data.project.projectReport
      });
      setShowCompleteModal(false);
    } catch (err) {
      console.error("Failed to complete project", err);
    } finally {
      setCompletionLoading(false);
    }
  };

  const handleReportUpload = (url: string) => {
    setCompletionData(prev => ({ ...prev, projectReport: url }));
  };

  const handleMediaUpload = (urls: string[]) => {
    setCompletionData(prev => ({ ...prev, media: urls }));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-400">Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12 text-red-400">{error || "Project not found"}</div>
      </div>
    );
  }

  const isOwner = user?._id === (typeof project.owner === 'string' ? project.owner : project.owner._id);
  const isMember = project.members.some(m => m._id === user?._id);
  const canJoin = user && !isOwner && !isMember && project.status === 'OPEN';

  return (
    <div>
      <h1 className="section-title mb-4">{project.title}</h1>

      <Card className="mb-8">
        <div className="mb-6">
          <p className="text-gray-300 mb-4">{project.description}</p>
          <div className="flex flex-wrap gap-2">
            {project.requiredTechStack.map((tech) => (
              <span key={tech} className="text-xs bg-primary/20 text-primary px-3 py-1 rounded">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-dark-card pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Project Info</h3>
            {isOwner && project.status !== 'COMPLETED' && (
              <Button size="sm" onClick={() => setShowCompleteModal(true)}>
                Mark as Complete
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-400">Status</p>
              <p className={`font-semibold ${project.status === 'COMPLETED' ? 'text-green-400' : 'text-white'}`}>
                {project.status}
              </p>
            </div>
            {project.deploymentLink && (
              <div>
                <p className="text-sm text-gray-400">Deployment</p>
                <a 
                  href={project.deploymentLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-primary hover:underline font-semibold block truncate"
                >
                  Visit App
                </a>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-400">Created</p>
              <p className="text-white font-semibold">{new Date(project.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Team Size</p>
              <p className="text-white font-semibold">{project.members.length} members</p>
            </div>
          </div>
        </div>
      </Card>

      {/* About Section */}
      <Card className="mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">About</h3>
        <div className="prose prose-invert max-w-none">
          <p className="text-gray-300 whitespace-pre-wrap">
            {project.longDescription || project.description}
          </p>
        </div>
      </Card>

      {/* Join Request Section */}
      {canJoin && (
        <Card className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Join This Project</h3>
          <p className="text-gray-300 mb-4">
            Interested in working on this project? Send a request to the owner.
          </p>
          <div>
            <Button
              variant={hasRequested ? "secondary" : "primary"}
              onClick={handleRequestToJoin}
              disabled={hasRequested || requestLoading}
            >
              {hasRequested ? "✓ Request Sent" : requestLoading ? "Sending..." : "Request to Join"}
            </Button>
          </div>
        </Card>
      )}

      <Card className="mb-8">
        <h3 className="text-lg font-semibold text-white mb-6">Team</h3>
        <div className="space-y-4">
          {/* Owner */}
          <div className="flex items-center justify-between p-4 bg-dark-card rounded">
            <div className="flex items-center gap-3">
              <img
                src={(typeof project.owner === 'object' ? project.owner.avatar : '') || "https://via.placeholder.com/150"}
                alt={typeof project.owner === 'object' ? project.owner.username : 'Owner'}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="text-white font-semibold">
                  {typeof project.owner === 'object' ? project.owner.username : 'Owner'}
                </p>
                <p className="text-sm text-gray-400">Owner</p>
              </div>
            </div>
          </div>

          {/* Team Members */}
          {project.members
            .filter(member => member._id !== (typeof project.owner === 'string' ? project.owner : project.owner._id)) // Filter out owner if they are in members list
            .map((member) => (
            <div key={member._id} className="flex items-center justify-between p-4 bg-dark-card rounded">
              <div className="flex items-center gap-3">
                <img
                  src={member.avatar || "https://via.placeholder.com/150"}
                  alt={member.username}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="text-white font-semibold">{member.username}</p>
                  <p className="text-sm text-gray-400">Member</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {(isOwner || isMember) && (
        <div className="mb-8">
           <ProjectChat projectId={project._id} />
        </div>
      )}

      {/* Project Showcase */}
      {project.status === 'COMPLETED' && (project.synopsis || project.projectReport || (project.media && project.media.length > 0)) && (
        <Card className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🏆</span>
            <h2 className="text-2xl font-bold text-white">Project Showcase</h2>
          </div>

          {project.synopsis && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-primary mb-2">Synopsis</h3>
              <div className="bg-dark-bg/50 p-4 rounded-lg border border-primary/30 flex items-center justify-between">
                <span className="text-gray-300">Project Synopsis Document</span>
                <a 
                  href={project.synopsis} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary-light font-semibold flex items-center gap-2"
                >
                  View File 📄
                </a>
              </div>
            </div>
          )}

          {project.media && project.media.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Media & Screenshots</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.media.map((url, index) => (
                  <img 
                    key={index} 
                    src={url} 
                    alt={`Showcase ${index + 1}`} 
                    className="rounded-lg w-full h-64 object-cover border border-dark-card hover:scale-[1.02] transition-transform"
                  />
                ))}
              </div>
            </div>
          )}

          {project.projectReport && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Project Report</h3>
              <div className="bg-dark-bg p-4 rounded-lg border border-dark-card flex items-center justify-between">
                <span className="text-gray-300">Detailed Project Report</span>
                <a 
                  href={project.projectReport} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary-light font-semibold flex items-center gap-2"
                >
                  Download Report 📁
                </a>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Completion Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <Card className="w-full max-w-lg">
            <h3 className="text-2xl font-bold text-white mb-6">Complete Project</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Deployment Link</label>
                <input 
                  type="url"
                  value={completionData.deploymentLink}
                  onChange={(e) => setCompletionData({ ...completionData, deploymentLink: e.target.value })}
                  placeholder="https://myapp.vercel.app"
                  className="input-field"
                />
              </div>

              <FileUpload 
                label="Final Project Report (PDF/Doc)"
                onUpload={handleReportUpload}
                accept=".pdf,.doc,.docx"
              />

              <MultiImageUpload 
                label="Showcase Media / Screenshots"
                onUpload={handleMediaUpload}
                maxFiles={4}
              />

              <div className="flex gap-3 pt-6">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={handleCompleteProject}
                  loading={completionLoading}
                >
                  Confirm & Showcase
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => setShowCompleteModal(false)}
                  disabled={completionLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
