const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card-bg border-t border-dark-card py-8 mt-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center">
          <div className="flex gap-6">
            <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm">
              About
            </a>
            <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm">
              FAQ
            </a>
            <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm">
              Terms
            </a>
            <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm">
              Privacy
            </a>
          </div>
          <p className="text-gray-400 text-sm">© {currentYear} buildHub</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
