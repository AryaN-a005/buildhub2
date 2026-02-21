import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ProjectCard } from "./ProjectCard";
import Button from "../../components/Button";
import axiosInstance from "../../services/axios";
import { useAuthStore } from "../../app/store";
import type { Project } from "../../types";
import ProjectsIcon from "../../icons/projects";

const categories = ["All", "Frontend", "Backend", "DevOps", "AI/ML", "UI/UX"];

const categoryTechMap: Record<string, string[]> = {
  Frontend: ['React', 'Vue', 'Next.js', 'Angular', 'Svelte', 'Tailwind', 'CSS', 'HTML'],
  Backend: ['Node.js', 'Express', 'Python', 'Django', 'Go', 'Rust', 'Java', 'Spring', 'PostgreSQL', 'MongoDB'],
  DevOps: ['Docker', 'Kubernetes', 'Terraform', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Jenkins'],
  'AI/ML': ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'OpenCV'],
  'UI/UX': ['Figma', 'Adobe', 'Sketch', 'Design'],
};

export default function Projects() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      try {
        const { data } = await axiosInstance.get('/projects?limit=50');
        setProjects(data.projects || []);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch projects", err);
        setError("Failed to load projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
  const search = searchQuery?.toLowerCase() || "";

  const matchesSearch =
    (project.title?.toLowerCase() || "").includes(search) ||
    (project.description?.toLowerCase() || "").includes(search) ||
    project.requiredTechStack?.some((tech) =>
      tech?.toLowerCase().includes(search)
    ) || false;


    if (selectedCategory === "All") {
      return matchesSearch;
    }

    const categoryTechs = categoryTechMap[selectedCategory] || [];
    // Check if project has ANY of the tech in the category
    // Or maybe if the user manually tagged it? 
    // Since we don't have explicit category field, we infer from tech stack.
    const matchesCategory = project.requiredTechStack?.some((tech) =>
      categoryTechs.some((ct) => ct.toLowerCase() === tech.toLowerCase())
    ) || false;

    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center py-12 text-gray-400">Loading projects...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center py-12 text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="text-primary">
            <ProjectsIcon />
          </div>
          <h1 className="section-title mb-0">Projects</h1>
        </div>
        <Link to="/create-project" className="w-full sm:w-auto">
          <Button variant="primary" className="w-full sm:px-6">+ New Project</Button>
        </Link>
      </div>

      <div className="mb-6 space-y-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="input-field w-full"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedCategory === category
                  ? "bg-primary text-white"
                  : "bg-dark-card text-gray-400 hover:text-primary"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          No projects found. Be the first to create one!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              id={project._id}
              title={project.title}
              description={project.description}
              thumbnail={project.thumbnail}
              synopsis={project.synopsis}
              techStack={project.requiredTechStack}
              isOwner={project.owner && (typeof project.owner === 'string' ? project.owner === user?._id : project.owner._id === user?._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
