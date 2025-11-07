import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from './useAuth';

export function useCourseBySlug(slug: string | null) {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['course', slug],
    queryFn: async () => {
      if (!slug) return null;
      
      // Instructors can see unpublished courses, students only see published
      let query = supabase
        .from('courses')
        .select('id, slug, title, hero_image, summary, theme_color')
        .eq('slug', slug);

      // Don't filter by published for instructors - they need to see all their courses
      // The RLS policies will handle access control
      
      const { data, error } = await query.maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!slug && !!user,
  });
}

export function useLessonBySlug(courseSlug: string | null, lessonSlug: string | null) {
  return useQuery({
    queryKey: ['lesson', courseSlug, lessonSlug],
    queryFn: async () => {
      if (!courseSlug || !lessonSlug) return null;

      // First get the course
      const { data: course } = await supabase
        .from('courses')
        .select('id')
        .eq('slug', courseSlug)
        .single();

      if (!course) return null;

      // Get lesson with module and course info
      const { data: lesson, error } = await supabase
        .from('lessons')
        .select(`
          *,
          module:modules(
            id,
            title,
            course_id,
            course:courses(id, title, slug)
          )
        `)
        .eq('slug', lessonSlug)
        .single();

      if (error) throw error;
      
      // Verify lesson belongs to the course
      if (lesson?.module?.course_id !== course.id) {
        return null;
      }

      return lesson;
    },
    enabled: !!courseSlug && !!lessonSlug,
  });
}

export function useEnrolledCourses() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['enrolled-courses', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          id,
          progress_percent,
          last_accessed_at,
          course:courses(
            id,
            slug,
            title,
            hero_image,
            summary,
            theme_color
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('last_accessed_at', { ascending: false, nullsFirst: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCourseProgress(courseId: string | null) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['course-progress', courseId, user?.id],
    queryFn: async () => {
      if (!courseId || !user) return { total: 0, completed: 0, percentage: 0 };

      // Get all module IDs for this course
      const { data: modules } = await supabase
        .from('modules')
        .select('id')
        .eq('course_id', courseId);

      if (!modules || modules.length === 0) {
        return { total: 0, completed: 0, percentage: 0 };
      }

      const moduleIds = modules.map(m => m.id);

      // Get total lessons in course
      const { count: totalLessons } = await supabase
        .from('lessons')
        .select('id', { count: 'exact', head: true })
        .in('module_id', moduleIds);

      // Get completed lessons for this user
      const { data: completedLessonIds } = await supabase
        .from('lesson_completions')
        .select('lesson_id')
        .eq('user_id', user.id);

      // Count how many completed lessons are in this course
      const completedInCourse = await supabase
        .from('lessons')
        .select('id', { count: 'exact', head: true })
        .in('module_id', moduleIds)
        .in('id', completedLessonIds?.map(c => c.lesson_id) || []);

      const total = totalLessons || 0;
      const completed = completedInCourse.count || 0;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

      return { total, completed, percentage };
    },
    enabled: !!courseId && !!user,
  });
}

export async function updateCourseAccess(courseId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.rpc('update_course_access', {
    _user_id: user.id,
    _course_id: courseId,
  });
}
