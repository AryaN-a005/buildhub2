import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../app/store";
import HomeIcon from "../icons/home";
import DashboardIcon from "../icons/dashboard";
import ProjectsIcon from "../icons/projects";
import CommunityIcon from "../icons/community";
import UsersIcon from "../icons/users";

export default function MobileNav() {
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();

  const navItems = [
    { icon: HomeIcon, label: "Home", href: "/" },
    { icon: ProjectsIcon, label: "Projects", href: "/projects" },
    { icon: UsersIcon, label: "Devs", href: "/developers" },
    { icon: CommunityIcon, label: "Posts", href: "/community" },
  ];

  if (isAuthenticated) {
    // Replace Home with Dashboard for authenticated users in the bottom nav
    navItems[0] = { icon: DashboardIcon, label: "Dash", href: "/dashboard" };
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card-bg/95 backdrop-blur-md border-t border-gh px-2 py-2 pb-safe">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex flex-col items-center gap-1 p-2 min-w-[64px] transition-colors ${
                isActive ? "text-primary" : "text-gray-400"
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-[10px] font-medium uppercase tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
