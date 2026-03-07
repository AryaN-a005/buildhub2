import { Link } from 'react-router-dom';

interface FooterProps {
  variant?: 'default' | 'landing';
}

const Footer = ({ variant = 'default' }: FooterProps) => {
  const currentYear = new Date().getFullYear();
  const isLanding = variant === 'landing';

  const linkClass = isLanding
    ? 'text-sm font-medium text-dark/70 transition-colors hover:text-accent'
    : 'text-gray-400 hover:text-white transition-colors text-xs font-medium';

  const socialClass = isLanding
    ? 'text-dark/65 transition-colors hover:text-accent'
    : 'text-gray-400 hover:text-white transition-colors';

  return (
    <footer className={`${isLanding ? 'border-t-2 border-dark bg-cream py-10' : 'mt-12 border-t border-[#30363d] bg-[#0d1117] py-8'}`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <Link to="/" className="group">
              <span className={`${isLanding ? 'font-display text-3xl uppercase tracking-[-0.06em] text-dark' : 'text-xl font-black tracking-tighter text-white'}`}>
                build<span className={`${isLanding ? 'text-accent group-hover:text-dark' : 'text-gray-500 group-hover:text-primary'} transition-colors`}>Hub</span>
              </span>
            </Link>
            <span className={`${isLanding ? 'text-sm text-dark/55' : 'text-gray-500 text-sm'}`}>© {currentYear}</span>
          </div>

          <div className={`flex flex-wrap gap-6 ${isLanding ? 'justify-start' : 'justify-center'}`}>
            <Link to="/about" className={linkClass}>
              About
            </Link>
            <Link to="/faq" className={linkClass}>
              FAQ
            </Link>
            <Link to="/terms" className={linkClass}>
              Terms
            </Link>
            <Link to="/privacy" className={linkClass}>
              Privacy
            </Link>
          </div>

          <div className="flex gap-4">
            <a href="https://github.com/AryaN-a005" target="_blank" rel="noreferrer" className={socialClass} title="GitHub">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>
            </a>
            <a href="https://x.com/Aryan14383323?t=-NyAsyIh8_wSBLNOxWVwgA&s=09" target="_blank" rel="noreferrer" className={socialClass} title="Twitter / X">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
            </a>
            <a href="https://www.instagram.com/ar._.yan._?igsh=MW5kYzJoOGU1OWRnaQ==" target="_blank" rel="noreferrer" className={socialClass} title="Instagram">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>
            </a>
          </div>
        </div>

        <div className={`mt-8 flex flex-col items-start justify-between gap-4 pt-6 md:flex-row md:items-center ${isLanding ? 'border-t-2 border-dark' : 'border-t border-[#30363d]'}`}>
          <p className={`${isLanding ? 'text-sm text-dark/55' : 'text-gray-500 text-xs'}`}>
            Built by Aryan
          </p>
          <p className={`${isLanding ? 'text-sm text-dark/55' : 'text-gray-500 text-xs'}`}>
            Empowering developers to build together.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
