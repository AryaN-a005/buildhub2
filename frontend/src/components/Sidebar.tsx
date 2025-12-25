import { Link } from 'react-router-dom';
import { useUIStore } from '../app/store';
import DashboardIcon from '../icons/dashboard';
import ProjectsIcon from '../icons/projects';
import MyProjectsIcon from '../icons/myProjects';
import CommunityIcon from '../icons/community';
// Assuming we have a profile icon, typically reused or a user avatar is used. 
// If 'My Profile' icon is needed, we can use a generic user icon or similar.
// Let's check icons folder content again or reuse existing.
// I'll create a UserIcon file to be consistent.

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-person" viewBox="0 0 16 16">
    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>
  </svg>
);

const Sidebar = () => {
  const { sidebarOpen } = useUIStore();

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Projects', path: '/projects', icon: <ProjectsIcon /> },
    { label: 'My Projects', path: '/my-projects', icon: <MyProjectsIcon /> },
    { label: 'Community', path: '/community', icon: <CommunityIcon /> },
    { label: 'My Profile', path: '/my-profile', icon: <UserIcon /> },
  ];

  return (
    <aside
      className={`fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-card-bg border-r border-dark-card transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0 z-30 overflow-y-auto`}
    >
      <div className="p-4">
        <h2 className="text-xl font-bold text-primary mb-8">Menu</h2>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 text-white rounded-lg hover:bg-dark-card transition-colors group"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
