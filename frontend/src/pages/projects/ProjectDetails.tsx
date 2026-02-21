import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { AxiosError } from "axios";
import Card from "../../components/Card";
import Button from "../../components/Button";
import FloatingChat from "../../components/FloatingChat";
import { FileUpload } from "../../components/FileUpload";
import { MultiImageUpload } from "../../components/MultiImageUpload";
import { Rating } from "../../components/Rating";
import { SuggestedDevelopers } from "../../components/SuggestedDevelopers";
import RocketIcon from "../../icons/rocket";
import TrophyIcon from "../../icons/trophy";
import FileIcon from "../../icons/file";
import FolderIcon from "../../icons/folder";
import CommentIcon from "../../icons/comment";
import axiosInstance from "../../services/axios";
import { useAuthStore, useUIStore } from "../../app/store";
import type { Project } from "../../types";

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { addNotification } = useUIStore();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasRequested, setHasRequested] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completionData, setCompletionData] = useState({ 
    deploymentLink: '', 
    githubLink: '',
    media: [] as string[],
    mediaPublicIds: [] as string[],
    thumbnail: '',
    thumbnailPublicId: '',
    projectReport: '',
    projectReportPublicId: '',
    synopsis: '',
    synopsisPublicId: ''
  });
  const [completionLoading, setCompletionLoading] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);
  const [editingRole, setEditingRole] = useState<{ userId: string, role: string } | null>(null);
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [aboutData, setAboutData] = useState({ 
    description: '', 
    longDescription: '', 
    synopsis: '', 
    synopsisPublicId: '', 
    thumbnail: '', 
    thumbnailPublicId: '' 
  });
  const [aboutLoading, setAboutLoading] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const roles = ['Frontend', 'Backend', 'UI/UX', 'Fullstack', 'Mobile', 'DevOps', 'QA', 'DB', 'Member'];

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !project || !commentContent.trim()) return;
    setCommentLoading(true);
    try {
      const { data } = await axiosInstance.post(`/projects/${id}/comment`, { content: commentContent });
      setProject({ ...project, comments: data.project.comments });
      setCommentContent('');
      addNotification('Comment added!', 'success');
    } catch (err) {
      console.error("Failed to add comment", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      const errorMsg = axiosError.response?.data?.message || 'Failed to add comment';
      addNotification(errorMsg, 'error');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user || !project) return;
    try {
      const { data } = await axiosInstance.delete(`/projects/${id}/comment/${commentId}`);
      setProject({ ...project, comments: data.project.comments });
      addNotification('Comment deleted!', 'success');
    } catch (err) {
      console.error("Failed to delete comment", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      const errorMsg = axiosError.response?.data?.message || 'Failed to delete comment';
      addNotification(errorMsg, 'error');
    }
  };

  const handleRate = async (rating: number) => {
    if (!user || !project) return;
    try {
      const { data } = await axiosInstance.post(`/projects/${id}/rate`, { rating });
      setProject({ 
        ...project, 
        averageRating: data.project.averageRating,
        totalRatings: data.project.totalRatings,
        ratings: data.project.ratings
      });
      addNotification('Rating submitted!', 'success');
    } catch (err) {
      console.error("Failed to rate project", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      addNotification(axiosError.response?.data?.message || 'Failed to submit rating', 'error');
    }
  };

  const handleStartEditAbout = () => {
    if (!project) return;
    setAboutData({
      description: project.description || '',
      longDescription: project.longDescription || '',
      synopsis: project.synopsis || '',
      synopsisPublicId: project.synopsisPublicId || '',
      thumbnail: project.thumbnail || '',
      thumbnailPublicId: project.thumbnailPublicId || ''
    });
    setIsEditingAbout(true);
  };

  const handleUpdateAbout = async () => {
    if (!project) return;
    setAboutLoading(true);
    try {
      const { data } = await axiosInstance.put(`/projects/${id}`, aboutData);
      setProject(data.project);
      setCompletionData(prev => ({ 
        ...prev, 
        synopsis: data.project.synopsis || '',
        synopsisPublicId: data.project.synopsisPublicId || '',
        thumbnail: data.project.thumbnail || '',
        thumbnailPublicId: data.project.thumbnailPublicId || ''
      }));
      setAboutData({
        description: data.project.description || '',
        longDescription: data.project.longDescription || '',
        synopsis: data.project.synopsis || '',
        synopsisPublicId: data.project.synopsisPublicId || '',
        thumbnail: data.project.thumbnail || '',
        thumbnailPublicId: data.project.thumbnailPublicId || ''
      });
      setIsEditingAbout(false);
      addNotification('Project updated successfully', 'success');
    } catch (err) {
      console.error("Failed to update project", err);
      addNotification('Failed to update project', 'error');
    } finally {
      setAboutLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await axiosInstance.post(`/projects/${id}/update-role`, { userId, role });
      setProject(prev => {
        if (!prev) return null;
        const newMemberRoles = [...(prev.memberRoles || [])];
        const roleIndex = newMemberRoles.findIndex(mr => mr.userId === userId);
        if (roleIndex > -1) {
          newMemberRoles[roleIndex].role = role;
        } else {
          newMemberRoles.push({ userId, role });
        }
        return { ...prev, memberRoles: newMemberRoles };
      });
      setEditingRole(null);
      addNotification('Role updated successfully', 'success');
    } catch (err) {
      console.error("Failed to update role", err);
      addNotification('Failed to update role', 'error');
    }
  };

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await axiosInstance.get(`/projects/${id}`);
        setProject(data);
        setCompletionData({
          synopsis: data.synopsis || '',
          synopsisPublicId: data.synopsisPublicId || '',
          deploymentLink: data.deploymentLink || '',
          githubLink: data.githubLink || '',
          projectReport: data.projectReport || '',
          projectReportPublicId: data.projectReportPublicId || '',
          media: data.media || [],
          mediaPublicIds: data.mediaPublicIds || [],
          thumbnail: data.thumbnail || '',
          thumbnailPublicId: data.thumbnailPublicId || ''
        });
        setAboutData({
          description: data.description || '',
          longDescription: data.longDescription || '',
          synopsis: data.synopsis || '',
          synopsisPublicId: data.synopsisPublicId || '',
          thumbnail: data.thumbnail || '',
          thumbnailPublicId: data.thumbnailPublicId || ''
        });
        if (user && data.joinRequests) {
            interface JoinRequest {
              userId: string | { _id: string };
              status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
              createdAt: string;
            }
            const hasPendingRequest = (data.joinRequests as JoinRequest[]).some(
                (req) => {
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

  const handleOpenCompleteModal = () => {
    if (!project) return;
    setCompletionData({
      deploymentLink: project.deploymentLink || '',
      githubLink: project.githubLink || '',
      media: project.media || [],
      mediaPublicIds: project.mediaPublicIds || [],
      thumbnail: project.thumbnail || '',
      thumbnailPublicId: project.thumbnailPublicId || '',
      projectReport: project.projectReport || '',
      projectReportPublicId: project.projectReportPublicId || '',
      synopsis: project.synopsis || '',
      synopsisPublicId: project.synopsisPublicId || ''
    });
    setShowCompleteModal(true);
  };

  const handleCompleteProject = async () => {
    if (!project || !user) return;
    
    // User requested limit is 4 max, so we can require some media but not necessarily 4
    if (completionData.media.length === 0) {
      addNotification('Please add at least one image to showcase your project', 'warning');
      return;
    }
    
    setCompletionLoading(true);
    try {
      const { data } = await axiosInstance.post(`/projects/${id}/complete`, {
        deploymentLink: completionData.deploymentLink,
        githubLink: completionData.githubLink,
        media: completionData.media,
        mediaPublicIds: completionData.mediaPublicIds,
        thumbnail: completionData.thumbnail,
        thumbnailPublicId: completionData.thumbnailPublicId,
        projectReport: completionData.projectReport,
        projectReportPublicId: completionData.projectReportPublicId,
        synopsis: completionData.synopsis,
        synopsisPublicId: completionData.synopsisPublicId
      });
      
      setProject(data.project);
      setAboutData({
        description: data.project.description || '',
        longDescription: data.project.longDescription || '',
        synopsis: data.project.synopsis || '',
        synopsisPublicId: data.project.synopsisPublicId || '',
        thumbnail: data.project.thumbnail || '',
        thumbnailPublicId: data.project.thumbnailPublicId || ''
      });
      setCompletionData({
        deploymentLink: data.project.deploymentLink || '',
        githubLink: data.project.githubLink || '',
        media: data.project.media || [],
        mediaPublicIds: data.project.mediaPublicIds || [],
        thumbnail: data.project.thumbnail || '',
        thumbnailPublicId: data.project.thumbnailPublicId || '',
        projectReport: data.project.projectReport || '',
        projectReportPublicId: data.project.projectReportPublicId || '',
        synopsis: data.project.synopsis || '',
        synopsisPublicId: data.project.synopsisPublicId || ''
      });
      setShowCompleteModal(false);
      addNotification('Project showcase updated!', 'success');
    } catch (err) {
      console.error("Failed to complete project", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      addNotification(axiosError.response?.data?.message || 'Failed to update project showcase', 'error');
    } finally {
      setCompletionLoading(false);
    }
  };

  const handleReopenProject = async () => {
    if (!project || !user) return;
    if (!window.confirm('Are you sure you want to resubmit (reopen) this project? It will be moved back to IN_PROGRESS status.')) return;

    setReopenLoading(true);
    try {
      const { data } = await axiosInstance.post(`/projects/${id}/reopen`);
      setProject({ 
        ...project, 
        status: data.project.status
      });
      addNotification('Project reopened successfully', 'success');
    } catch (err) {
      console.error("Failed to reopen project", err);
      addNotification('Failed to reopen project', 'error');
    } finally {
      setReopenLoading(false);
    }
  };

  const handleReportUpload = (url: string, publicId: string) => {
    setCompletionData(prev => ({ 
      ...prev, 
      projectReport: url, 
      projectReportPublicId: publicId 
    }));
  };

  const handleSynopsisUpload = (url: string, publicId: string) => {
    setCompletionData(prev => ({ 
      ...prev, 
      synopsis: url, 
      synopsisPublicId: publicId 
    }));
    setAboutData(prev => ({ 
      ...prev, 
      synopsis: url, 
      synopsisPublicId: publicId 
    }));
  };

  const handleMediaUpload = (files: { url: string; publicId: string }[]) => {
    setCompletionData(prev => ({ 
      ...prev, 
      media: files.map(f => f.url),
      mediaPublicIds: files.map(f => f.publicId)
    }));
  };

  const removeSynopsis = () => {
    setCompletionData(prev => ({ ...prev, synopsis: '' }));
    setAboutData(prev => ({ ...prev, synopsis: '' }));
  };

  const removeReport = () => {
    setCompletionData(prev => ({ ...prev, projectReport: '' }));
  };

  const handleDeleteFile = async (field: 'synopsis' | 'projectReport') => {
    if (!project || !window.confirm(`Are you sure you want to delete the ${field}?`)) return;
    
    try {
      await axiosInstance.put(`/projects/${id}`, { [field]: '' });
      setProject({ ...project, [field]: '' });
      setCompletionData(prev => ({ ...prev, [field]: '' }));
      if (field === 'synopsis') {
        setAboutData(prev => ({ ...prev, synopsis: '' }));
      }
      addNotification(`${field.charAt(0).toUpperCase() + field.slice(1)} deleted successfully`, 'success');
    } catch (err) {
      console.error(`Failed to delete ${field}`, err);
      addNotification(`Failed to delete ${field}`, 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center py-12 text-gray-400">Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center py-12 text-red-400">{error || "Project not found"}</div>
      </div>
    );
  }

  const isOwner = user?._id === (typeof project.owner === 'string' ? project.owner : project.owner?._id);
  const isMember = project.members?.some(m => m?._id === user?._id) || false;
  const canJoin = user && !isOwner && !isMember && project.status === 'OPEN';

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {project.thumbnail && (
        <div className="w-full h-48 sm:h-64 md:h-96 rounded-2xl overflow-hidden mb-8 border border-white/10 shadow-2xl">
          <img crossOrigin="anonymous" 
            src={project.thumbnail} 
            alt={project.title} 
            className="w-full h-full object-cover" 
          />
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h1 className="section-title mb-0">{project.title}</h1>
        <Rating 
          initialRating={project.averageRating} 
          totalRatings={project.totalRatings}
          onRate={handleRate}
          readonly={isOwner || isMember || !user}
          size="lg"
        />
      </div>

      <Card className="mb-8">
        <div className="mb-6">
          <p className="text-muted-text mb-4">{project.description}</p>
          <div className="flex flex-wrap gap-2">
            {project.requiredTechStack?.map((tech) => (
              <span key={tech} className="text-xs bg-primary/20 text-primary px-3 py-1 rounded">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-gh pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Project Info</h3>
            {isOwner && (
              <div className="flex gap-2">
                {project.status === 'COMPLETED' ? (
                  <>
                    <Button size="sm" variant="secondary" onClick={handleOpenCompleteModal}>
                      Edit Showcase
                    </Button>
                    <Button size="sm" variant="primary" onClick={handleReopenProject} loading={reopenLoading}>
                      Resubmit Project
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={handleOpenCompleteModal}>
                    Mark as Complete
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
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
            {project.githubLink && (
              <div>
                <p className="text-sm text-gray-400">GitHub</p>
                <a 
                  href={project.githubLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-primary hover:underline font-semibold block truncate"
                >
                  Source Code
                </a>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-400">Created</p>
              <p className="text-white font-semibold">{new Date(project.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Team Size</p>
              <p className="text-white font-semibold">{(project.members?.length || 0)} members</p>
            </div>
          </div>
        </div>
      </Card>

      {/* About Section */}
      <Card className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">About</h3>
          {isOwner && !isEditingAbout && (
            <Button size="sm" variant="secondary" onClick={handleStartEditAbout}>
              Edit About
            </Button>
          )}
        </div>
        
        <div className="prose prose-invert max-w-none space-y-6">
          {isEditingAbout ? (
            <div className="space-y-4">
              <div>
                <FileUpload 
                  label="Change Project Thumbnail"
                  onUpload={(url) => setAboutData(prev => ({ ...prev, thumbnail: url }))}
                  accept="image/*"
                />
                {aboutData.thumbnail && (
                  <div className="mt-2 relative inline-block">
                    <img crossOrigin="anonymous" src={aboutData.thumbnail} alt="Thumbnail preview" className="w-32 h-20 object-cover rounded-lg border border-white/10" />
                    <button 
                      type="button"
                      onClick={() => setAboutData(prev => ({ ...prev, thumbnail: '' }))}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="short-description" className="block text-sm font-semibold text-gray-400 mb-1">Short Description</label>
                <input 
                  id="short-description"
                  className="input-field" 
                  value={aboutData.description}
                  onChange={(e) => setAboutData({ ...aboutData, description: e.target.value })}
                  placeholder="Enter a brief description of the project"
                />
              </div>
              <div>
                <label htmlFor="long-description" className="block text-sm font-semibold text-gray-400 mb-1">Long Description</label>
                <textarea 
                  id="long-description"
                  className="input-field min-h-[200px]" 
                  value={aboutData.longDescription}
                  onChange={(e) => setAboutData({ ...aboutData, longDescription: e.target.value })}
                  placeholder="Enter a detailed description of the project"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-1">Project Synopsis (Optional)</label>
                {aboutData.synopsis ? (
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-gh">
                    <span className="text-sm text-gray-300 truncate max-w-[200px]">
                      {aboutData.synopsis.split('/').pop()}
                    </span>
                    <button 
                      onClick={removeSynopsis}
                      className="text-red-500 hover:text-red-400 text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <FileUpload 
                    label="" 
                    onUpload={handleSynopsisUpload}
                    accept=".pdf,.doc,.docx,.txt"
                  />
                )}
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="secondary" size="sm" onClick={() => setIsEditingAbout(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleUpdateAbout} loading={aboutLoading}>
                  Save Changes
                </Button>
              </div>
            </div>
          ) : (
            <>
              {project.synopsis && (
                <div className="bg-secondary/50 p-4 rounded-lg border border-primary/20 flex items-center justify-between group hover:border-primary/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileIcon className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-semibold text-white">Project Synopsis</p>
                      <p className="text-xs text-gray-500">Overview of project goals and scope</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {isOwner && (
                      <button 
                        onClick={() => handleDeleteFile('synopsis')}
                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                        title="Delete Synopsis"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                    <a 
                      href={project.synopsis} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary-light font-semibold text-sm flex items-center gap-1"
                    >
                      View Document
                      <span className="text-xs">↗</span>
                    </a>
                  </div>
                </div>
              )}
              <p className="text-muted-text whitespace-pre-wrap">
                {project.longDescription || project.description}
              </p>
            </>
          )}
        </div>
      </Card>

      {/* Join Request Section */}
      {canJoin && (
        <Card className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Join This Project</h3>
          <p className="text-muted-text mb-4">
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
          <div className="flex items-center justify-between p-4 bg-card-bg rounded border border-gh/50">
            <div className="flex items-center gap-3">
              <img crossOrigin="anonymous"
                src={(project.owner && typeof project.owner === 'object' ? project.owner.avatar : '') || "https://placehold.co/150"}
                alt={project.owner && typeof project.owner === 'object' ? project.owner.username : 'Owner'}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="text-white font-semibold">
                  {project.owner && typeof project.owner === 'object' ? project.owner.username : 'Owner'}
                </p>
                <p className="text-sm text-gray-400">Owner</p>
              </div>
            </div>
          </div>

          {/* Team Members */}
          {project.members
            ?.filter(member => member && member._id !== (typeof project.owner === 'string' ? project.owner : project.owner?._id)) // Filter out owner if they are in members list
            .map((member) => {
              const memberRole = project.memberRoles?.find(mr => mr.userId === member._id)?.role || 'Member';
              const isEditingThis = editingRole?.userId === member._id;

              return (
                <div key={member._id} className="flex items-center justify-between p-4 bg-dark-card rounded">
                  <div className="flex items-center gap-3">
                    <img crossOrigin="anonymous"
                      src={member.avatar || "https://placehold.co/150"}
                      alt={member.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="text-white font-semibold">{member.username}</p>
                      {isEditingThis ? (
                        <select
                          className="bg-[#383a40] text-xs text-white border-none rounded px-2 py-1 mt-1 focus:ring-1 focus:ring-primary outline-none"
                          value={editingRole.role}
                          onChange={(e) => setEditingRole({ userId: member._id, role: e.target.value })}
                          onBlur={() => handleUpdateRole(member._id, editingRole.role)}
                          autoFocus
                          aria-label={`Select role for ${member.username}`}
                        >
                          {roles.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-gray-400">{memberRole}</p>
                          {isOwner && (
                            <button 
                              onClick={() => setEditingRole({ userId: member._id, role: memberRole })}
                              className="text-[10px] text-primary hover:underline"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </Card>

      {/* Suggested Developers */}
      {isOwner && id && <SuggestedDevelopers projectId={id} />}

      {/* Community Insights / Comments */}
      <Card className="mb-8">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <CommentIcon className="w-5 h-5 text-primary" /> Community Insights
        </h3>
        
        {user ? (
          <form onSubmit={handleComment} className="mb-8">
            <div className="flex gap-4">
              <img crossOrigin="anonymous"
                src={user.avatar || 'https://placehold.co/40'}
                alt={user.username}
                className="w-10 h-10 rounded-full border border-gh"
              />
              <div className="flex-1">
                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="Share your thoughts or ask a question about this project..."
                  className="input-field min-h-[100px] mb-2"
                  aria-label="Share your thoughts or ask a question about this project"
                />
                <div className="flex justify-end">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={!commentContent.trim() || commentLoading}
                    loading={commentLoading}
                  >
                    Post Insight
                  </Button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-4 bg-secondary/50 rounded-lg border border-gh text-center mb-8">
            <p className="text-muted-text">Please sign in to share your insights.</p>
          </div>
        )}

        <div className="space-y-6">
          {project.comments && project.comments.length > 0 ? (
            project.comments.map((comment) => (
              <div key={comment._id} className="flex gap-4">
                <img crossOrigin="anonymous"
                  src={comment.userId?.avatar || 'https://placehold.co/40'}
                  alt={comment.userId?.username}
                  className="w-10 h-10 rounded-full border border-gh shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{comment.userId?.username}</span>
                      <span className="text-[10px] text-gray-500">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {(user?._id === (typeof comment.userId === 'string' ? comment.userId : comment.userId?._id) || user?._id === (typeof project.owner === 'string' ? project.owner : project.owner?._id)) && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="text-gray-500 hover:text-red-500 transition-colors"
                        title="Delete Insight"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center py-6 text-gray-500 text-sm italic">
              No insights yet. Be the first to share your thoughts!
            </p>
          )}
        </div>
      </Card>

      {(isOwner || isMember) && (
        <FloatingChat 
          projectId={project._id} 
          projectName={project.title}
        />
      )}

      {/* Project Showcase */}
      {project.status === 'COMPLETED' && (project.projectReport || (project.media && project.media.length > 0)) && (
        <Card className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <TrophyIcon className="w-8 h-8 text-yellow-500" />
            <h2 className="text-2xl font-bold text-white">Project Showcase</h2>
          </div>

          {project.media && project.media.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Media & Screenshots</h3>
              <div className="relative overflow-hidden group/marquee">
                <div className="flex gap-4 animate-marquee py-2 w-max">
                  {/* First set of images */}
                  {project.media.map((url, index) => (
                    <div key={`media-1-${index}`} className="flex-shrink-0">
                      <img crossOrigin="anonymous" 
                        src={url} 
                        alt={`Showcase ${index + 1}`} 
                        className="rounded-lg h-64 w-auto object-contain border border-gh shadow-lg hover:scale-[1.02] transition-transform"
                      />
                    </div>
                  ))}
                  {/* Duplicate set for seamless looping */}
                  {project.media.map((url, index) => (
                    <div key={`media-2-${index}`} className="flex-shrink-0">
                      <img crossOrigin="anonymous" 
                        src={url} 
                        alt={`Showcase ${index + 1} clone`} 
                        className="rounded-lg h-64 w-auto object-contain border border-gh shadow-lg hover:scale-[1.02] transition-transform"
                      />
                    </div>
                  ))}
                </div>
                {/* Gradient Masks for fade effect */}
                <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#0d1117] to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0d1117] to-transparent z-10 pointer-events-none" />
              </div>
            </div>
          )}

          {project.projectReport && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">Project Report</h3>
              <div className="bg-dark-bg p-4 rounded-lg border border-dark-card flex items-center justify-between">
                <span className="text-gray-300">Detailed Project Report</span>
                <div className="flex items-center gap-4">
                  {isOwner && (
                    <button 
                      onClick={() => handleDeleteFile('projectReport')}
                      className="text-gray-500 hover:text-red-500 transition-colors p-1"
                      title="Delete Report"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                  <a 
                    href={project.projectReport} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary-light font-semibold flex items-center gap-2"
                  >
                    Download Report <FolderIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {(project.deploymentLink || project.githubLink) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.deploymentLink && (
                <a 
                  href={project.deploymentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-lg text-primary font-bold hover:bg-primary/20 transition-all group"
                >
                  <RocketIcon className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  Launch Application
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </a>
              )}
              {project.githubLink && (
                <a 
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 p-4 bg-[#24292e]/50 border border-[#24292e] rounded-lg text-white font-bold hover:bg-[#24292e] transition-all group"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>
                  View on GitHub
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </a>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Completion Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <Card className="w-full max-w-lg">
            <h3 className="text-2xl font-bold text-white mb-6">
              {project.status === 'COMPLETED' ? 'Edit Showcase' : 'Complete Project'}
            </h3>
            <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
              <div>
                <FileUpload 
                  label={project.status === 'COMPLETED' ? "Update Project Synopsis (Optional)" : "Project Synopsis (Optional)"}
                  onUpload={handleSynopsisUpload}
                  accept=".pdf,.doc,.docx,.txt"
                  uploadType="attachment"
                  maxSizeMB={5}
                />
                {completionData.synopsis && (
                  <div className="flex items-center justify-between mt-2 p-2 bg-secondary/50 rounded border border-gh">
                    <span className="text-xs text-gray-400 truncate max-w-[200px]">Current: Synopsis Uploaded</span>
                    <button 
                      onClick={removeSynopsis}
                      className="text-xs text-red-400 hover:text-red-300 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="deployment-link" className="block text-sm font-semibold text-gray-300 mb-2">Deployment Link</label>
                <input 
                  id="deployment-link"
                  type="url"
                  value={completionData.deploymentLink}
                  onChange={(e) => setCompletionData({ ...completionData, deploymentLink: e.target.value })}
                  placeholder="https://myapp.vercel.app"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="github-link" className="block text-sm font-semibold text-gray-300 mb-2">GitHub Link (Optional)</label>
                <input 
                  id="github-link"
                  type="url"
                  value={completionData.githubLink}
                  onChange={(e) => setCompletionData({ ...completionData, githubLink: e.target.value })}
                  placeholder="https://github.com/AryaN-a005/your-repo"
                  className="input-field"
                />
              </div>

              <div>
                <FileUpload 
                  label={project.status === 'COMPLETED' ? "Update Final Project Report" : "Final Project Report (PDF/Doc)"}
                  onUpload={handleReportUpload}
                  accept=".pdf,.doc,.docx"
                  uploadType="attachment"
                  maxSizeMB={5}
                />
                {completionData.projectReport && (
                  <div className="flex items-center justify-between mt-2 p-2 bg-secondary/50 rounded border border-gh">
                    <span className="text-xs text-gray-400 truncate max-w-[200px]">Current: Report Uploaded</span>
                    <button 
                      onClick={removeReport}
                      className="text-xs text-red-400 hover:text-red-300 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <FileUpload 
                  label={project.status === 'COMPLETED' ? "Update Featured Thumbnail" : "Featured Project Thumbnail"}
                  onUpload={(url) => setCompletionData(prev => ({ ...prev, thumbnail: url }))}
                  accept="image/*"
                  uploadType="banner"
                  maxSizeMB={2}
                />
                {completionData.thumbnail && (
                  <div className="mt-2 relative inline-block">
                    <img crossOrigin="anonymous" src={completionData.thumbnail} alt="Thumbnail preview" className="w-32 h-20 object-cover rounded-lg border border-white/10" />
                    <button 
                      type="button"
                      onClick={() => setCompletionData(prev => ({ ...prev, thumbnail: '' }))}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <MultiImageUpload 
                label={project.status === 'COMPLETED' ? "Update Showcase Media" : "Showcase Media / Screenshots"}
                onUpload={handleMediaUpload}
                value={completionData.media.map((url, i) => ({ url, publicId: completionData.mediaPublicIds[i] }))}
                maxFiles={4}
                uploadType="screenshot"
              />

              <div className="flex gap-3 pt-6 pb-2">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={handleCompleteProject}
                  loading={completionLoading}
                >
                  {project.status === 'COMPLETED' ? 'Save Changes' : 'Confirm & Showcase'}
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
