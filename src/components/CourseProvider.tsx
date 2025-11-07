import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCourseStore } from '@/store/useCourseStore';
import { useEnrolledCourses } from '@/hooks/useCourseData';
import { useCourseParams } from '@/hooks/useCourseNavigation';
import { useCourseTheme } from '@/hooks/useCourseTheme';

export default function CourseProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { courseSlug } = useCourseParams();
  const { currentCourseSlug, setCurrentCourse } = useCourseStore();
  const { data: enrolledCourses } = useEnrolledCourses();
  
  // Apply course theme globally
  useCourseTheme();

  // Auto-detect course from URL or set most recent
  useEffect(() => {
    console.log('🏫 CourseProvider - courseSlug:', courseSlug, 'currentCourseSlug:', currentCourseSlug);
    console.log('🏫 CourseProvider - enrolledCourses:', enrolledCourses);
    
    // Don't auto-load courses on the Course Builder page
    if (location.pathname === '/course-builder') {
      console.log('🏫 Skipping auto-load - on Course Builder page');
      return;
    }
    
    // If we have a course slug in URL, use that
    if (courseSlug && enrolledCourses) {
      const course = enrolledCourses.find((e: any) => e.course.slug === courseSlug);
      if (course) {
        console.log('🏫 Setting course from URL:', course.course.slug, 'color:', course.course.theme_color);
        setCurrentCourse(course.course.slug, course.course.id, course.course.theme_color);
        return;
      }
    }

    // If no current course set and we have enrolled courses, use most recent
    if (!currentCourseSlug && enrolledCourses && enrolledCourses.length > 0) {
      const mostRecent = enrolledCourses[0]; // Already sorted by last_accessed_at
      console.log('🏫 Setting most recent course:', mostRecent.course.slug, 'color:', mostRecent.course.theme_color);
      setCurrentCourse(mostRecent.course.slug, mostRecent.course.id, mostRecent.course.theme_color);
    }
  }, [courseSlug, enrolledCourses, currentCourseSlug, setCurrentCourse, location.pathname]);

  return <>{children}</>;
}
