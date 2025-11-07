import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Course {
  id: string;
  slug: string;
  title: string;
  hero_image: string | null;
  summary: string | null;
}

interface CourseStore {
  currentCourseSlug: string | null;
  currentCourseId: string | null;
  currentCourseColor: string | null;
  builderCourseId: string | null; // Separate tracking for course builder
  setCurrentCourse: (slug: string, id: string, color: string) => void;
  clearCurrentCourse: () => void;
  setBuilderCourse: (courseId: string | null) => void;
}

export const useCourseStore = create<CourseStore>()(
  persist(
    (set) => ({
      currentCourseSlug: null,
      currentCourseId: null,
      currentCourseColor: null,
      builderCourseId: null,
      setCurrentCourse: (slug: string, id: string, color: string) => {
        console.log('📚 Store setCurrentCourse called:', { slug, id, color });
        set({ currentCourseSlug: slug, currentCourseId: id, currentCourseColor: color });
      },
      clearCurrentCourse: () => {
        set({ currentCourseSlug: null, currentCourseId: null, currentCourseColor: null });
      },
      setBuilderCourse: (courseId: string | null) => {
        console.log('🔨 Store setBuilderCourse called:', courseId);
        set({ builderCourseId: courseId });
      },
    }),
    {
      name: 'course-storage',
      version: 2, // Increment version to include builderCourseId
      migrate: (persistedState: any, version: number) => {
        // Migration for version 0 -> 1: add currentCourseColor
        if (version === 0 || !persistedState.currentCourseColor) {
          persistedState.currentCourseColor = null;
        }
        // Migration for version 1 -> 2: add builderCourseId
        if (version < 2 || !persistedState.builderCourseId) {
          persistedState.builderCourseId = null;
        }
        return persistedState;
      },
    }
  )
);
