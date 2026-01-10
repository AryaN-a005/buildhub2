import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../../app/store';
import { authAPI } from '../../features/auth/auth.api';
import { registerSchema, type RegisterFormData } from '../../features/auth/auth.validation';
import Button from '../../components/Button';
import Card from '../../components/Card';

const calculatePasswordStrength = (password: string) => {
  let strength = 0;
  const checks = [];

  if (password.length >= 8) {
    strength += 1;
    checks.push(true);
  } else {
    checks.push(false);
  }

  if (/[A-Z]/.test(password)) {
    strength += 1;
    checks.push(true);
  } else {
    checks.push(false);
  }

  if (/[a-z]/.test(password)) {
    strength += 1;
    checks.push(true);
  } else {
    checks.push(false);
  }

  if (/[0-9]/.test(password)) {
    strength += 1;
    checks.push(true);
  } else {
    checks.push(false);
  }

  if (/[!@#$%^&*]/.test(password)) {
    strength += 1;
    checks.push(true);
  } else {
    checks.push(false);
  }

  const levels = ['Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'];
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const textColors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-blue-500', 'text-green-500'];

  return {
    score: strength,
    level: levels[strength],
    color: colors[strength],
    textColor: textColors[strength],
    checks,
  };
};

const validateUsername = (username: string) => {
  const checks = [
    {
      label: 'At least 3 characters',
      valid: username.length >= 3
    },
    {
      label: 'Only letters, numbers, _, -',
      valid: /^[a-zA-Z0-9_-]*$/.test(username) && username.length > 0
    },
    {
      label: 'No spaces',
      valid: !/\s/.test(username) && username.length > 0
    }
  ];
  return checks;
};

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<RegisterFormData>>({});
  const [usernameChecks, setUsernameChecks] = useState(validateUsername(''));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (name === 'username') {
      setUsernameChecks(validateUsername(value));
    }

    if (errors[name as keyof RegisterFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const validated = registerSchema.parse(formData);
      const response = await authAPI.register(
        validated.username,
        validated.email,
        validated.password
      );
      login(response.user, response.accessToken, response.refreshToken);
      addNotification('Account created successfully!', 'success');
      navigate('/profile-completion');
    } catch (error: unknown) {
      const err = error as { errors?: Array<{ path: Array<string>; message: string }>; response?: { status?: number; data?: { message?: string } }; code?: string };
      if (err.errors) {
        const fieldErrors: Partial<RegisterFormData> = {};
        err.errors.forEach((validationErr) => {
          const field = validationErr.path[0] as keyof RegisterFormData;
          fieldErrors[field] = validationErr.message as unknown as string;
        });
        setErrors(fieldErrors);
        addNotification('Please check your input and try again', 'warning');
      } else if (err.response?.status === 400) {
        const message = err.response?.data?.message;
        if (message?.includes('email')) {
          addNotification('Email already registered', 'error');
        } else if (message?.includes('username')) {
          addNotification('Username already taken', 'error');
        } else {
          addNotification(message || 'Registration failed', 'error');
        }
      } else if (err.response?.status && err.response.status >= 500) {
        addNotification('Server error. Please try again later', 'error');
      } else if (err.code === 'ERR_NETWORK') {
        addNotification('Network error. Please check your connection', 'error');
      } else {
        addNotification(err.response?.data?.message || 'Registration failed', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gray-800 border border-gray-700 mb-6 group hover:border-primary transition-colors">
            <span className="text-xl font-black tracking-tighter text-white">
              b<span className="text-gray-500">.</span>H
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Join BuildHub</h1>
          <p className="text-gray-400">Create an account to start collaborating</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white text-sm font-semibold mb-2">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={`input-field ${errors.username ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              placeholder="your_username"
              required
            />
            {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username as string}</p>}
            
            {formData.username && !errors.username && (
              <div className="mt-2 space-y-1">
                {usernameChecks.map((check, index) => (
                  <div key={index} className={`flex items-center text-xs ${check.valid ? 'text-green-400' : 'text-gray-500'}`}>
                    <span className="mr-2">{check.valid ? '✓' : '○'}</span>
                    {check.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`input-field ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              placeholder="you@example.com"
              required
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email as string}</p>}
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`input-field ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              placeholder="••••••••"
              required
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password as string}</p>}
            
            {formData.password && !errors.password && (
              <div className="mt-3 space-y-2">
                {(() => {
                  const strength = calculatePasswordStrength(formData.password);
                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">Strength:</span>
                        <span className={`text-xs font-semibold ${strength.textColor}`}>
                          {strength.level}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all ${strength.color}`}
                          style={{ width: `${(strength.score / 5) * 100}%` }}
                        />
                      </div>
                      <div className="space-y-1 mt-2">
                        <div className={`flex items-center text-xs ${strength.checks[0] ? 'text-green-400' : 'text-gray-500'}`}>
                          <span className="mr-2">{strength.checks[0] ? '✓' : '○'}</span>
                          At least 8 characters
                        </div>
                        <div className={`flex items-center text-xs ${strength.checks[1] ? 'text-green-400' : 'text-gray-500'}`}>
                          <span className="mr-2">{strength.checks[1] ? '✓' : '○'}</span>
                          One uppercase letter
                        </div>
                        <div className={`flex items-center text-xs ${strength.checks[2] ? 'text-green-400' : 'text-gray-500'}`}>
                          <span className="mr-2">{strength.checks[2] ? '✓' : '○'}</span>
                          One lowercase letter
                        </div>
                        <div className={`flex items-center text-xs ${strength.checks[3] ? 'text-green-400' : 'text-gray-500'}`}>
                          <span className="mr-2">{strength.checks[3] ? '✓' : '○'}</span>
                          One number
                        </div>
                        <div className={`flex items-center text-xs ${strength.checks[4] ? 'text-green-400' : 'text-gray-500'}`}>
                          <span className="mr-2">{strength.checks[4] ? '✓' : '○'}</span>
                          One special character (!@#$%^&*)
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`input-field ${errors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
              placeholder="••••••••"
              required
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword as string}</p>}
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="text-gray-400 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-primary/80 font-semibold">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Register;
