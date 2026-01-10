import { useState, useEffect } from 'react';
import { AxiosError } from 'axios';
import { Link } from 'react-router-dom';
import axiosInstance from '../services/axios';
import Card from './Card';
import Button from './Button';

interface ProjectMatchScore {
  userId: string;
  username: string;
  avatar?: string;
  headline?: string;
  score: number;
  matchedSkills: string[];
  matchPercentage: number;
  thumbnail?: string;
  description?: string;
}

export const SuggestedProjects = () => {
  const [suggestions, setSuggestions] = useState<ProjectMatchScore[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get('/matching/projects');
        setSuggestions(data.suggestions || []);
      } catch (err) {
        const axiosError = err as AxiosError<{ message?: string }>;
        setError(axiosError.response?.data?.message || 'Failed to load suggestions');
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-gray-400">Loading project suggestions...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      </Card>
    );
  }

  if (suggestions.length === 0) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-gray-400">No project suggestions available yet.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white mb-4">
          Projects for You ({suggestions.length})
        </h3>
        <p className="text-gray-400 text-sm mb-6">
          Based on your skills and experience
        </p>

        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.userId}
              className="p-4 rounded-lg bg-secondary/30 border border-gh/30 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start gap-4">
                <img
                  src={
                    suggestion.thumbnail ||
                    `https://placehold.co/60x60/1a1a1a/6366f1?text=${suggestion.username?.substring(0, 2)?.toUpperCase()}`
                  }
                  alt={suggestion.username}
                  className="w-14 h-14 rounded-lg border border-gh object-cover flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-white font-semibold truncate">
                      {suggestion.username}
                    </h4>
                    <div className="text-right">
                      <div className="text-sm font-bold text-primary">
                        {suggestion.matchPercentage}% Match
                      </div>
                    </div>
                  </div>

                  {suggestion.description && (
                    <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                      {suggestion.description}
                    </p>
                  )}

                  {suggestion.matchedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {suggestion.matchedSkills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="inline-block px-2 py-1 rounded-full text-xs bg-primary/20 text-primary border border-primary/30"
                        >
                          {skill}
                        </span>
                      ))}
                      {suggestion.matchedSkills.length > 3 && (
                        <span className="inline-block px-2 py-1 text-xs text-gray-400">
                          +{suggestion.matchedSkills.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  <Link to={`/projects/${suggestion.userId}`}>
                    <Button className="w-full text-sm">
                      View Project
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};
