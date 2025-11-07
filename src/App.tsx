import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HMSRoomProvider } from "@100mslive/react-sdk";
import { AuthProvider } from "@/hooks/useAuth";
import { AuthGate } from "@/components/AuthGate";
import AppShell from "@/components/AppShell";
import CourseProvider from "@/components/CourseProvider";
import { ThemeColorManager } from "@/components/ThemeColorManager";
import Login from "./pages/Login";
import Waitlist from "./pages/Waitlist";
import Overview from "./pages/Overview";
import Lessons from "./pages/Lessons";
import Assignments from "./pages/Assignments";
import Calendar from "./pages/Calendar";
import Portfolio from "./pages/Portfolio";
import LessonDetail from "./pages/LessonDetail";
import Livestream from "./pages/Livestream";
import CourseBuilder from "./pages/CourseBuilder";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <CourseProvider>
            <ThemeColorManager />
            <HMSRoomProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/waitlist" element={<Waitlist />} />
                <Route path="/" element={<AuthGate><AppShell><Overview /></AppShell></AuthGate>} />
                <Route path="/lessons" element={<AuthGate><AppShell><Lessons /></AppShell></AuthGate>} />
                <Route path="/assignments" element={<AuthGate><AppShell><Assignments /></AppShell></AuthGate>} />
                <Route path="/calendar" element={<AuthGate><AppShell><Calendar /></AppShell></AuthGate>} />
                <Route path="/portfolio" element={<AuthGate><AppShell><Portfolio /></AppShell></AuthGate>} />
                <Route path="/live-course" element={<AuthGate><AppShell><Livestream /></AppShell></AuthGate>} />
                <Route path="/course-builder" element={<AuthGate><AppShell><CourseBuilder /></AppShell></AuthGate>} />
                
                {/* Course-specific routes with slug-based URLs */}
                <Route path="/:courseSlug/:lessonSlug" element={<AuthGate><AppShell><LessonDetail /></AppShell></AuthGate>} />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </HMSRoomProvider>
          </CourseProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
