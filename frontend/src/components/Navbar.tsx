import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../app/store";
import Button from "./Button";
import { useState, useEffect } from "react";
import axiosInstance from "../services/axios";
import type { Project } from "../types";
import MenuIcon from "../icons/menu";
import CloseIcon from "../icons/close";

const baseNavLinks = [
  { href: "/community", label: "Community" },
  { href: "/projects", label: "Projects" },
  { href: "/developers", label: "Developers" },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuthStore();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";
  const [pendingCount, setPendingCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchPendingRequests = async () => {
      if (!isAuthenticated || !user) return;
      try {
        const { data } = await axiosInstance.get('/projects/my-projects');
        const projects: Project[] = Array.isArray(data) ? data : data.projects || [];
        
        const count = projects.reduce((total, project) => {
          // Only count if user is owner
          const ownerId = typeof project.owner === 'string' ? project.owner : project.owner._id;
          if (ownerId !== user._id) return total;
          
          const pending = project.joinRequests?.filter(req => req.status === 'PENDING').length || 0;
          return total + pending;
        }, 0);
        
        setPendingCount(count);
      } catch (error) {
        console.error("Failed to check pending requests", error);
      }
    };

    fetchPendingRequests();
    const interval = setInterval(fetchPendingRequests, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, user]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const navLinks = isAuthenticated
    ? [{ href: "/dashboard", label: "Dashboard" }, ...baseNavLinks]
    : baseNavLinks;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gh bg-card-bg">
      <div className="max-w-7xl mx-auto px-6 flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-1 group shrink-0">
            <span className="text-2xl font-black tracking-tighter text-white">
              build<span className="text-gray-500 group-hover:text-primary transition-colors">Hub</span>
            </span>
          </Link>

          {!isAuthPage && (
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`text-sm transition-colors ${
                    location.pathname === link.href
                      ? "text-white font-semibold border-b-2 border-primary pb-1"
                      : "text-gray-400 hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4">
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <Button variant="secondary" size="sm">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Sign Up</Button>
                </Link>
              </>
            ) : (
              <>
                {pendingCount > 0 && (
                  <Link 
                    to="/my-projects" 
                    className="relative mr-2 text-gray-400 hover:text-primary transition-colors"
                    title={`${pendingCount} pending join request${pendingCount !== 1 ? 's' : ''}`}
                  >
                    <span className="text-sm">Notifications</span>
                    <span className="absolute -top-1 -right-4 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {pendingCount > 9 ? '9+' : pendingCount}
                    </span>
                  </Link>
                )}
                <Link to="/my-profile" className="text-gray-400 hover:text-primary transition-colors text-sm">
                  Profile
                </Link>
                <button 
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-primary transition-colors text-sm"
                >
                  Log Out
                </button>
              </>
            )}
          </div>

          <button 
            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gh bg-card-bg px-6 py-6 space-y-6 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`text-lg transition-colors ${
                  location.pathname === link.href
                    ? "text-primary font-bold"
                    : "text-gray-300"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-6 border-t border-gh flex flex-col gap-4">
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <Button variant="secondary" className="w-full">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="w-full">Sign Up</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/my-projects" className="flex items-center justify-between text-gray-300 text-lg">
                  <span>Notifications</span>
                  {pendingCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </Link>
                <Link to="/my-profile" className="text-gray-300 text-lg">
                  Profile
                </Link>
                <button 
                  onClick={handleLogout}
                  className="text-left text-red-400 text-lg font-medium"
                >
                  Log Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
