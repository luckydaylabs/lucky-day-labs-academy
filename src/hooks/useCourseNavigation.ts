import { useNavigate, useParams } from 'react-router-dom';
import { useCourseStore } from '@/store/useCourseStore';
import { updateCourseAccess } from './useCourseData';

export function useCourseNavigation() {
  const navigate = useNavigate();
  const { setCurrentCourse } = useCourseStore();

  const navigateToLesson = (courseSlug: string, lessonSlug: string, courseId: string, courseColor: string) => {
    setCurrentCourse(courseSlug, courseId, courseColor);
    updateCourseAccess(courseId);
    navigate(`/${courseSlug}/${lessonSlug}`);
  };

  const navigateToCourse = (courseSlug: string, courseId: string, courseColor: string) => {
    setCurrentCourse(courseSlug, courseId, courseColor);
    updateCourseAccess(courseId);
    navigate(`/${courseSlug}`);
  };

  return {
    navigateToLesson,
    navigateToCourse,
  };
}

export function useCourseParams() {
  const params = useParams<{ courseSlug: string; lessonSlug?: string }>();
  return {
    courseSlug: params.courseSlug || null,
    lessonSlug: params.lessonSlug || null,
  };
}
