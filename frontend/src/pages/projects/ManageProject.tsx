import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuthStore, useUIStore } from '../../app/store';
import axiosInstance from '../../services/axios';
import type { Project, User } from '../../types';

const ManageProject = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { addNotification } = useUIStore();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingRequest, setProcessingRequest] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await axiosInstance.get(`/projects/${id}`);
        setProject(data);
      } catch (error) {
        console.error('Failed to fetch project', error);
        addNotification('Failed to load project', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id, addNotification]);

  if (loading) {
    return <Card><p className="text-gray-400 text-center py-8">Loading...</p></Card>;
  }

  if (!project) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">Project not found</p>
      </Card>
    );
  }

  const ownerId = typeof project.owner === 'string' ? project.owner : project.owner._id;
  
  if (ownerId !== user?._id) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-gray-400 mb-4">You don't have permission to manage this project</p>
          <Link to="/my-projects">
            <Button variant="primary">Back to My Projects</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const pendingRequests = project.joinRequests?.filter((req) => req.status === 'PENDING') || [];

  const handleAcceptRequest = async (requestUserId: string) => {
    setProcessingRequest(requestUserId);
    try {
      await axiosInstance.post(`/projects/${id}/accept-request`, { userId: requestUserId });
      const { data } = await axiosInstance.get(`/projects/${id}`);
      setProject(data);
      addNotification('Join request accepted', 'success');
    } catch (error) {
      const axiosError = error as unknown as Record<string, unknown>;
      const errorMessage = ((axiosError.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string || 'Failed to accept request';
      addNotification(errorMessage, 'error');
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleRejectRequest = async (requestUserId: string) => {
    setProcessingRequest(requestUserId);
    try {
      await axiosInstance.post(`/projects/${id}/reject-request`, { userId: requestUserId });
      const response = await axiosInstance.get(`/projects/${id}`);
      setProject(response.data);
      addNotification('Join request rejected', 'success');
    } catch (error) {
      const axiosError = error as unknown as Record<string, unknown>;
      const errorMessage = ((axiosError.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string || 'Failed to reject request';
      addNotification(errorMessage, 'error');
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleRemoveMember = async (memberUserId: string) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;

    setProcessingRequest(memberUserId);
    try {
      await axiosInstance.post(`/projects/${id}/remove-member`, { userId: memberUserId });
      const response = await axiosInstance.get(`/projects/${id}`);
      setProject(response.data);
      addNotification('Member removed successfully', 'success');
    } catch (error) {
      const axiosError = error as unknown as Record<string, unknown>;
      const errorMessage = ((axiosError.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string || 'Failed to remove member';
      addNotification(errorMessage, 'error');
    } finally {
      setProcessingRequest(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <Link to="/my-projects" className="text-primary hover:text-primary/80 mb-6 inline-block">
        ← Back to My Projects
      </Link>

      <Card className="mb-8">
        <h1 className="section-title mb-2">{project.title}</h1>
        <p className="text-muted-text mb-6">{project.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gh">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Status</h3>
            <p className={`text-lg font-bold ${
              project.status === 'OPEN' ? 'text-green-400' :
              project.status === 'TEAM_FULL' ? 'text-yellow-400' : 'text-blue-400'
            }`}>
              {project.status}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Team Members</h3>
            <p className="text-lg font-bold text-white">{project.members.length}/4</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Pending Requests</h3>
            <p className="text-lg font-bold text-white">{pendingRequests.length}</p>
          </div>
        </div>
      </Card>

      {project.requiredTechStack.length > 0 && (
        <Card className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Required Technologies</h3>
          <div className="flex gap-2 flex-wrap">
            {project.requiredTechStack.map((tech) => (
              <span key={tech} className="bg-primary/20 text-primary px-4 py-2 rounded-lg text-sm">
                {tech}
              </span>
            ))}
          </div>
        </Card>
      )}

      {pendingRequests.length > 0 && (
        <Card className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-6">Join Requests ({pendingRequests.length})</h3>
          <div className="space-y-4">
            {pendingRequests.map((request) => {
              const isUserObject = typeof request.userId === 'object' && request.userId !== null;
              const requestUser = isUserObject ? (request.userId as unknown as User) : undefined;
              const userId = isUserObject ? (request.userId as unknown as User)._id : (request.userId as string);
              
              if (!userId) return null;

              return (
                <div key={userId} className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                  <div className="flex items-center gap-4">
                    <img
                      src={requestUser?.avatar || 'https://placehold.co/48'}
                      alt={requestUser?.username || 'User'}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-white">{requestUser?.username || 'Unknown User'}</p>
                      <p className="text-sm text-gray-400">{requestUser?.email || 'No email available'}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleAcceptRequest(userId)}
                      loading={processingRequest === userId}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRejectRequest(userId)}
                      loading={processingRequest === userId}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-white mb-6">Team Members ({project.members.length})</h3>
        <div className="space-y-4">
          {project.members.map((memberId) => {
            const isUserObject = typeof memberId === 'object' && memberId !== null;
            const member = isUserObject ? (memberId as User) : undefined;
            const memberIdStr = isUserObject ? (memberId as User)._id : (memberId as string);
            const isOwner = ownerId === memberIdStr;
            
            return (
              <div key={memberIdStr} className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                <div className="flex items-center gap-4">
                  <img
                    src={member?.avatar || 'https://placehold.co/48'}
                    alt={member?.username || 'user'}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-white">{member?.username || 'User'}</p>
                      {isOwner && (
                        <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full">
                          Owner
                        </span>
                      )}
                    </div>
                    {member?.email && <p className="text-sm text-gray-400">{member.email}</p>}
                  </div>
                </div>
                {!isOwner && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemoveMember(memberIdStr)}
                    loading={processingRequest === memberIdStr}
                  >
                    Remove
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default ManageProject;
