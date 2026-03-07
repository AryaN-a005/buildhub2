import { Link } from 'react-router-dom';
import { useAuthStore } from '../app/store';
import Layout from '../components/Layout';
import RecentPosts from '../components/RecentPosts';
import TrendingProjects from '../components/TrendingProjects';

const spotlightStats = [
  { value: '18k+', label: 'builders scouting for serious teammates', tone: 'bg-heirlock-yellow' },
  { value: '220+', label: 'active projects across web, AI, and infra', tone: 'bg-heirlock-pink' },
  { value: '48h', label: 'to get your first meaningful reply', tone: 'bg-heirlock-blue' },
  { value: '24/7', label: 'updates, rooms, and collaboration signals', tone: 'bg-heirlock-green' },
];

const capabilityCards = [
  {
    eyebrow: 'Project Rooms',
    title: 'One place for context, people, and momentum.',
    description:
      'Organize the work around a real build instead of spreading the team across DMs, docs, and tabs that never sync.',
    tone: 'bg-heirlock-yellow',
  },
  {
    eyebrow: 'Smarter Discovery',
    title: 'Filter by stack, ambition, and readiness.',
    description:
      'Find projects that match your level, your tools, and the amount of commitment you can actually give.',
    tone: 'bg-heirlock-blue',
  },
  {
    eyebrow: 'Community Pulse',
    title: 'Stay close to builders who are actually shipping.',
    description:
      'Follow questions, progress notes, requests for help, and new launches without getting buried in generic noise.',
    tone: 'bg-heirlock-pink',
  },
];

const builderSteps = [
  {
    step: '01',
    title: 'Signal what you can build',
    body: 'Create a profile with skills, availability, and the kind of work you want to be pulled into.',
    tone: 'bg-heirlock-green',
  },
  {
    step: '02',
    title: 'Join or launch a focused project',
    body: 'Open a room with clear needs, or step into an existing project that already has movement.',
    tone: 'bg-heirlock-yellow',
  },
  {
    step: '03',
    title: 'Keep the momentum visible',
    body: 'Use posts, chat, and public progress to keep collaboration active and attract the right people faster.',
    tone: 'bg-heirlock-blue',
  },
];

const launchTape = [
  'open source startups',
  'hackathon follow-through',
  'frontend + backend duos',
  'AI prototypes',
  'design-engineering teams',
  'college builders',
  'shipping in public',
  'late-night side projects',
];

const networkMoments = [
  'New React + Node role posted for a founder-led product.',
  'Three builders joined an AI tooling project this morning.',
  'Community discussions are driving fresh project discovery.',
];

