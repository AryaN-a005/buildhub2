import { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { FileUpload } from '../components/FileUpload';
import { useAuthStore, useUIStore } from '../app/store';
import axiosInstance from '../services/axios';
import type { User } from '../types';

import GitHubIcon from '../icons/github';
import LinkedInIcon from '../icons/linkedin';
import TwitterIcon from '../icons/twitter';
import GlobeIcon from '../icons/globe';
import EmailIcon from '../icons/email';
import SkillsIcon from '../icons/skills';
import ProfileStrengthIcon from '../icons/profileStrength';
import NextStepIcon from '../icons/nextStep';

const getInitials = (username: string): string => {
  return username
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2);
};

const getAvatarColor = (username: string): string => {
  const colors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-green-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
  ];
  const index = username.charCodeAt(0) % colors.length;
  return colors[index];
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
};

const ensureUrlProtocol = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `https://${url}`;
};

const getProfileCompleteness = (user: User): { percentage: number; items: { label: string; complete: boolean }[] } => {
  const items = [
    { label: 'Basic Info', complete: !!user.username },
    { label: 'Email', complete: !!user.email },
    { label: 'Bio', complete: !!user.bio },
    { label: 'Skills', complete: (user.skills?.length || 0) > 0 },
    { label: 'Avatar', complete: !!user.avatar },
  ];
  const completed = items.filter((item) => item.complete).length;
  const percentage = Math.round((completed / items.length) * 100);
  return { percentage, items };
};

