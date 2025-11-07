import { useThemeColor } from '@/hooks/useThemeColor';
import { useCourseTheme } from '@/hooks/useCourseTheme';

/**
 * Manages theme color updates for both CSS variables and browser UI theming
 * Must be mounted in the app to apply dynamic theming
 */
export function ThemeColorManager() {
  useThemeColor(); // Updates theme-color meta tag and root background
  useCourseTheme(); // Updates --course-primary CSS variable
  
  return null; // This is a logic-only component
}
