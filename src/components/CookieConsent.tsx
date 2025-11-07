import { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';
import GlassButton from './GlassButton';
export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);
  const handleConsent = (accepted: boolean) => {
    localStorage.setItem('cookie-consent', accepted ? 'accepted' : 'denied');
    setShowBanner(false);
  };
  if (!showBanner) return null;
  return <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-in slide-in-from-bottom duration-500">
      <div className="glass-morphism neo-blur rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.3)] p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-start gap-3 flex-1">
            <Cookie className="w-5 h-5 text-white/90 flex-shrink-0 mt-0.5" />
            <div className="text-white/90 text-sm md:text-base">
              <p className="font-medium mb-1">We use cookies</p>
              <p className="text-white/70 text-xs md:text-sm">We use cookies to enhance your experience and track site analytics. By clicking &quot;Accept All&quot;, you consent to our use of cookies.</p>
            </div>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <button onClick={() => handleConsent(false)} className="flex-1 sm:flex-initial px-3 py-1.5 text-sm font-medium text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/5">
              Deny All
            </button>
            <GlassButton onClick={() => handleConsent(true)} variant="prominent" className="flex-1 sm:flex-initial !py-1.5 !px-3">
              Accept All
            </GlassButton>
          </div>
        </div>
      </div>
    </div>;
}