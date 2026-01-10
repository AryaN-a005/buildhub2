import { useState, useEffect } from 'react';
import Card from '../components/Card';
import { DeveloperCard } from './DeveloperCard';
import { FilterButton } from '../components/FilterButton';
import { SearchInput } from '../components/SearchInput';
import axiosInstance from '../services/axios';
import { AxiosError } from 'axios';
import type { User } from '../types';

const techCategories = ['All', 'Frontend', 'Backend', 'DevOps', 'AI/ML', 'UI/UX'];

const categoryTechMap: Record<string, string[]> = {
  Frontend: ['React', 'Vue.js', 'Next.js', 'Angular', 'Svelte'],
  Backend: ['Node.js', 'Python', 'Django', 'Go', 'Rust'],
  DevOps: ['Docker', 'Kubernetes', 'Terraform', 'AWS', 'GitHub Actions'],
  'AI/ML': ['TensorFlow', 'PyTorch', 'Python', 'Scikit-learn'],
  'UI/UX': ['Figma', 'UI Design', 'Framer', 'Design System'],
};

export default function Developers() {
  const [developers, setDevelopers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDevelopers = async () => {
      setIsLoading(true);
      try {
        const { data } = await axiosInstance.get('/users/search/available?limit=50');
        setDevelopers(data.users || []);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch developers:', err);
        const axiosError = err as AxiosError<{ message?: string }>;
        setError(axiosError.response?.data?.message || (err instanceof Error ? err.message : 'Failed to load developers'));
        setDevelopers([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDevelopers();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-400">Loading developers...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-400">{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  const filteredDevelopers = developers.filter((dev) => {
    const username = dev.username || '';
    const bio = dev.bio || '';
    const skills = dev.skills || [];

    const matchesSearch =
      username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skills.some((skill) =>
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );

    if (selectedCategory === 'All') {
      return matchesSearch;
    }

    const categoryTechs = categoryTechMap[selectedCategory] || [];
    const matchesCategory = skills.some((skill) =>
      categoryTechs.some((ct) => ct.toLowerCase() === skill.toLowerCase())
    );

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-12">
        <h1 className="section-title mb-4">
          Find developers. Join teams you trust.
        </h1>
        <p className="text-muted-text text-lg mb-8 max-w-3xl">
          Connect with talented developers who share your passion for building great software.
        </p>

        <div className="mb-8">
          <SearchInput
            placeholder="Search developers..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>

        <div className="flex gap-3 flex-wrap">
          {techCategories.map((category) => (
            <FilterButton
              key={category}
              label={category}
              isActive={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDevelopers.map((dev) => (
          <DeveloperCard key={dev._id} {...dev} />
        ))}
      </div>

      {filteredDevelopers.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No developers found matching your criteria.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
