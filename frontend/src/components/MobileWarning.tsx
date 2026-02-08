import { useState, useEffect } from 'react';
import Card from './Card';
import Button from './Button';

const MobileWarning = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    const isSmallScreen = window.innerWidth < 1024;
    
    if (isMobile || isSmallScreen) {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md lg:hidden">
      <Card className="max-w-md w-full border-primary/30 shadow-2xl shadow-primary/20">
        <div className="text-center space-y-6 py-4">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 border border-primary/20">
            <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Desktop Recommended</h2>
            <p className="text-muted-text text-base leading-relaxed">
              Mobile device detected. For the best experience and full functionality, please use a desktop browser.
            </p>
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <Button 
              variant="primary" 
              className="w-full py-4 text-lg font-bold"
              onClick={() => setIsVisible(false)}
            >
              Continue Anyway
            </Button>
            <p className="text-xs text-gray-500 italic">
              Some features like real-time collaboration might not work as expected here.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MobileWarning;
