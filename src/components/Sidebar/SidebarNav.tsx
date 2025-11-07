import { NavLink } from 'react-router-dom';
import { Home, BookOpen, ClipboardList, Calendar, Briefcase, Video, Info, Wrench } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useAuth } from '@/hooks/useAuth';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const navItems = [
  { title: 'Overview', path: '/', icon: Home, tooltip: 'Dashboard overview' },
  { title: 'Lessons', path: '/lessons', icon: BookOpen, tooltip: 'Browse all course lessons' },
  { title: 'Assignments', path: '/assignments', icon: ClipboardList, tooltip: 'View and submit your assignments' },
  { title: 'Calendar', path: '/calendar', icon: Calendar, tooltip: 'Track deadlines and schedule' },
  { title: 'Portfolio', path: '/portfolio', icon: Briefcase, tooltip: 'Showcase your completed work' },
  { title: 'Live Course', path: '/live-course', icon: Video, tooltip: 'Join live interactive class sessions' },
];

export default function SidebarNav() {
  const { sidebarCollapsed } = useUiStore();
  const { userRole } = useAuth();

  const isInstructor = userRole === 'instructor' || userRole === 'support_admin';

  return (
    <TooltipProvider>
      <nav className="mb-6">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center rounded-lg transition-colors ${
                  sidebarCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
                } ${
                  isActive
                    ? 'bg-[hsl(var(--course-primary-solid))] text-foreground font-medium border border-[hsl(var(--course-primary-accent))]'
                    : 'text-foreground hover:bg-[hsl(var(--course-primary-hover))]'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <span className="text-sm flex-1">{item.title}</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-1">
                        <Info className="w-4 h-4" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-[200px]">
                      <p>{item.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </NavLink>
          ))}
          
          {/* Instructor-only Course Builder */}
          {isInstructor && (
            <NavLink
              to="/course-builder"
              className={({ isActive }) =>
                `flex items-center rounded-lg transition-colors ${
                  sidebarCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
                } ${
                  isActive
                    ? 'bg-[hsl(var(--course-primary-solid))] text-foreground font-medium border border-[hsl(var(--course-primary-accent))]'
                    : 'text-foreground hover:bg-[hsl(var(--course-primary-hover))]'
                }`
              }
            >
              <Wrench className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <div className="flex-1 flex flex-col">
                    <span className="text-sm">Course Builder</span>
                    <span className="text-[11px] opacity-70">(Instructor View)</span>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="p-1">
                        <Info className="w-4 h-4" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-[200px]">
                      <p>Create and manage courses</p>
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </NavLink>
          )}
        </div>
      </nav>
    </TooltipProvider>
  );
}
