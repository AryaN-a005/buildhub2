import { Link } from "react-router-dom";
import { memo } from "react";

interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  isOwner?: boolean;
  className?: string;
}

export function ProjectCard({
  id,
  title,
  description,
  techStack,
  isOwner,
  className
}: ProjectCardProps) {
  return (
    <Link
      to={`/projects/${id}`}
      className={`block p-4 rounded-lg border border-dark-card bg-card-bg hover:border-primary/50 transition-colors group ${className || ""}`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="font-semibold text-white group-hover:text-primary transition-colors line-clamp-2 flex-1">
          {title}
        </h3>
        {isOwner && (
          <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded shrink-0">
            Owner
          </span>
        )}
      </div>

      <p className="text-sm text-gray-400 mb-3 line-clamp-2">
        {description}
      </p>

      {techStack.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
              {tech}
            </span>
          ))}
          {techStack.length > 3 && (
            <span className="text-xs text-gray-400">
              +{techStack.length - 3}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

export const MemoProjectCard = memo(ProjectCard);
