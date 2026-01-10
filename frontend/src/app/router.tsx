import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store';
import Layout from '../components/Layout';
import ScrollToTop from '../components/ScrollToTop';

import Home from '../pages/Home';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ProfileCompletion from '../pages/auth/ProfileCompletion';
import Dashboard from '../pages/Dashboard';
import ProjectList from '../pages/projects/ProjectList';
import ProjectDetails from '../pages/projects/ProjectDetails';
import PostDetails from '../pages/PostDetails';
import CreateProject from '../pages/projects/CreateProject';
import CreatePost from '../pages/CreatePost';
import MyProjects from '../pages/projects/MyProjects';
import ManageProject from '../pages/projects/ManageProject';
import Community from '../pages/Community';
import Developers from '../pages/Developers';
import Profile from '../pages/Profile';
import MyProfile from '../pages/MyProfile';
import NotFound from '../pages/NotFound';

// Static pages
import About from '../pages/static/About';
import FAQ from '../pages/static/FAQ';
import Privacy from '../pages/static/Privacy';
import Terms from '../pages/static/Terms';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  if (user && !user.profileComplete) {
    return <Navigate to="/profile-completion" />;
  }
  return <Layout>{children}</Layout>;
};

const Router = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile-completion" element={<ProfileCompletion />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <Layout>
              <ProjectList />
            </Layout>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <Layout>
              <ProjectDetails />
            </Layout>
          }
        />
        <Route
          path="/posts/:id"
          element={
            <Layout>
              <PostDetails />
            </Layout>
          }
        />
        <Route
          path="/create-project"
          element={
            <ProtectedRoute>
              <CreateProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-post"
          element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-projects"
          element={
            <ProtectedRoute>
              <MyProjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id/manage"
          element={
            <ProtectedRoute>
              <ManageProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/community"
          element={
            <Layout>
              <Community />
            </Layout>
          }
        />
        <Route
          path="/developers"
          element={
            <Layout>
              <Developers />
            </Layout>
          }
        />
        <Route
          path="/my-profile"
          element={
            <ProtectedRoute>
              <MyProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:username"
          element={
            <Layout>
              <Profile />
            </Layout>
          }
        />

        {/* Static Pages */}
        <Route
          path="/about"
          element={
            <Layout>
              <About />
            </Layout>
          }
        />
        <Route
          path="/faq"
          element={
            <Layout>
              <FAQ />
            </Layout>
          }
        />
        <Route
          path="/privacy"
          element={
            <Layout>
              <Privacy />
            </Layout>
          }
        />
        <Route
          path="/terms"
          element={
            <Layout>
              <Terms />
            </Layout>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
