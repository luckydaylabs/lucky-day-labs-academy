import { useUiStore } from '@/store/useUiStore';
import { useLivestreamStore } from '@/store/useLivestreamStore';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SidebarNav from './SidebarNav';
import CourseSwitcher from './CourseSwitcher';
import SidebarLivestreamPiP from './SidebarLivestreamPiP';


export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const { isSidebarPiPMode } = useLivestreamStore();

  return (
    <>
      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen z-40 transition-all duration-300 p-4
          ${sidebarCollapsed ? 'w-[80px]' : 'w-64'}
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="h-full glass-morphism neo-blur rounded-3xl flex flex-col shadow-2xl">
          {/* Header section with logo */}
          {/* Mobile: always show full logo */}
          <div className="md:hidden flex items-start px-6 pt-4 pb-2">
            <img 
              src="/lucky-day-labs-academy-logo.png" 
              alt="Lucky Day Labs Academy" 
              className="w-40 h-auto"
            />
          </div>
          {/* Desktop: show full or collapsed logo based on state */}
          {!sidebarCollapsed ? (
            <div className="hidden md:flex items-start px-6 pt-4 pb-2">
              <img 
                src="/lucky-day-labs-academy-logo.png" 
                alt="Lucky Day Labs Academy" 
                className="w-40 h-auto"
              />
            </div>
          ) : (
            <div className="hidden md:flex justify-center pt-4 pb-2">
              <img 
                src="/lucky-day-labs-academy-favicon-small.png" 
                alt="Lucky Day Labs Academy" 
                className="w-10 h-10"
              />
            </div>
          )}

          
          <div className="flex-1 overflow-y-auto px-2">
            <SidebarNav />
          </div>
          
          {/* Sidebar PiP - Show when user navigates away from live course */}
          {isSidebarPiPMode && !sidebarCollapsed && (
            <div className="px-4 py-3 border-t border-secondary/10">
              <SidebarLivestreamPiP />
            </div>
          )}
          
          {/* Course Switcher */}
          <div className="border-t border-secondary/10">
            <CourseSwitcher collapsed={sidebarCollapsed} />
          </div>
        </div>
      </aside>
    </>
  );
}
