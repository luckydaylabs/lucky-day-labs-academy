import { useEffect } from 'react';
import { useCourseStore } from '@/store/useCourseStore';

export function useCourseTheme() {
  const { currentCourseColor } = useCourseStore();

  useEffect(() => {
    console.log('🎨 useCourseTheme - currentCourseColor:', currentCourseColor);
    if (currentCourseColor) {
      // Set the base CSS custom property
      document.documentElement.style.setProperty('--course-primary', currentCourseColor);
      
      // Set semantic variants with 50% opacity
      document.documentElement.style.setProperty('--course-primary-bg', `${currentCourseColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-hover', `${currentCourseColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-accent', `${currentCourseColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-solid', `${currentCourseColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-icon', `${currentCourseColor} / 0.5`);
      
      console.log('🎨 CSS variables set with 50% opacity variants');
    }
  }, [currentCourseColor]);

  return { courseColor: currentCourseColor };
}
