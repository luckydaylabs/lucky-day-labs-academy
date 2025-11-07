import { useState } from 'react';
import { ChevronDown, Check, BookOpen, RefreshCw } from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import { useEnrolledCourses, useCourseBySlug, useCourseProgress, updateCourseAccess } from '@/hooks/useCourseData';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import CourseCard from './CourseCard';

interface CourseSwitcherProps {
  collapsed?: boolean;
}

export default function CourseSwitcher({ collapsed = false }: CourseSwitcherProps) {
  const [open, setOpen] = useState(false);
  const { currentCourseSlug, setCurrentCourse } = useCourseStore();
  const { data: currentCourse } = useCourseBySlug(currentCourseSlug);
  const { data: enrolledCourses } = useEnrolledCourses();
  const { data: progress } = useCourseProgress(currentCourse?.id || null);

  const handleCourseSwitch = (courseSlug: string, courseId: string, courseColor: string) => {
    // Just update the store and access time without navigation
    setCurrentCourse(courseSlug, courseId, courseColor);
    updateCourseAccess(courseId);
    setOpen(false);
  };

  // Show placeholder when no course is selected
  const showPlaceholder = !currentCourse;

  // Collapsed view - just a compact icon button
  if (collapsed) {
    return (
      <div className="px-2 pb-4">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button 
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 mx-auto"
              style={{
                backgroundColor: showPlaceholder 
                  ? 'hsl(220, 8%, 90%)' 
                  : `hsl(${currentCourse.theme_color} / 0.95)`,
                borderColor: showPlaceholder
                  ? 'hsl(220, 8%, 70%)'
                  : `hsl(${currentCourse.theme_color} / 0.3)`,
                borderWidth: '2px',
              }}
            >
              <RefreshCw className="w-3.5 h-3.5 text-[hsl(220,8%,25%)]" />
            </button>
          </PopoverTrigger>

          <PopoverContent 
            className="w-[320px] p-0 glass-morphism border-secondary/30 animate-fade-in" 
            side="right" 
            align="end"
            sideOffset={8}
          >
            <div className="p-4 border-b border-secondary/10">
              <h3 className="font-semibold text-foreground">Switch Course</h3>
            </div>

            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-3 p-4">
                {enrolledCourses?.map((enrollment: any) => {
                  const course = enrollment.course;
                  const isActive = course.slug === currentCourseSlug;

                  return (
                    <button
                      key={course.id}
                      onClick={() => handleCourseSwitch(course.slug, course.id, course.theme_color)}
                      className={`w-full rounded-xl transition-all text-left relative ${
                        isActive 
                          ? 'ring-2 ring-black' 
                          : 'hover:ring-2 hover:ring-white/40'
                      }`}
                    >
                      <CourseCard
                        title={course.title}
                        heroImage={course.hero_image}
                        progress={enrollment.progress_percent || 0}
                        themeColor={course.theme_color}
                      />
                      {isActive && (
                        <div className="absolute top-2 right-2 bg-secondary rounded-full p-1">
                          <Check className="w-4 h-4 text-primary" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  // Expanded view - normal course card
  return (
    <div className="px-3 pb-4 space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        {/* Course Card Display or Placeholder */}
        {showPlaceholder ? (
          <CourseCard
            title="No Course Selected"
            progress={0}
            themeColor="220 8% 90%"
            isPlaceholder={true}
          />
        ) : (
          <CourseCard
            title={currentCourse.title}
            heroImage={currentCourse.hero_image}
            progress={progress?.percentage || 0}
            themeColor={currentCourse.theme_color}
          />
        )}

        {/* Switch Course Button - only show if there are courses to switch to */}
        {enrolledCourses && enrolledCourses.length > 0 && (
          <>
            <PopoverTrigger asChild>
              <button className="w-full bg-[hsl(210,70%,55%)] hover:bg-[hsl(210,70%,60%)] text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(59,130,246,0.4)] hover:shadow-[0_6px_30px_rgba(59,130,246,0.5)]">
                <ChevronDown className="w-4 h-4" />
                Switch Course
              </button>
            </PopoverTrigger>

            <PopoverContent 
              className="w-[320px] p-0 glass-morphism border-secondary/30 animate-fade-in" 
              side="right" 
              align="start"
              sideOffset={8}
            >
              <div className="p-4 border-b border-secondary/10">
                <h3 className="font-semibold text-foreground">Switch Course</h3>
              </div>

              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-3 p-4">
                  {enrolledCourses?.map((enrollment: any) => {
                    const course = enrollment.course;
                    const isActive = course.slug === currentCourseSlug;

                    return (
                      <button
                        key={course.id}
                        onClick={() => handleCourseSwitch(course.slug, course.id, course.theme_color)}
                        className={`w-full rounded-xl transition-all text-left relative ${
                          isActive 
                            ? 'ring-2 ring-black' 
                            : 'hover:ring-2 hover:ring-white/40'
                        }`}
                      >
                        <CourseCard
                          title={course.title}
                          heroImage={course.hero_image}
                          progress={enrollment.progress_percent || 0}
                          themeColor={course.theme_color}
                        />
                        {isActive && (
                          <div className="absolute top-2 right-2 bg-secondary rounded-full p-1">
                            <Check className="w-4 h-4 text-primary" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </PopoverContent>
          </>
        )}
      </Popover>
    </div>
  );
}
