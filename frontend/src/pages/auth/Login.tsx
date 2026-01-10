import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../../app/store';
import { authAPI } from '../../features/auth/auth.api';
import { loginSchema, type LoginFormData } from '../../features/auth/auth.validation';
import Button from '../../components/Button';
import Card from '../../components/Card';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const { addNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LoginFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const validated = loginSchema.parse(formData);
      const response = await authAPI.login(validated.email, validated.password);
      login(response.user, response.accessToken, response.refreshToken);
      addNotification(`Welcome back, ${response.user.username}!`, 'success');
      const from = location.state?.from || '/dashboard';
      navigate(from);
    } catch (error: unknown) {
      const err = error as { errors?: Array<{ path: Array<string>; message: string }>; response?: { status?: number; data?: { message?: string } }; code?: string };
      if (err.errors) {
        const fieldErrors: Partial<LoginFormData> = {};
        err.errors.forEach((validationErr) => {
          const field = validationErr.path[0] as keyof LoginFormData;
          fieldErrors[field] = validationErr.message as unknown as string;
        });
        setErrors(fieldErrors);
        addNotification('Please check your input and try again', 'warning');
      } else if (err.response?.status === 401) {
        addNotification('Invalid email or password', 'error');
      } else if (err.response?.status === 400) {
        addNotification(err.response?.data?.message || 'Invalid request', 'error');
      } else if (err.response?.status && err.response.status >= 500) {
        addNotification('Server error. Please try again later', 'error');
      } else if (err.code === 'ERR_NETWORK') {
        addNotification('Network error. Please check your connection', 'error');
      } else {
        addNotification(err.response?.data?.message || 'Login failed', 'error');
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
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to your BuildHub account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
          </div>

          <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="text-gray-400 text-center mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary hover:text-primary/80 font-semibold">
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;
