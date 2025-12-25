import { Link } from 'react-router-dom';
import { useAuthStore } from '../app/store';
import Button from '../components/Button';
import Layout from '../components/Layout';
import RecentPosts from '../components/RecentPosts';
import TrendingProjects from '../components/TrendingProjects';

const Home = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Layout>
      <section className="px-6 py-16 bg-gradient-to-b from-secondary via-secondary to-card-bg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Build projects. Find teammates. Ship faster.
          </h1>
          <Link to={isAuthenticated ? '/create-project' : '/register'}>
            <Button variant="primary" size="lg">
              Share a Project
            </Button>
          </Link>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <RecentPosts />
            </div>
            <div className="lg:col-span-1">
              <TrendingProjects />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Home;
