import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar/Sidebar';
import { useUiStore } from '@/store/useUiStore';
import { useParallax } from '@/hooks/useParallax';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const location = useLocation();
  const isLivestreamPage = location.pathname === '/live-course';
  const isAssignmentsPage = location.pathname === '/assignments';
  const isLessonsPage = location.pathname === '/lessons';
  const { sidebarCollapsed } = useUiStore();
  
  // Enable parallax scrolling on desktop
  useParallax();

  return (
    <div className="min-h-[100dvh] flex flex-col w-full relative transform-gpu touch-manipulation ios-safe-area">
      <div className="relative z-10 flex flex-col min-h-[100dvh] w-full">
        <Header />
        
        <main className={`flex-grow flex w-full overflow-hidden ${isLivestreamPage ? '' : 'pt-16'}`}>
          <Sidebar />
          
          <div className={`flex-1 w-full transition-all duration-300 ${
            isLivestreamPage 
              ? `h-[calc(100vh-64px)] p-0 ${sidebarCollapsed ? 'md:ml-[80px]' : 'md:ml-64'}` 
              : `p-4 pl-2 md:p-6 md:pl-3 h-[calc(100vh-64px)] ${sidebarCollapsed ? 'md:ml-[80px]' : 'md:ml-64'}`
          }`}>
            {isLivestreamPage ? (
              children
            ) : (
              <div className={`glass-morphism neo-blur rounded-3xl w-full h-full shadow-xl ${
                isLessonsPage || isAssignmentsPage ? 'p-4 md:p-6 overflow-visible' : 'p-4 md:p-6 overflow-hidden'
              }`}>
                {children}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
