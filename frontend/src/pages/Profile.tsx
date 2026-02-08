import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../components/Card';
import axiosInstance from '../services/axios';
import type { User, Project, Post } from '../types';
import SkillsIcon from '../icons/skills';
import ProfileStrengthIcon from '../icons/profileStrength';
import EmailIcon from '../icons/email';

const Profile = () => {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get(`/users/${username}`);
        const userProfile = data.data || data;
        setProfile(userProfile);
        setError(null);

        if (userProfile._id) {
          try {
            const [projectsRes, postsRes] = await Promise.all([
              axiosInstance.get(`/projects/user/${userProfile._id}`),
              axiosInstance.get(`/posts/user/${userProfile._id}`)
            ]);
            setProjects(projectsRes.data.projects || []);
            setPosts(postsRes.data.data || []);
          } catch (err) {
            console.error('Failed to fetch user activity', err);
          }
        }
      } catch (err) {
        console.error('Failed to fetch profile', err);
        setError('Unable to load profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (error) {
    return (
      <Card>
        <p className="text-red-500 text-center py-8">{error}</p>
      </Card>
    );
  }

  if (loading) {
    return <Card><p className="text-gray-400 text-center py-8">Loading...</p></Card>;
  }

  if (!profile) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">Profile not found</p>
      </Card>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <img
            src={profile.avatar || 'https://placehold.co/150'}
            alt={profile.username}
            className="w-32 h-32 rounded-full border-4 border-gh shadow-lg"
          />
          <div className="flex-1 w-full">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-bold text-white mb-2">{profile.username}</h1>
                    {profile.experienceLevel && (
                        <div className="flex items-center gap-2 text-primary mb-4">
                            <ProfileStrengthIcon />
                            <span className="capitalize">{profile.experienceLevel} Developer</span>
                        </div>
                    )}
                </div>
                {/* Social links could go here */}
            </div>
            
            {profile.bio && (
              <p className="text-muted-text text-lg mb-6 leading-relaxed">{profile.bio}</p>
            )}

            {profile.socialLinks && (
                <div className="flex gap-4 mb-6 text-sm">
                    {profile.socialLinks.github && (
                        <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors">GitHub</a>
                    )}
                    {profile.socialLinks.linkedin && (
                        <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors">LinkedIn</a>
                    )}
                    {profile.socialLinks.twitter && (
                        <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors">Twitter</a>
                    )}
                    {profile.socialLinks.portfolio && (
                        <a href={profile.socialLinks.portfolio} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors">Portfolio</a>
                    )}
                    {profile.email && (
                        <a href={`mailto:${profile.email}`} className="text-primary hover:text-primary/80 transition-colors font-bold ml-auto flex items-center gap-2">
                          <EmailIcon />
                          Contact via Email
                        </a>
                    )}
                </div>
            )}

            {profile.skills && profile.skills.length > 0 && (
              <div className="bg-secondary/50 p-6 rounded-xl border border-gh/50">
                <div className="flex items-center gap-2 mb-4">
                    <div className="text-primary"><SkillsIcon /></div>
                    <h3 className="text-lg font-semibold text-white">Skills & Technologies</h3>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-lg text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Activity</h3>
            <p className="text-muted-text text-sm">
            Joined {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Projects ({projects.length})</h3>
            {projects.length > 0 ? (
              <div className="space-y-4">
                {projects.map((project) => (
                  <div key={project._id} className="p-4 bg-secondary rounded-lg border border-gh/50 hover:bg-secondary/80 transition-colors">
                    <Link to={`/projects/${project._id}`}>
                      <h4 className="font-semibold text-white mb-1">{project.title}</h4>
                      <p className="text-sm text-muted-text line-clamp-2 mb-2">{project.description}</p>
                      <div className="flex gap-2 text-xs">
                        <span className={`px-2 py-1 rounded-full ${
                          project.status === 'OPEN' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          project.status === 'TEAM_FULL' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {project.status}
                        </span>
                        {typeof project.owner === 'object' && project.owner._id === profile._id && (
                          <span className="bg-primary/20 text-primary px-2 py-1 rounded-full border border-primary/30">Owner</span>
                        )}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-text text-sm">No projects yet.</p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
            <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Community Posts ({posts.length})</h3>
            {posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <div key={post._id} className="p-4 bg-secondary rounded-lg border border-gh/50 hover:bg-secondary/80 transition-colors">
                    <Link to={`/posts/${post._id}`}>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-semibold text-white">{post.title}</h4>
                        <span className="text-xs text-muted-text">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-text line-clamp-2 mb-2">{post.content}</p>
                      <div className="flex gap-2 text-xs">
                        <span className="px-2 py-1 bg-card-bg text-muted-text rounded-md border border-gh">
                          {post.type}
                        </span>
                        <span className="flex items-center gap-1 text-muted-text">
                          Likes {post.likeCount}
                        </span>
                        <span className="flex items-center gap-1 text-muted-text">
                          Comments {post.commentCount}
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-text text-sm">No posts yet.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
