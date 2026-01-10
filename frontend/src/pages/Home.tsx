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
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-20 md:pt-32 md:pb-32 bg-secondary">
        {/* Background Glows */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-[400px] h-[400px] bg-purple-600/10 blur-[100px] rounded-full opacity-20 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-4xl">
            <h1 className="text-6xl md:text-8xl font-extrabold text-white mb-8 tracking-tighter leading-[1.1]">
              The collaboration platform for <span className="text-gradient">modern builders.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-text mb-10 max-w-2xl leading-relaxed">
              BuildHub is where developers meet, collaborate on open-source projects, and turn ideas into reality. 
              Find your next team today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to={isAuthenticated ? '/create-project' : '/register'}>
                <Button variant="primary" size="lg" className="w-full sm:w-auto px-10 py-4 text-lg">
                  Get Started
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/projects">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto px-10 py-4 text-lg">
                    Explore Projects
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-24 bg-secondary border-t border-gh">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 card bg-gradient-to-br from-card-bg to-secondary">
              <div className="h-full flex flex-col">
                <div className="mb-8">
                  <span className="text-primary text-sm font-bold uppercase tracking-widest mb-2 block">Collaboration</span>
                  <h3 className="text-3xl font-bold text-white mb-4">Real-time Project Chat</h3>
                  <p className="text-muted-text">Communicate with your teammates instantly using built-in project rooms.</p>
                </div>
                <div className="mt-auto bg-secondary rounded-lg border border-gh p-4 font-mono text-sm text-primary">
                  <div className="flex gap-2 mb-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/50" />
                    <span className="w-3 h-3 rounded-full bg-yellow-500/50" />
                    <span className="w-3 h-3 rounded-full bg-green-500/50" />
                  </div>
                  <p className="text-gray-500"># System: Connection established.</p>
                  <p className="text-white"><span className="text-purple-400">@dev_alpha</span>: Just pushed the latest changes!</p>
                  <p className="text-white"><span className="text-primary">@build_hub</span>: Awesome, I'll review them now.</p>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-card-bg to-secondary">
              <span className="text-accent text-sm font-bold uppercase tracking-widest mb-2 block">Matchmaking</span>
              <h3 className="text-3xl font-bold text-white mb-4">Find Your Stack</h3>
              <p className="text-muted-text mb-8">Filter projects by technology, difficulty, and team size.</p>
              <div className="flex flex-wrap gap-2">
                {['React', 'Node.js', 'Rust', 'AI/ML', 'Docker'].map(tag => (
                  <span key={tag} className="bg-accent/10 text-accent border border-accent/30 px-3 py-1 rounded-full text-xs font-semibold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="px-6 py-24 bg-secondary relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-10">
                <h2 className="section-title mb-0">Community Updates</h2>
                <div className="h-[1px] flex-1 bg-gh" />
              </div>
              <RecentPosts />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="flex items-center gap-4 mb-10">
                  <h2 className="text-2xl font-bold text-white">Trending</h2>
                  <div className="h-[1px] flex-1 bg-gh" />
                </div>
                <TrendingProjects />
                
                <div className="mt-8 card bg-primary/5 border-primary/20">
                  <h4 className="font-bold text-white mb-2">Build Together</h4>
                  <p className="text-sm text-muted-text mb-4">Join over 1,000+ developers building the future of open source.</p>
                  <Link to="/register">
                    <Button variant="primary" size="sm" className="w-full">Join Now</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-b from-secondary to-[#010409] border-t border-gh">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Ready to start building?</h2>
          <Link to="/register">
            <Button variant="primary" size="lg" className="px-12 py-4 text-xl">
              Create your account
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default Home;
