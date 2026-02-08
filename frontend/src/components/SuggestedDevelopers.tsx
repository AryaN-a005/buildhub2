import { useState, useEffect } from 'react';
import { AxiosError } from 'axios';
import axiosInstance from '../services/axios';
import Card from './Card';

interface MatchScore {
  userId: string;
  username: string;
  avatar?: string;
  headline?: string;
  score: number;
  matchedSkills: string[];
  matchPercentage: number;
}

interface SuggestedDevelopersProps {
  projectId: string;
}

export const SuggestedDevelopers = ({ projectId }: SuggestedDevelopersProps) => {
  const [suggestions, setSuggestions] = useState<MatchScore[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get(`/matching/developers/${projectId}`);
        setSuggestions(data.suggestions || []);
      } catch (err) {
        const axiosError = err as AxiosError<{ message?: string }>;
        setError(axiosError.response?.data?.message || 'Failed to load suggestions');
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (projectId) {
      fetchSuggestions();
    }
  }, [projectId]);

  if (isLoading) {
    return (
      <Card className="mt-8">
        <div className="text-center py-8">
          <p className="text-gray-400">Loading developer suggestions...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="mt-8">
        <div className="text-center py-8">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      </Card>
    );
  }

  if (suggestions.length === 0) {
    return (
      <Card className="mt-8">
        <div className="text-center py-8">
          <p className="text-gray-400">No developer suggestions available yet.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Recommended for you
        </h3>
        <span className="text-xs text-primary font-medium">{suggestions.length} potential matches</span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.userId}
            onClick={() => window.location.href = `/profile/${suggestion.username}`}
            className="flex-shrink-0 w-48 p-3 rounded-xl bg-card-bg/50 border border-gh/50 hover:border-primary/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <img
                  src={
                    suggestion.avatar ||
                    `https://placehold.co/40x40/1a1a1a/6366f1?text=${suggestion.username?.[0]?.toUpperCase()}`
                  }
                  alt={suggestion.username}
                  className="w-10 h-10 rounded-full border border-gh group-hover:border-primary/50 transition-colors"
                />
                <div className="absolute -bottom-1 -right-1 bg-primary text-[8px] font-bold px-1 rounded-full text-white border border-secondary">
                  {suggestion.matchPercentage}%
                </div>
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate group-hover:text-primary transition-colors">
                  {suggestion.username}
                </h4>
                <p className="text-[10px] text-gray-500 truncate">
                  {suggestion.headline || 'Developer'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {suggestion.matchedSkills.slice(0, 2).map((skill) => (
                <span
                  key={skill}
                  className="px-1.5 py-0.5 rounded text-[9px] bg-primary/10 text-primary border border-primary/20"
                >
                  {skill}
                </span>
              ))}
              {suggestion.matchedSkills.length > 2 && (
                <span className="text-[9px] text-gray-500 flex items-center">
                  +{suggestion.matchedSkills.length - 2}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
