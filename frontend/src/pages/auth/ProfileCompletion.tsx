import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../../app/store';
import { authAPI } from '../../features/auth/auth.api';
import {
  profileCompletionSchema,
  techStacks,
} from '../../features/auth/profile.validation';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { FileUpload } from '../../components/FileUpload';

const ProfileCompletion = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bio: '',
    avatar: '',
    avatarPublicId: '',
    skills: [] as string[],
    experienceLevel: '' as 'beginner' | 'intermediate' | 'advanced' | 'expert' | '',
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      portfolio: '',
    },
  });
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAvatarUpload = (url: string, publicId: string) => {
    setFormData(prev => ({ ...prev, avatar: url, avatarPublicId: publicId }));
  };

  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, bio: value }));
    if (errors.bio) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.bio;
        return next;
      });
    }
  };

  const handleSkillToggle = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
    if (errors.skills) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.skills;
        return next;
      });
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput('');
      if (errors.skills) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.skills;
          return next;
        });
      }
    }
  };

  const handleExperienceChange = (level: 'beginner' | 'intermediate' | 'advanced' | 'expert') => {
    setFormData((prev) => ({ ...prev, experienceLevel: level }));
    if (errors.experienceLevel) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.experienceLevel;
        return next;
      });
    }
  };

  const handleSocialLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [name]: value },
    }));
    if (errors.socialLinks) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.socialLinks;
        return next;
      });
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const validated = profileCompletionSchema.parse({
        bio: formData.bio || undefined,
        avatar: formData.avatar || undefined,
        avatarPublicId: formData.avatarPublicId || undefined,
        skills: formData.skills.length > 0 ? formData.skills : undefined,
        experienceLevel: formData.experienceLevel || undefined,
        socialLinks: Object.values(formData.socialLinks).some((v) => v)
          ? {
              github: formData.socialLinks.github || undefined,
              linkedin: formData.socialLinks.linkedin || undefined,
              twitter: formData.socialLinks.twitter || undefined,
              portfolio: formData.socialLinks.portfolio || undefined,
            }
          : undefined,
      });

      const updatedUser = await authAPI.completeProfile(validated);
      setUser(updatedUser);
      addNotification('Profile completed successfully!', 'success');
      navigate('/dashboard');
    } catch (error: unknown) {
      const err = error as { errors?: Array<{ path: Array<string>; message: string }>; response?: { status?: number; data?: { message?: string } }; code?: string };
      if (err.errors) {
        const fieldErrors: Record<string, string> = {};
        err.errors.forEach((validationErr) => {
          const field = validationErr.path[0];
          fieldErrors[field] = validationErr.message;
        });
        setErrors(fieldErrors);
        addNotification('Please check your input and try again', 'warning');
      } else if (err.response?.status === 400) {
        addNotification(err.response?.data?.message || 'Invalid request', 'error');
      } else if (err.response?.status && err.response.status >= 500) {
        addNotification('Server error. Please try again later', 'error');
      } else if (err.code === 'ERR_NETWORK') {
        addNotification('Network error. Please check your connection', 'error');
      } else {
        addNotification(err.response?.data?.message || 'Profile update failed', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Complete Your Profile</h1>
          <p className="text-gray-400">Help other developers get to know you better</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center gap-4 mb-8">
            <FileUpload 
              label="Profile Picture"
              onUpload={handleAvatarUpload}
              accept="image/*"
              uploadType="avatar"
              maxSizeMB={1}
              className="w-full"
            />
            {formData.avatar && (
              <img src={formData.avatar} alt="Avatar Preview" className="w-24 h-24 rounded-full object-cover border-2 border-primary" />
            )}
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-2">
              Bio <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <textarea
              value={formData.bio}
              onChange={handleBioChange}
              className={`w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none ${
                errors.bio ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''
              }`}
              placeholder="Tell us about yourself, your interests, and what you're looking for..."
              rows={4}
            />
            {errors.bio && <p className="text-red-500 text-sm mt-1">{errors.bio as string}</p>}
            <p className="text-gray-500 text-xs mt-1">{formData.bio.length}/500</p>
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-3">
              Experience Level <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <div className="flex gap-3">
              {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => handleExperienceChange(level)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                    formData.experienceLevel === level
                      ? 'bg-primary text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-3">
              Tech Stack <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                className="input-field flex-1"
                placeholder="Add a custom skill..."
              />
              <Button type="button" variant="secondary" onClick={handleAddSkill}>
                Add
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-4">
              {techStacks.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => handleSkillToggle(tech)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    formData.skills.includes(tech)
                      ? 'bg-accent text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
            {formData.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-primary/20 text-primary px-3 py-1 rounded-full text-xs flex items-center gap-2"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleSkillToggle(skill)}
                      className="hover:text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            {errors.skills && <p className="text-red-500 text-sm mt-1">{errors.skills as string}</p>}
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-3">
              Social Links <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <div className="space-y-3">
              <div>
                <label className="block text-gray-300 text-xs font-medium mb-1">GitHub</label>
                <input
                  type="url"
                  name="github"
                  value={formData.socialLinks.github}
                  onChange={handleSocialLinkChange}
                  className="input-field"
                  placeholder="https://github.com/AryaN-a005"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-xs font-medium mb-1">LinkedIn</label>
                <input
                  type="url"
                  name="linkedin"
                  value={formData.socialLinks.linkedin}
                  onChange={handleSocialLinkChange}
                  className="input-field"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-xs font-medium mb-1">Twitter</label>
                <input
                  type="url"
                  name="twitter"
                  value={formData.socialLinks.twitter}
                  onChange={handleSocialLinkChange}
                  className="input-field"
                  placeholder="https://x.com/Aryan14383323?t=-NyAsyIh8_wSBLNOxWVwgA&s=09"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-xs font-medium mb-1">Portfolio</label>
                <input
                  type="url"
                  name="portfolio"
                  value={formData.socialLinks.portfolio}
                  onChange={handleSocialLinkChange}
                  className="input-field"
                  placeholder="https://yourportfolio.com"
                />
              </div>
            </div>
            {errors.socialLinks && (
              <p className="text-red-500 text-sm mt-2">{errors.socialLinks as string}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" size="lg" loading={loading} className="flex-1">
              Complete Profile
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleSkip}
              disabled={loading}
              className="flex-1"
            >
              Skip for Now
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ProfileCompletion;
