import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import GlassButton from '@/components/GlassButton';
import { waitlistSchema } from '@/lib/validation';
import { supabase } from '@/integrations/supabase/client';
import CookieConsent from '@/components/CookieConsent';
export default function Waitlist() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Validate form data
      const validation = waitlistSchema.safeParse({
        fullName,
        email
      });
      if (!validation.success) {
        const firstError = validation.error.errors[0];
        toast.error(firstError.message);
        setLoading(false);
        return;
      }

      // Submit to database
      const {
        error
      } = await supabase.from('waitlist').insert([{
        full_name: fullName,
        email: email
      }]);
      if (error) {
        if (error.code === '23505') {
          // Unique constraint violation - email already exists
          toast.error('This email is already on the waitlist!');
        } else {
          toast.error('Failed to join waitlist. Please try again.');
        }
      } else {
        setSubmitted(true);
        toast.success('Successfully joined the waitlist!');
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  const handleButtonClick = () => {
    if (!loading && !submitted) {
      const formElement = document.querySelector('form');
      if (formElement) {
        const submitEvent = new Event('submit', {
          bubbles: true,
          cancelable: true
        });
        formElement.dispatchEvent(submitEvent);
      }
    }
  };
  const containerRef = useRef<HTMLDivElement>(null);
  return (
    <>
      {/* Fixed backdrop overlay */}
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm -z-10" />
      
      <main 
        ref={containerRef}
        className="min-h-[100dvh] flex items-center justify-center px-4 py-8"
        style={{ touchAction: 'pan-y' }}
      >
        {/* Waitlist Modal */}
        <div className="glass-morphism neo-blur rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.2)] animate-scale-in w-full max-w-md p-6 md:p-8">
          <div className="relative z-10">
            <div className="mb-6 text-center">
              <img src="/lucky-day-labs-academy-logo.png" alt="Lucky Day Labs Academy" className="mx-auto h-40 w-auto" />
              <p className="mt-4 text-white/90 text-lg font-medium">Let's build your<br className="sm:hidden" /> dream App, together.<br /><br /> Coming December 2025.<br />
Signup for our waitlist below.</p>
            </div>

            {!submitted ? <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-white/90 mb-2">
                    Full Name
                  </label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-white/90 border-white/30 text-foreground placeholder:text-muted-foreground"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/90 border-white/30 text-foreground placeholder:text-muted-foreground"
                    placeholder="Enter your email"
                  />
                </div>

                <GlassButton
                  onClick={handleButtonClick}
                  disabled={loading || submitted}
                  className="w-full mt-6"
                >
                  {loading ? 'Joining...' : 'Join Waitlist'}
                </GlassButton>
              </form> : <div className="text-center py-8">
                <div className="mb-4 text-white/90 text-lg">
                  🎉 You're on the list!
                </div>
                <p className="text-white/70 text-sm">
                  We'll notify you when the course launches.
                </p>
              </div>}

            <div className="mt-5 text-center text-xs text-white/60">
              By joining, you agree to our{' '}
              <a 
                href="https://luckydaylabs.ai/terms" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/80 hover:text-white underline transition-colors"
              >
                Terms and Conditions
              </a>
              {' '}and{' '}
              <a 
                href="https://luckydaylabs.ai/privacy" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/80 hover:text-white underline transition-colors"
              >
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Cookie Consent Banner */}
      <CookieConsent />
    </>
  );
}