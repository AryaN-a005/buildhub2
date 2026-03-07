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

interface NavbarProps {
  variant?: 'default' | 'landing';
}

export default function Navbar({ variant = 'default' }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuthStore();
  const isLanding = variant === 'landing';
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

  const navLinkClass = (href: string) => {
    if (isLanding) {
      return location.pathname === href
        ? 'border-b-2 border-dark pb-1 text-dark font-semibold'
        : 'text-dark/65 hover:text-accent transition-colors';
    }

    return location.pathname === href
      ? 'text-white font-semibold border-b-2 border-primary pb-1'
      : 'text-gray-400 hover:text-primary';
  };

  const landingPillClass =
    'inline-flex items-center justify-center rounded-full border-2 border-dark px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-dark transition duration-200 hover:-translate-y-0.5';

  return (
    <header
      className={`sticky top-0 z-50 w-full ${
        isLanding ? 'border-b-2 border-dark bg-cream/90 backdrop-blur-xl' : 'border-b border-gh bg-card-bg'
      }`}
    >
      <div className={`mx-auto flex items-center justify-between px-6 ${isLanding ? 'h-20 max-w-7xl' : 'h-16 max-w-7xl'}`}>
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-1 group shrink-0">
            <span className={`${isLanding ? 'font-display text-3xl uppercase tracking-[-0.06em] text-dark' : 'text-2xl font-black tracking-tighter text-white'}`}>
              build<span className={`${isLanding ? 'text-accent group-hover:text-dark' : 'text-gray-500 group-hover:text-primary'} transition-colors`}>Hub</span>
            </span>
          </Link>

          {!isAuthPage && (
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`text-sm transition-colors ${navLinkClass(link.href)}`}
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
                {isLanding ? (
                  <>
                    <Link to="/login" className={`${landingPillClass} bg-white hover:bg-heirlock-blue`}>
                      Sign In
                    </Link>
                    <Link to="/register" className={`${landingPillClass} bg-accent hover:bg-accent-light`}>
                      Sign Up
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/login">
                      <Button variant="secondary" size="sm">Sign In</Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="primary" size="sm">Sign Up</Button>
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                {pendingCount > 0 && (
                  <Link 
                    to="/my-projects" 
                    className={`relative mr-2 transition-colors ${isLanding ? 'text-dark/65 hover:text-accent' : 'text-gray-400 hover:text-primary'}`}
                    title={`${pendingCount} pending join request${pendingCount !== 1 ? 's' : ''}`}
                  >
                    <span className="text-sm">Notifications</span>
                    <span className="absolute -top-1 -right-4 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {pendingCount > 9 ? '9+' : pendingCount}
                    </span>
                  </Link>
                )}
                <Link to="/my-profile" className={`text-sm transition-colors ${isLanding ? 'text-dark/65 hover:text-accent' : 'text-gray-400 hover:text-primary'}`}>
                  Profile
                </Link>
                <button 
                  onClick={handleLogout}
                  className={`text-sm transition-colors ${isLanding ? 'text-dark/65 hover:text-accent' : 'text-gray-400 hover:text-primary'}`}
                >
                  Log Out
                </button>
              </>
            )}
          </div>

          <button 
            className={`p-2 transition-colors md:hidden ${isLanding ? 'text-dark/65 hover:text-dark' : 'text-gray-400 hover:text-white'}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          className={`animate-in slide-in-from-top space-y-6 px-6 py-6 duration-200 md:hidden ${
            isLanding ? 'border-t-2 border-dark bg-cream' : 'border-t border-gh bg-card-bg'
          }`}
        >
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`text-lg transition-colors ${
                  isLanding
                    ? location.pathname === link.href
                      ? 'font-bold text-dark'
                      : 'text-dark/70'
                    : location.pathname === link.href
                      ? 'text-primary font-bold'
                      : 'text-gray-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={`flex flex-col gap-4 pt-6 ${isLanding ? 'border-t-2 border-dark' : 'border-t border-gh'}`}>
            {!isAuthenticated ? (
              <>
                {isLanding ? (
                  <>
                    <Link to="/login" className={`${landingPillClass} w-full bg-white hover:bg-heirlock-blue`}>
                      Sign In
                    </Link>
                    <Link to="/register" className={`${landingPillClass} w-full bg-accent hover:bg-accent-light`}>
                      Sign Up
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/login">
                      <Button variant="secondary" className="w-full">Sign In</Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="primary" className="w-full">Sign Up</Button>
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link to="/my-projects" className={`flex items-center justify-between text-lg ${isLanding ? 'text-dark/70' : 'text-gray-300'}`}>
                  <span>Notifications</span>
                  {pendingCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </Link>
                <Link to="/my-profile" className={`text-lg ${isLanding ? 'text-dark/70' : 'text-gray-300'}`}>
                  Profile
                </Link>
                <button 
                  onClick={handleLogout}
                  className={`text-left text-lg font-medium ${isLanding ? 'text-accent' : 'text-red-400'}`}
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
