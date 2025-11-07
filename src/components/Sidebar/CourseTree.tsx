import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { ChevronDown, ChevronRight, BookOpen, FileText } from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import { useCourseNavigation } from '@/hooks/useCourseNavigation';

export default function CourseTree() {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const { currentCourseSlug, currentCourseId, currentCourseColor, setCurrentCourse } = useCourseStore();
  const { navigateToLesson } = useCourseNavigation();

  const { data: courseData } = useQuery({
    queryKey: ['course-tree', currentCourseId],
    queryFn: async () => {
      if (!currentCourseId) return null;

      const { data: course } = await supabase
        .from('courses')
        .select('id, slug, title, theme_color, published')
        .eq('id', currentCourseId)
        .eq('published', true)
        .single();

      if (!course) return null;

      const { data: modules } = await supabase
        .from('modules')
        .select('*, lessons(*)')
        .eq('course_id', course.id)
        .order('order_index');

      return { course, modules };
    },
    enabled: !!currentCourseId,
  });

  // Sync theme color to store when course data loads
  useEffect(() => {
    if (courseData?.course && currentCourseSlug && currentCourseId) {
      const { theme_color, slug, id } = courseData.course;
      console.log('🌲 CourseTree - syncing color:', theme_color, 'current:', currentCourseColor);
      // Only update if color is missing or different
      if (theme_color && theme_color !== currentCourseColor) {
        console.log('🌲 CourseTree - updating color to:', theme_color);
        setCurrentCourse(slug, id, theme_color);
      }
    }
  }, [courseData, currentCourseSlug, currentCourseId, currentCourseColor, setCurrentCourse]);

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  if (!courseData) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">
        Course Outline
      </h3>
      
      <div className="space-y-2">
        <div className="font-medium text-sm mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          {courseData.course.title}
        </div>

        {courseData.modules?.map((module: any) => (
          <div key={module.id}>
            <button
              onClick={() => toggleModule(module.id)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary/5 transition-colors text-left"
            >
              {expandedModules.has(module.id) ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <span className="text-sm font-medium">{module.title}</span>
            </button>

            {expandedModules.has(module.id) && (
              <div className="ml-6 mt-1 space-y-1">
                  {module.lessons
                    ?.sort((a: any, b: any) => a.order_index - b.order_index)
                    .map((lesson: any) => (
                      <button
                        key={lesson.id}
                        onClick={() => {
                          if (currentCourseSlug && courseData?.course.id && currentCourseColor) {
                            navigateToLesson(currentCourseSlug, lesson.slug, courseData.course.id, currentCourseColor);
                          }
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[hsl(var(--course-primary-hover))] transition-colors text-left group"
                      >
                        <FileText className="w-3 h-3 text-foreground group-hover:text-foreground" />
                        <span className="text-sm text-foreground group-hover:text-foreground">
                          {lesson.title}
                        </span>
                        <span className="ml-auto text-xs text-foreground">
                          {lesson.estimated_minutes}min
                        </span>
                      </button>
                    ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
