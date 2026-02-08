import Navbar from "./Navbar";
import Footer from "./Footer";
import MobileNav from "./MobileNav";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-secondary text-white relative overflow-x-hidden pb-16 md:pb-0">
      {/* Background Glows - Global */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full opacity-30 pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-[400px] h-[400px] bg-purple-600/5 blur-[100px] rounded-full opacity-20 pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
      <MobileNav />
    </div>
  );
}

export default Layout;