const MyProfile = () => {
  const { user, setUser } = useAuthStore();
  const { addNotification } = useUIStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    avatarPublicId: user?.avatarPublicId || '',
    skills: user?.skills || [],
    location: user?.location || '',
    availability: user?.availability || 'OPEN',
    socialLinks: {
      github: user?.socialLinks?.github || '',
      linkedin: user?.socialLinks?.linkedin || '',
      twitter: user?.socialLinks?.twitter || '',
      portfolio: user?.socialLinks?.portfolio || '',
    },
  });
  const [skillInput, setSkillInput] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        bio: user.bio || '',
        avatar: user.avatar || '',
        avatarPublicId: user.avatarPublicId || '',
        skills: user.skills || [],
        location: user.location || '',
        availability: user.availability || 'OPEN',
        socialLinks: {
          github: user.socialLinks?.github || '',
          linkedin: user.socialLinks?.linkedin || '',
          twitter: user.socialLinks?.twitter || '',
          portfolio: user.socialLinks?.portfolio || '',
        },
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('socialLinks.')) {
      const linkName = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [linkName]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      addNotification('New passwords do not match', 'error');
      return;
    }
    try {
      await axiosInstance.put('/auth/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      addNotification('Password updated successfully', 'success');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      const axiosError = error as unknown as Record<string, unknown>;
      const errorMessage = ((axiosError.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string || 'Failed to update password';
      addNotification(errorMessage, 'error');
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAvatarUpload = (url: string, publicId: string) => {
    setImagePreview(url);
    setFormData((prev) => ({
      ...prev,
      avatar: url,
      avatarPublicId: publicId,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axiosInstance.put('/users/profile', formData);
      const responseData = response.data as unknown as Record<string, unknown>;
      const userData = (responseData.data || responseData) as User;
      setUser(userData);
      setImagePreview(null);
      setFormData({
        bio: userData.bio || '',
        avatar: userData.avatar || '',
        avatarPublicId: userData.avatarPublicId || '',
        skills: userData.skills || [],
        location: userData.location || '',
        availability: userData.availability || 'OPEN',
        socialLinks: {
          github: userData.socialLinks?.github || '',
          linkedin: userData.socialLinks?.linkedin || '',
          twitter: userData.socialLinks?.twitter || '',
          portfolio: userData.socialLinks?.portfolio || '',
        },
      });
      setIsEditing(false);
      addNotification('Profile updated successfully!', 'success');
    } catch (error) {
      const axiosError = error as unknown as Record<string, unknown>;
      const errorMessage = ((axiosError.response as Record<string, unknown>)?.data as Record<string, unknown>)?.message as string || 'Failed to update profile';
      addNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">Please log in to view your profile</p>
      </Card>
    );
  }

  if (isEditing) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="section-title mb-8">Edit Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="pb-8 border-b border-gh">
                  <label className="block text-white font-semibold mb-4">Profile Picture</label>
                  
                  <div className="flex flex-col md:flex-row gap-8 items-center md:items-end">
                    <div className="relative shrink-0">
                      {imagePreview || formData.avatar ? (
                        <img
                          src={imagePreview || formData.avatar}
                          alt="Avatar Preview"
                          className="w-32 h-32 rounded-2xl object-cover border-4 border-primary/30 shadow-2xl"
                        />
                      ) : (
                        <div className={`w-32 h-32 rounded-2xl bg-gradient-to-br ${getAvatarColor(user.username)} flex items-center justify-center text-white font-bold text-3xl border-4 border-white/10 shadow-xl`}>
                          {getInitials(user.username)}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 w-full">
                      <FileUpload 
                        label="Upload New Avatar"
                        onUpload={handleAvatarUpload}
                        accept="image/*"
                        className="w-full"
                      />
                      <p className="text-gray-500 text-xs mt-2">Recommended: Square image, max 10MB</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Username</label>
                  <input
                    type="text"
                    value={user.username}
                    className="input-field"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    className="input-field"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.bio.length}/500 characters</p>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="City, Country"
                  />
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Social Links</label>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="socialLinks.portfolio"
                        value={formData.socialLinks.portfolio}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="Website / Portfolio URL"
                      />
                      <input
                        type="text"
                        name="socialLinks.github"
                        value={formData.socialLinks.github}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="GitHub URL"
                      />
                      <input
                        type="text"
                        name="socialLinks.linkedin"
                        value={formData.socialLinks.linkedin}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="LinkedIn URL"
                      />
                      <input
                        type="text"
                        name="socialLinks.twitter"
                        value={formData.socialLinks.twitter}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="Twitter/X URL"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border border-gh rounded bg-secondary/50">
                  <div>
                    <p className="text-white font-semibold">Open to Work</p>
                    <p className="text-sm text-gray-400">so that others can see whether you're available or not</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="availability"
                      checked={formData.availability === 'OPEN'}
                      onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.checked ? 'OPEN' : 'BUSY' }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">Skills</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                      className="input-field"
                      placeholder="Add a skill (e.g., React, TypeScript)"
                    />
                    <Button type="button" variant="secondary" onClick={handleAddSkill}>
                      Add
                    </Button>
                  </div>
                  {formData.skills.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {formData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="bg-primary/20 text-primary px-3 py-1 rounded-lg text-sm flex items-center gap-2 cursor-pointer hover:bg-primary/30"
                          onClick={() => handleRemoveSkill(skill)}
                        >
                          {skill}
                          <span>×</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    className="flex-1 hover:shadow-lg hover:shadow-primary/50 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        bio: user.bio || '',
                        avatar: user.avatar || '',
                        avatarPublicId: user.avatarPublicId || '',
                        skills: user.skills || [],
                        location: user.location || '',
                        availability: user.availability || 'OPEN',
                        socialLinks: {
                          github: user.socialLinks?.github || '',
                          linkedin: user.socialLinks?.linkedin || '',
                          twitter: user.socialLinks?.twitter || '',
                          portfolio: user.socialLinks?.portfolio || '',
                        },
                      });
                      setImagePreview(null);
                    }}
                    className="flex-1 hover:bg-dark-card transition-colors duration-300"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="mt-8">
              <h2 className="text-xl font-bold text-white mb-6">Security</h2>
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div>
                  <label className="block text-white font-semibold mb-2">Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="input-field"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-semibold mb-2">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-white font-semibold mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary">Update Password</Button>
                </div>
              </form>
            </Card>
          </div>

          <div>
            <Card className="sticky top-24">
              <h3 className="text-lg font-bold text-white mb-6">Profile Preview</h3>
              
              <div className="bg-gradient-to-b from-primary/10 to-transparent rounded-lg p-6 mb-6">
                {formData.avatar || user.avatar ? (
                  <img
                    src={formData.avatar || user.avatar}
                    alt="Avatar Preview"
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-primary/30"
                  />
                ) : (
                  <div className={`w-24 h-24 rounded-full mx-auto mb-4 border-4 border-primary/30 bg-gradient-to-br ${getAvatarColor(user.username)} flex items-center justify-center`}>
                    <span className="text-3xl font-bold text-white">{getInitials(user.username)}</span>
                  </div>
                )}
                <p className="font-bold text-white text-center mb-1">{user.username}</p>
                <p className="text-xs text-gray-400 text-center">{user.email}</p>
                {formData.location && <p className="text-xs text-gray-400 text-center mt-1">{formData.location}</p>}
                {formData.availability === 'OPEN' && (
                  <div className="mt-2 text-center">
                    <span className="bg-green-500/20 text-green-500 text-xs px-2 py-0.5 rounded-full border border-green-500/30">
                      Open to Work
                    </span>
                  </div>
                )}
                <div className="flex justify-center gap-3 mt-4">
                  {formData.socialLinks.portfolio && (
                    <span className="text-gray-400" title="Portfolio"><GlobeIcon /></span>
                  )}
                  {formData.socialLinks.github && (
                    <span className="text-gray-400" title="GitHub"><GitHubIcon /></span>
                  )}
                  {formData.socialLinks.linkedin && (
                    <span className="text-gray-400" title="LinkedIn"><LinkedInIcon /></span>
                  )}
                  {formData.socialLinks.twitter && (
                    <span className="text-gray-400" title="Twitter"><TwitterIcon /></span>
                  )}
                </div>
              </div>

              {formData.bio && (
                <div className="mb-6">
                  <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Bio</p>
                  <p className="text-sm text-gray-300 leading-relaxed">{formData.bio}</p>
                </div>
              )}

              {formData.skills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wide">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="section-title mb-0">My Profile</h1>
        <Button
          variant="primary"
          onClick={() => setIsEditing(true)}
          className="w-full sm:w-auto hover:shadow-lg hover:shadow-primary/50 hover:-translate-y-0.5 transition-all duration-300"
        >
          Edit Profile
        </Button>
      </div>

      <Card className="mb-8 hover:border-primary/40 transition-colors duration-300">
        <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-lg p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-center md:items-start text-center md:text-left">
            <div className="relative flex-shrink-0">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-primary/30 shadow-lg hover:border-primary/60 transition-colors duration-300"
                />
              ) : (
                <div className={`w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-primary/30 shadow-lg bg-gradient-to-br ${getAvatarColor(user.username)} flex items-center justify-center hover:border-primary/60 transition-colors duration-300`}>
                  <span className="text-5xl sm:text-6xl font-bold text-white">{getInitials(user.username)}</span>
                </div>
              )}
            </div>
            <div className="flex-1 w-full">
              <h1 className="text-3xl sm:text-5xl font-bold text-white mb-2">{user.username}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-3">
                <p className="text-primary text-base sm:text-lg flex items-center gap-2">
                  <EmailIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  {user.email}
                </p>
                {user.location && <p className="text-gray-400">{user.location}</p>}
                {user.availability === 'OPEN' && (
                  <span className="bg-green-500/20 text-green-500 text-[10px] sm:text-xs px-2 py-1 rounded-full border border-green-500/30 font-semibold">
                    OPEN TO WORK
                  </span>
                )}
              </div>

              <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
                {user.socialLinks?.portfolio && (
                  <a href={ensureUrlProtocol(user.socialLinks.portfolio)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 text-sm sm:text-base"><GlobeIcon className="w-4 h-4" /> Website</a>
                )}
                {user.socialLinks?.github && (
                  <a href={ensureUrlProtocol(user.socialLinks.github)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 text-sm sm:text-base"><GitHubIcon className="w-4 h-4" /> GitHub</a>
                )}
                {user.socialLinks?.linkedin && (
                  <a href={ensureUrlProtocol(user.socialLinks.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 text-sm sm:text-base"><LinkedInIcon className="w-4 h-4" /> LinkedIn</a>
                )}
                {user.socialLinks?.twitter && (
                  <a href={ensureUrlProtocol(user.socialLinks.twitter)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 text-sm sm:text-base"><TwitterIcon className="w-4 h-4" /> Twitter</a>
                )}
              </div>

              {user.bio && <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-4 mx-auto md:mx-0 max-w-2xl">{user.bio}</p>}
              
              <div className="flex justify-center md:justify-start gap-6 pt-4">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Member Since</p>
                  <p className="text-white font-semibold">{formatDate(user.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Experience Level</p>
                  <p className="text-white font-semibold capitalize">
                    {user.experienceLevel ? (
                      user.experienceLevel
                    ) : (
                      <span className="text-gray-400 font-normal">Not set • </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {user.skills && user.skills.length > 0 && (
          <div className="pt-8 border-t border-gh">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <SkillsIcon />
              Skills & Expertise
            </h3>
            <div className="flex gap-3 flex-wrap">
              {user.skills.map((skill) => (
                <span
                  key={skill}
                  className="bg-gradient-to-r from-primary/20 to-accent/20 text-primary px-5 py-2 rounded-full text-sm font-semibold border border-primary/30 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/20 hover:scale-105 transition-all duration-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>

      {(() => {
        const { percentage, items } = getProfileCompleteness(user);
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:border-primary/30 transition-colors duration-300">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <ProfileStrengthIcon />
                Profile Strength
              </h3>
              
              <div className="mb-6">
                <div className="flex items-end justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-300">{percentage}% Complete</span>
                  <span className="text-xs text-gray-500">{items.filter((i) => i.complete).length}/{items.length} items</span>
                </div>
                <div className="w-full bg-card-bg rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-primary to-accent h-full transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200">
                    <span className={`text-sm ${item.complete ? 'text-white font-medium' : 'text-gray-400'}`}>
                      {item.label}
                    </span>
                    <span className={`text-lg ${item.complete ? 'text-primary' : 'text-gray-600'}`}>
                      {item.complete ? '✓' : '○'}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="hover:border-accent/30 transition-colors duration-300">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <NextStepIcon />
                Next Steps
              </h3>
              {percentage === 100 ? (
                <div className="text-center py-8">
                  <p className="text-white font-semibold mb-2">Profile Complete!</p>
                  <p className="text-sm text-gray-400">Your profile is fully set up. Keep exploring and collaborating!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-300">Strengthen your profile:</p>
                  <ul className="space-y-2">
                    {!user.avatar && (
                      <li className="flex items-start gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors duration-200">
                        <span className="text-primary mt-0.5">→</span>
                        <span className="text-sm text-gray-300">Upload a professional photo</span>
                      </li>
                    )}
                    {!user.bio && (
                      <li className="flex items-start gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors duration-200">
                        <span className="text-primary mt-0.5">→</span>
                        <span className="text-sm text-gray-300">Write a compelling bio</span>
                      </li>
                    )}
                    {(!user.skills || user.skills.length === 0) && (
                      <li className="flex items-start gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors duration-200">
                        <span className="text-primary mt-0.5">→</span>
                        <span className="text-sm text-gray-300">Add your skills and expertise</span>
                      </li>
                    )}
                  </ul>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="w-full mt-4 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300"
                  >
                    Complete Profile
                  </Button>
                </div>
              )}
            </Card>
          </div>
        );
      })()}
    </div>
  );
};

export default MyProfile;
