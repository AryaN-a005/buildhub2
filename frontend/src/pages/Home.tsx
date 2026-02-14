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
      <section className="relative overflow-hidden pt-24 pb-20 md:pt-32 md:pb-40 bg-secondary">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-[800px] h-[800px] bg-primary/20 blur-[150px] rounded-full opacity-40 pointer-events-none animate-pulse-slow" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-[600px] h-[600px] bg-purple-600/10 blur-[120px] rounded-full opacity-30 pointer-events-none" />
        
        {/* Network Visualization Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
          <svg className="w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <defs>
              <pattern id="network-grid" width="100" height="100" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="rgba(31, 111, 235, 0.4)" />
                <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(31, 111, 235, 0.05)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#network-grid)" />
            {/* Animated glowing nodes */}
            <circle cx="200" cy="300" r="2" fill="#1f6feb" className="animate-pulse-slow">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="4s" repeatCount="indefinite" />
            </circle>
            <circle cx="800" cy="150" r="2" fill="#7d46da" className="animate-pulse-slow">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="5s" repeatCount="indefinite" />
            </circle>
            <circle cx="500" cy="600" r="2" fill="#238636" className="animate-pulse-slow">
              <animate attributeName="opacity" values="0.2;1;0.2" dur="6s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="text-left animate-fade-in">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                THE FUTURE OF COLLABORATION
              </div>
              <h1 className="text-6xl md:text-8xl font-extrabold text-white mb-8 tracking-tighter leading-[1] lg:max-w-2xl">
                Built by <span className="text-gradient">builders</span>, for builders.
              </h1>
              <p className="text-lg md:text-2xl text-muted-text mb-10 max-w-xl leading-relaxed">
                BuildHub is the premium ecosystem where high-performance teams ship open-source projects. 
                Find elite collaborators and turn your vision into code.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to={isAuthenticated ? '/create-project' : '/register'}>
                  <Button variant="primary" size="lg" className="w-full sm:w-auto px-10 py-5 text-xl shadow-2xl shadow-primary/40 hover:scale-105 transform transition-all duration-300">
                    Get Started Free
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/projects">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto px-10 py-5 text-xl border-gh hover:bg-white/5 hover:border-muted-text">
                      Explore Ecosystem
                    </Button>
                  </Link>
                )}
              </div>
              

            </div>

            <div className="relative hidden lg:block">
              {/* Product Mockup Visual */}
              <div className="relative z-10 rounded-2xl border border-gh bg-[#0d1117]/90 backdrop-blur-2xl shadow-[0_0_100px_rgba(31,111,235,0.15)] overflow-hidden group animate-float animate-glow">
                {/* Window Controls */}
                <div className="flex items-center gap-2 px-6 py-4 border-b border-gh bg-[#161b22]">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                    <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                    <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  </div>
                  <div className="mx-auto text-xs text-gray-500 font-mono tracking-widest opacity-50 uppercase">Project Console</div>
                </div>
                
                {/* Mockup Content */}
                <div className="p-8">
                  <div className="flex items-start justify-between mb-8">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                          </svg>
                        </div>
                        <div>
                          <div className="h-5 w-48 bg-gh rounded-full mb-1.5 animate-pulse" />
                          <div className="h-3 w-32 bg-gh/40 rounded-full" />
                        </div>
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded-md bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-bold uppercase tracking-tighter">Production Ready</div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                      { label: 'Uptime', val: '99.9%', color: 'text-primary' },
                      { label: 'Velocity', val: '+42%', color: 'text-green-500' },
                      { label: 'Health', val: 'Good', color: 'text-purple-500' }
                    ].map((stat, i) => (
                      <div key={i} className="p-4 rounded-xl border border-gh bg-gh/10 group-hover:bg-gh/20 transition-colors">
                        <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{stat.label}</p>
                        <p className={`text-xl font-bold ${stat.color}`}>{stat.val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-5 rounded-xl border border-gh bg-[#161b22] space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <p className="text-xs text-white font-semibold">Active Pipeline</p>
                      </div>
                      <span className="text-[10px] font-mono text-gray-500">v1.2.4-stable</span>
                    </div>
                    <div className="flex items-end gap-2 h-24 pt-2">
                      {[60, 40, 90, 75, 50, 85, 95, 65, 80, 45, 70, 85].map((h, i) => (
                        <div 
                          key={i} 
                          className="flex-1 bg-gradient-to-t from-primary/20 to-primary/60 hover:to-primary transition-all duration-500 rounded-t-sm" 
                          style={{ height: `${h}%`, transitionDelay: `${i * 50}ms` }} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Status Badges */}
              <div className="absolute -top-10 -left-10 p-4 rounded-2xl border border-gh bg-[#0d1117] shadow-2xl z-20 animate-float" style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">New Proposal</p>
                    <p className="text-sm text-white font-bold">Smart Contract Audit</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute top-1/2 -right-16 p-4 rounded-2xl border border-gh bg-[#0d1117] shadow-2xl z-20 animate-float" style={{ animationDelay: '1.5s' }}>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <img key={i} src={`https://i.pravatar.cc/100?u=${i+50}`} className="w-6 h-6 rounded-full border-2 border-secondary" alt="" />
                    ))}
                  </div>
                  <span className="text-xs text-white font-medium">3 members active</span>
                </div>
              </div>

              {/* Glowing Background Orbs */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/10 blur-[100px] rounded-full -z-10 animate-pulse-slow" />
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
                  <p className="text-sm text-muted-text mb-4">Join the ecosystem where builders collaborate on the future of open source.</p>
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
