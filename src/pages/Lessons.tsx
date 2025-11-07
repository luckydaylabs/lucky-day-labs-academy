import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { useCourseStore } from '@/store/useCourseStore';
import { useCourseNavigation } from '@/hooks/useCourseNavigation';
import { BookOpen } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import { useAuth } from '@/hooks/useAuth';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import ModuleSection from '@/components/Lessons/ModuleSection';

export default function Lessons() {
  const { user } = useAuth();
  const { currentCourseId, currentCourseSlug, currentCourseColor } = useCourseStore();
  const { navigateToLesson } = useCourseNavigation();

  // Fetch course with modules and lessons
  const { data: courseData, isLoading } = useQuery({
    queryKey: ['course-lessons', currentCourseId],
    queryFn: async () => {
      if (!currentCourseId) return null;

      const { data: course } = await supabase
        .from('courses')
        .select('*')
        .eq('id', currentCourseId)
        .single();

      if (!course) return null;

      const { data: modules } = await supabase
        .from('modules')
        .select(`
          id,
          title,
          order_index,
          lessons(*)
        `)
        .eq('course_id', course.id)
        .order('order_index');

      return { course, modules };
    },
    enabled: !!currentCourseId,
  });

  // Fetch completed lessons
  const { data: completedLessons } = useQuery({
    queryKey: ['completed-lessons', user?.id, currentCourseId],
    queryFn: async () => {
      if (!user || !currentCourseId) return [];

      // Get all lesson IDs for this course
      const { data: modules } = await supabase
        .from('modules')
        .select('id')
        .eq('course_id', currentCourseId);

      if (!modules || modules.length === 0) return [];

      const moduleIds = modules.map(m => m.id);

      // Get all lessons in these modules
      const { data: lessons } = await supabase
        .from('lessons')
        .select('id')
        .in('module_id', moduleIds);

      if (!lessons || lessons.length === 0) return [];

      const lessonIds = lessons.map(l => l.id);

      // Get completed lessons
      const { data: completions } = await supabase
        .from('lesson_completions')
        .select('lesson_id')
        .eq('user_id', user.id)
        .in('lesson_id', lessonIds);

      return completions?.map(c => c.lesson_id) || [];
    },
    enabled: !!user && !!currentCourseId,
  });

  const isLessonCompleted = (lessonId: string) => {
    return completedLessons?.includes(lessonId) || false;
  };

  const handleLessonClick = (lessonSlug: string) => {
    if (currentCourseSlug && currentCourseId && currentCourseColor) {
      navigateToLesson(currentCourseSlug, lessonSlug, currentCourseId, currentCourseColor);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto pt-20 pb-6">
        <div className="flex items-center justify-center py-12">
          <p className="text-foreground/60">Loading lessons...</p>
        </div>
      </div>
    );
  }

  if (!courseData || !courseData.modules?.length) {
    return (
      <div className="h-full overflow-y-auto pt-20 pb-6">
        <GlassSurface className="p-8">
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-foreground/40" />
            <p className="text-foreground/60 text-lg">No lessons available</p>
          </div>
        </GlassSurface>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground mb-2">{courseData.course.title}</h1>
          <p className="text-lg text-foreground">{courseData.course.summary || 'Explore all lessons in this course'}</p>
        </div>
        
        {/* Course Thumbnail */}
        <div className="w-40 flex-shrink-0">
          <AspectRatio ratio={16 / 9}>
            {courseData.course.hero_image ? (
              <div className="w-full h-full rounded-xl overflow-hidden border-2 border-black">
                <img 
                  src={courseData.course.hero_image} 
                  alt={courseData.course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-full rounded-xl bg-[hsl(var(--course-primary))]/20 flex items-center justify-center border-2 border-black">
                <BookOpen className="w-12 h-12 text-[hsl(var(--course-primary))]" />
              </div>
            )}
          </AspectRatio>
        </div>
      </div>

      <div className="space-y-8">
        {courseData.modules.map((module: any) => (
          <ModuleSection
            key={module.id}
            module={module}
            completedLessons={completedLessons}
            onLessonClick={handleLessonClick}
          />
        ))}
      </div>
    </div>
  );
}
