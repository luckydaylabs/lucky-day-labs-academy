import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { toast } from 'sonner';
import { useUiStore } from '@/store/useUiStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ProfileSettings from '@/components/ProfileSettings';

export default function Header() {
  const { user, signOut } = useAuth();
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  
  // Fetch user profile for avatar
  const { data: profile, isLoading: profileLoading } = useQuery<{
    avatar_url: string | null;
    full_name: string | null;
  } | null>({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url, full_name')
        .eq('id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Profile fetch error:', error);
        return null;
      }
      
      return data;
    },
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
  };

  const getUserInitials = () => {
    // Prioritize full name from profile
    if (profile?.full_name && profile.full_name.trim()) {
      return profile.full_name.trim().charAt(0).toUpperCase();
    }
    // Fall back to email
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    // Last resort
    return 'U';
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-[100] p-4">
      <div className="flex items-center gap-3 relative">
        {/* Mobile sidebar toggle - top left */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex items-center justify-center w-12 h-12 glass-morphism neo-blur rounded-full shadow-lg transition-all duration-700 hover:scale-105 cursor-pointer"
          style={{
            transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
          }}
        >
          {mobileMenuOpen ? (
            <PanelLeftOpen className="w-5 h-5 text-foreground" />
          ) : (
            <PanelLeftClose className="w-5 h-5 text-foreground" />
          )}
        </button>
        {/* Desktop sidebar toggle */}
        <button
          onClick={toggleSidebar}
          className={`hidden md:flex items-center justify-center w-12 h-12 glass-morphism neo-blur rounded-full shadow-lg transition-all duration-700 hover:scale-105 cursor-pointer ${
            sidebarCollapsed ? 'md:ml-[58px]' : 'md:ml-[242px]'
          }`}
          style={{
            transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
          }}
        >
          {sidebarCollapsed ? (
            <PanelLeftClose className="w-5 h-5 text-foreground" />
          ) : (
            <PanelLeftOpen className="w-5 h-5 text-foreground" />
          )}
        </button>
        
        
        <div className="flex items-center justify-end gap-3 flex-1">
          {user && (
            <>
              <button 
                onClick={() => setShowProfileSettings(true)}
                className="flex items-center gap-3 px-4 h-12 glass-morphism neo-blur rounded-2xl shadow-lg transition-all duration-700 hover:scale-105 cursor-pointer"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                <span className="hidden sm:block text-sm font-medium text-foreground">
                  Profile Settings
                </span>
                <Avatar className="w-8 h-8 ring-2 ring-secondary/30 transition-all duration-300 hover:scale-110 hover:ring-4 hover:ring-secondary/50">
                  <AvatarImage 
                    src={profile?.avatar_url || undefined}
                    alt="Profile"
                  />
                  <AvatarFallback 
                    className="bg-primary text-primary-foreground font-semibold"
                    delayMs={profileLoading ? 600 : 0}
                  >
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
              </button>

              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 h-12 glass-morphism neo-blur rounded-2xl shadow-lg transition-all duration-700 hover:scale-105 cursor-pointer group"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 2.2)'
                }}
              >
                <LogOut className="w-4 h-4 text-foreground group-hover:text-destructive transition-colors" />
                <span className="hidden sm:block text-sm font-medium text-foreground group-hover:text-destructive transition-colors">
                  Sign Out
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <ProfileSettings 
        open={showProfileSettings} 
        onOpenChange={setShowProfileSettings}
      />
    </header>
  );
}