const Home = () => {
  const { isAuthenticated } = useAuthStore();

  const primaryHref = isAuthenticated ? '/create-project' : '/register';
  const primaryLabel = isAuthenticated ? 'Launch a Project' : 'Join BuildHub';
  const secondaryHref = isAuthenticated ? '/community' : '/projects';
  const secondaryLabel = isAuthenticated ? 'See Community Pulse' : 'Browse Live Projects';

  const primaryActionClass =
    'inline-flex items-center justify-center rounded-full border-2 border-dark bg-accent px-6 py-3 text-center font-mono text-xs font-semibold uppercase tracking-[0.22em] text-dark transition duration-200 hover:-translate-y-1 hover:bg-accent-light';
  const secondaryActionClass =
    'inline-flex items-center justify-center rounded-full border-2 border-dark bg-white px-6 py-3 text-center font-mono text-xs font-semibold uppercase tracking-[0.22em] text-dark transition duration-200 hover:-translate-y-1 hover:bg-heirlock-blue';

  return (
    <Layout variant="landing">
      <div className="overflow-hidden bg-cream text-dark">
        <section className="paper-grid relative overflow-hidden border-b-2 border-dark px-6 pb-20 pt-12 md:pb-24 md:pt-20">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(255,179,186,0.55),transparent_72%)]" />
          <div className="absolute -right-24 top-24 h-64 w-64 rounded-full bg-heirlock-blue blur-3xl opacity-80" />
          <div className="absolute -left-20 bottom-12 h-56 w-56 rounded-full bg-heirlock-green blur-3xl opacity-70" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border-2 border-dark bg-white px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-dark shadow-[6px_6px_0_#1A1A1A]">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                Open Source, Minus The Chaos
              </div>

              <h1 className="mt-8 max-w-4xl font-display text-5xl leading-[0.92] tracking-[-0.05em] text-dark sm:text-6xl lg:text-[6.4rem]">
                Find the people who can turn an idea into something shipped.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-dark/75 md:text-xl">
                BuildHub is a collaborative launchpad for developers, designers, and operators who want fewer vague conversations and more working products.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Link to={primaryHref} className={primaryActionClass}>
                  {primaryLabel}
                </Link>
                <Link to={secondaryHref} className={secondaryActionClass}>
                  {secondaryLabel}
                </Link>
              </div>

              <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {spotlightStats.map((stat) => (
                  <article
                    key={stat.label}
                    className={`${stat.tone} rounded-[1.6rem] border-2 border-dark p-5 shadow-[8px_8px_0_#1A1A1A]`}
                  >
                    <p className="font-display text-3xl tracking-[-0.04em] text-dark">{stat.value}</p>
                    <p className="mt-2 text-sm leading-6 text-dark/75">{stat.label}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[34rem]">
              <div className="absolute -top-10 left-10 hidden h-24 w-24 rounded-full bg-heirlock-pink blur-3xl lg:block" />
              <div className="absolute bottom-8 right-0 hidden h-28 w-28 rounded-full bg-heirlock-blue blur-3xl lg:block" />

              <div className="relative rounded-[2rem] border-2 border-dark bg-white p-5 shadow-[14px_14px_0_#1A1A1A]">
                <div className="flex items-center justify-between gap-4 border-b-2 border-border-gray pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Live Match Room</p>
                    <h2 className="mt-2 font-display text-3xl tracking-[-0.04em] text-dark">Builder Console</h2>
                  </div>
                  <span className="rounded-full border-2 border-dark bg-heirlock-green px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-dark">
                    Ready To Move
                  </span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
                  <div className="rounded-[1.5rem] border-2 border-dark bg-heirlock-yellow p-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Open Roles</p>
                    <div className="mt-4 space-y-3">
                      {['Frontend engineer for product polish', 'Backend partner for auth + infra', 'Operator for launch and feedback loops'].map((role) => (
                        <div
                          key={role}
                          className="rounded-2xl border-2 border-dark/15 bg-white/70 px-4 py-3 text-sm font-medium text-dark"
                        >
                          {role}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[1.5rem] border-2 border-dark bg-heirlock-blue p-5">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Momentum</p>
                          <p className="mt-2 font-display text-4xl tracking-[-0.04em] text-dark">+42%</p>
                        </div>
                        <div className="flex h-16 items-end gap-2">
                          {[38, 52, 46, 66, 72, 88].map((height) => (
                            <span
                              key={height}
                              className="w-3 rounded-full border border-dark bg-dark"
                              style={{ height: `${height}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[1.5rem] border-2 border-dark bg-heirlock-pink p-5">
                      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Team Signal</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex -space-x-3">
                          {['A', 'B', 'C'].map((member) => (
                            <span
                              key={member}
                              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-dark bg-white font-display text-sm text-dark"
                            >
                              {member}
                            </span>
                          ))}
                        </div>
                        <div>
                          <p className="font-display text-3xl tracking-[-0.04em] text-dark">3 active</p>
                          <p className="text-sm text-dark/70">with shared stack overlap</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-[1.5rem] border-2 border-dark bg-dark p-5 text-cream">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cream/60">Network Activity</p>
                    <span className="rounded-full border border-cream/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-cream/70">
                      Live
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {networkMoments.map((moment) => (
                      <div key={moment} className="flex items-start gap-3 rounded-2xl border border-cream/15 bg-white/5 px-4 py-3">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-accent" />
                        <p className="text-sm leading-6 text-cream/85">{moment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute -left-3 bottom-12 hidden w-52 rotate-[-5deg] rounded-[1.4rem] border-2 border-dark bg-heirlock-green p-4 shadow-[8px_8px_0_#1A1A1A] xl:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-dark/55">Fastest Growing Room</p>
                <p className="mt-3 font-display text-3xl tracking-[-0.04em] text-dark">AI Tooling</p>
                <p className="mt-2 text-sm leading-6 text-dark/75">Founders, backend engineers, and design-minded builders are clustering here right now.</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto mt-16 flex max-w-7xl flex-wrap gap-3">
            {launchTape.map((item, index) => (
              <span
                key={item}
                className={`rounded-full border-2 border-dark px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-dark ${
                  index % 4 === 0
                    ? 'bg-heirlock-yellow'
                    : index % 4 === 1
                      ? 'bg-heirlock-pink'
                      : index % 4 === 2
                        ? 'bg-heirlock-green'
                        : 'bg-heirlock-blue'
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="border-b-2 border-dark bg-dark px-6 py-20 text-cream">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cream/55">Why It Feels Different</p>
              <h2 className="mt-4 font-display text-4xl leading-[0.94] tracking-[-0.05em] text-cream md:text-6xl">
                Less noise, stronger collision points, better chances of shipping.
              </h2>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {capabilityCards.map((card) => (
                <article
                  key={card.title}
                  className={`${card.tone} rounded-[1.8rem] border-2 border-dark p-8 text-dark shadow-[10px_10px_0_#F5F3C1]`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/60">{card.eyebrow}</p>
                  <h3 className="mt-4 font-display text-3xl leading-[1] tracking-[-0.04em] text-dark">{card.title}</h3>
                  <p className="mt-5 text-base leading-7 text-dark/75">{card.description}</p>
                </article>
              ))}
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <article className="rounded-[2rem] border-2 border-cream/20 bg-gradient-to-br from-accent to-accent-light p-8 text-dark shadow-[10px_10px_0_#FFFACD] md:p-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/60">BuildHub Promise</p>
                <h3 className="mt-4 max-w-2xl font-display text-4xl leading-[0.95] tracking-[-0.05em] md:text-5xl">
                  Make collaboration feel like momentum, not admin.
                </h3>
                <p className="mt-6 max-w-2xl text-base leading-7 text-dark/80">
                  The goal is simple: help ambitious people recognize each other faster, align around real work, and keep enough public signal around that new contributors know where to jump in.
                </p>
              </article>

              <article className="rounded-[2rem] border-2 border-cream/20 bg-white p-8 text-dark shadow-[10px_10px_0_#BAE1FF]">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Built For</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {['student founders', 'product-minded engineers', 'hackathon teams', 'bootstrapped startups', 'indie operators', 'design-build duos'].map((item) => (
                    <span key={item} className="rounded-full border-2 border-dark bg-cream px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-dark">
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="paper-grid border-b-2 border-dark px-6 py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">How Teams Form Here</p>
              <h2 className="mt-4 font-display text-4xl leading-[0.96] tracking-[-0.05em] text-dark md:text-6xl">
                Clear roles, visible progress, and the right people arriving at the right time.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-dark/75">
                BuildHub is designed to shorten the gap between meeting someone promising and actually starting the work.
              </p>

              <div className="mt-8 rounded-[2rem] border-2 border-dark bg-white p-8 shadow-[10px_10px_0_#1A1A1A]">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">What you get</p>
                <div className="mt-5 space-y-4">
                  {['Cleaner project discovery', 'Integrated community updates', 'A better starting point for real collaboration'].map((point) => (
                    <div key={point} className="flex items-start gap-3 rounded-2xl bg-cream px-4 py-3">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-accent" />
                      <p className="text-sm leading-6 text-dark/80">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-5">
              {builderSteps.map((step) => (
                <article
                  key={step.step}
                  className={`${step.tone} rounded-[1.8rem] border-2 border-dark p-6 shadow-[10px_10px_0_#1A1A1A] md:p-8`}
                >
                  <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Step {step.step}</p>
                      <h3 className="mt-3 font-display text-3xl leading-[1] tracking-[-0.04em] text-dark">{step.title}</h3>
                    </div>
                    <span className="rounded-full border-2 border-dark bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-dark">
                      Fast Setup
                    </span>
                  </div>
                  <p className="mt-5 max-w-2xl text-base leading-7 text-dark/80">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b-2 border-dark bg-heirlock-yellow/60 px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Fresh From The Network</p>
              <h2 className="mt-4 font-display text-4xl leading-[0.96] tracking-[-0.05em] text-dark md:text-6xl">
                The live feed matters because momentum is contagious.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-[2rem] border-2 border-dark bg-cream p-6 shadow-[12px_12px_0_#1A1A1A] md:p-8">
                <div className="flex items-center justify-between gap-4 border-b-2 border-border-gray pb-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Community Dispatches</p>
                    <h3 className="mt-2 font-display text-3xl tracking-[-0.04em] text-dark">Recent Posts</h3>
                  </div>
                  <Link to="/community" className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-dark hover:text-accent">
                    View All
                  </Link>
                </div>
                <div className="mt-6">
                  <RecentPosts showTitle={false} variant="landing" />
                </div>
              </div>

              <div className="space-y-8">
                <div className="rounded-[2rem] border-2 border-dark bg-white p-6 shadow-[12px_12px_0_#1A1A1A] md:p-8">
                  <div className="flex items-center justify-between gap-4 border-b-2 border-border-gray pb-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Open Right Now</p>
                      <h3 className="mt-2 font-display text-3xl tracking-[-0.04em] text-dark">Trending Projects</h3>
                    </div>
                    <Link to="/projects" className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-dark hover:text-accent">
                      Explore
                    </Link>
                  </div>
                  <div className="mt-6">
                    <TrendingProjects showTitle={false} variant="landing" />
                  </div>
                </div>

                <div className="rounded-[2rem] border-2 border-dark bg-dark p-8 text-cream shadow-[12px_12px_0_#FF6961]">
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cream/55">Why Builders Stay</p>
                  <h3 className="mt-4 font-display text-3xl leading-[1] tracking-[-0.04em] text-cream">
                    Because once the right team finds each other, everything moves faster.
                  </h3>
                  <p className="mt-5 text-base leading-7 text-cream/75">
                    Better project framing, visible activity, and easy discovery mean fewer dead ends and more reasons to keep showing up.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-dark px-6 py-24 text-cream">
          <div className="mx-auto max-w-6xl rounded-[2.5rem] border-2 border-cream/20 bg-cream p-8 text-dark shadow-[14px_14px_0_#FF6B35] md:p-14">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-dark/55">Start Here</p>
                <h2 className="mt-4 font-display text-4xl leading-[0.94] tracking-[-0.05em] text-dark md:text-6xl">
                  Build with people who want to finish what they start.
                </h2>
                <p className="mt-6 text-lg leading-8 text-dark/75">
                  Join the rooms, launch your project, or find the team that already feels like your speed.
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <Link to={primaryHref} className={primaryActionClass}>
                  {primaryLabel}
                </Link>
                <Link to="/developers" className={secondaryActionClass}>
                  Meet Builders
                </Link>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {['real collaborators', 'focused projects', 'shipping in public', 'fewer empty intros'].map((item, index) => (
                <span
                  key={item}
                  className={`rounded-full border-2 border-dark px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-dark ${
                    index % 2 === 0 ? 'bg-heirlock-yellow' : 'bg-heirlock-pink'
                  }`}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Home;