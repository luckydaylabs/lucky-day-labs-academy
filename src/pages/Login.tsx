import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import GlassButton from '@/components/GlassButton';
import { signupSchema, signinSchema } from '@/lib/validation';
export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const {
    signIn,
    signUp,
    user
  } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);

  // Redirect if already logged in
  if (user) {
    window.location.href = '/';
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        // Validate signup data with strong password requirements
        const validation = signupSchema.safeParse({
          email,
          password,
          fullName
        });
        if (!validation.success) {
          const firstError = validation.error.errors[0];
          toast.error(firstError.message);
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          toast.error('Passwords do not match');
          setLoading(false);
          return;
        }
        const {
          error
        } = await signUp(email, password, fullName);
        if (error) {
          toast.error(error.message);
        } else {
          toast.success('Account created successfully!');
        }
      } else {
        // Validate signin data
        const validation = signinSchema.safeParse({
          email,
          password
        });
        if (!validation.success) {
          const firstError = validation.error.errors[0];
          toast.error(firstError.message);
          setLoading(false);
          return;
        }
        const {
          error
        } = await signIn(email, password);
        if (error) {
          toast.error(error.message);
        } else {
          toast.success('Signed in successfully!');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  const handleButtonClick = () => {
    if (!loading) {
      // Create a synthetic form event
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

  return (
    <>
      {/* Fixed backdrop overlay */}
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm -z-10" />
      
      <main 
        ref={containerRef}
        className="min-h-[100dvh] flex items-center justify-center px-4 py-8"
        style={{ touchAction: 'pan-y' }}
      >
      {/* Login Modal */}
      <div className="glass-morphism neo-blur rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.2)] animate-scale-in w-full max-w-md p-6 md:p-8">
          <div className="relative z-10">
            <div className="mb-6 text-center">
              <img src="/lucky-day-labs-academy-logo.png" alt="Lucky Day Labs Academy" className="mx-auto h-40 w-auto" />
              <p className="mt-4 text-white/90 text-lg font-medium">Learn to build your dream app today.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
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
              )}
              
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

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white/90 border-white/30 text-foreground placeholder:text-muted-foreground"
                  placeholder="Enter your password"
                />
              </div>

              {isSignUp && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/90 mb-2">
                    Confirm Password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full bg-white/90 border-white/30 text-foreground placeholder:text-muted-foreground"
                    placeholder="Confirm your password"
                  />
                </div>
              )}

              <GlassButton
                onClick={handleButtonClick}
                disabled={loading}
                className="w-full mt-6"
              >
                {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
              </GlassButton>
            </form>

            {/* Sign up toggle hidden - can be re-enabled later */}
            {/* <div className="mt-5 text-center">
              <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-sm text-white/70 hover:text-white transition-colors">
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div> */}
          </div>
        </div>
    </main>
    </>
  );
}