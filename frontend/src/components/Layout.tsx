import Navbar from "./Navbar";
import Footer from "./Footer";
import MobileNav from "./MobileNav";

interface LayoutProps {
  children: React.ReactNode;
  variant?: 'default' | 'landing';
}

export function Layout({ children, variant = 'default' }: LayoutProps) {
  const isLanding = variant === 'landing';

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden ${
        isLanding ? 'bg-cream text-dark' : 'bg-secondary pb-16 text-white md:pb-0'
      }`}
    >
      {isLanding ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,rgba(255,179,186,0.5),transparent_72%)]" />
      ) : (
        <>
          <div className="pointer-events-none absolute right-0 top-0 -mr-24 -mt-24 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[120px] opacity-30" />
          <div className="pointer-events-none absolute bottom-0 left-0 -mb-24 -ml-24 h-[400px] w-[400px] rounded-full bg-purple-600/5 blur-[100px] opacity-20" />
        </>
      )}

      <Navbar variant={variant} />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer variant={variant} />
      {!isLanding && <MobileNav />}
    </div>
  );
}

export default Layout;
