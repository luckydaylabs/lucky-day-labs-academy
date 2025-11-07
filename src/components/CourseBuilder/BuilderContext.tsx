import { createContext, useContext, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCourseStore } from '@/store/useCourseStore';
import { fullCourseSchema } from '@/lib/courseValidation';
import { saveCourse } from '@/lib/courseSave';

export interface BuilderLesson {
  id: string;
  title: string;
  slug: string;
  contentMarkdown: string;
  estimatedMinutes: number;
  orderIndex: number;
}

export interface BuilderSection {
  id: string;
  title: string;
  orderIndex: number;
  lessons: BuilderLesson[];
}

export interface BuilderAssignment {
  id: string;
  title: string;
  description: string;
  dueAt: string;
  lessonId: string;
  maxPoints: number;
}

export interface BuilderMetadata {
  title: string;
  slug: string;
  summary: string;
  themeColor: string;
  heroImage: string;
}

export interface BuilderState {
  metadata: BuilderMetadata;
  sections: BuilderSection[];
  assignments: BuilderAssignment[];
  currentCourseId: string | null;
  isEditMode: boolean;
}

interface BuilderContextType {
  state: BuilderState;
  updateMetadata: (metadata: Partial<BuilderMetadata>) => Promise<void>;
  addSection: () => void;
  updateSection: (sectionId: string, updates: Partial<BuilderSection>) => void;
  deleteSection: (sectionId: string) => void;
  addLesson: (sectionId: string) => void;
  updateLesson: (sectionId: string, lessonId: string, updates: Partial<BuilderLesson>) => void;
  deleteLesson: (sectionId: string, lessonId: string) => void;
  addAssignment: () => void;
  updateAssignment: (assignmentId: string, updates: Partial<BuilderAssignment>) => void;
  deleteAssignment: (assignmentId: string) => void;
  resetBuilder: () => void;
  loadCourse: (courseId: string) => Promise<void>;
  setCreateMode: () => void;
  saveCourse: () => Promise<{ success: boolean; courseId?: string; error?: string }>;
}

const BuilderContext = createContext<BuilderContextType | undefined>(undefined);

const initialState: BuilderState = {
  metadata: {
    title: '',
    slug: '',
    summary: '',
    themeColor: '220 8% 90%', // Glassy neutral gray
    heroImage: '',
  },
  sections: [],
  assignments: [],
  currentCourseId: null,
  isEditMode: false,
};

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BuilderState>(initialState);
  const { clearCurrentCourse, setCurrentCourse } = useCourseStore();

  const updateMetadata = async (metadata: Partial<BuilderMetadata>) => {
    setState(prev => ({
      ...prev,
      metadata: { ...prev.metadata, ...metadata },
    }));
    
    // If theme color is updated, apply it globally immediately and sync store
    if (metadata.themeColor) {
      document.documentElement.style.setProperty('--course-primary', metadata.themeColor);
      document.documentElement.style.setProperty('--course-primary-bg', `${metadata.themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-hover', `${metadata.themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-accent', `${metadata.themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-solid', `${metadata.themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-icon', `${metadata.themeColor} / 0.5`);
      
      // Also update the global store if we're editing an existing course
      if (state.currentCourseId && state.metadata.slug) {
        setCurrentCourse(state.metadata.slug, state.currentCourseId, metadata.themeColor);
        
        // Auto-save theme color to database immediately
        try {
          const { error } = await supabase
            .from('courses')
            .update({ theme_color: metadata.themeColor })
            .eq('id', state.currentCourseId);
          
          if (error) {
            console.error('Failed to auto-save theme color:', error);
            toast.error('Failed to save theme color');
          } else {
            console.log('✅ Theme color auto-saved to database');
          }
        } catch (error) {
          console.error('Error auto-saving theme color:', error);
        }
      }
    }
  };

  const addSection = () => {
    const newSection: BuilderSection = {
      id: `temp-section-${Date.now()}`,
      title: 'New Section',
      orderIndex: state.sections.length,
      lessons: [],
    };
    setState(prev => ({
      ...prev,
      sections: [...prev.sections, newSection],
    }));
  };

  const updateSection = (sectionId: string, updates: Partial<BuilderSection>) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s => 
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    }));
  };

  const deleteSection = (sectionId: string) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
    }));
  };

  const addLesson = (sectionId: string) => {
    const section = state.sections.find(s => s.id === sectionId);
    if (!section) return;

    const newLesson: BuilderLesson = {
      id: `temp-lesson-${Date.now()}`,
      title: 'New Lesson',
      slug: `new-lesson-${Date.now()}`,
      contentMarkdown: '',
      estimatedMinutes: 30,
      orderIndex: section.lessons.length,
    };

    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId
          ? { ...s, lessons: [...s.lessons, newLesson] }
          : s
      ),
    }));
  };

  const updateLesson = (sectionId: string, lessonId: string, updates: Partial<BuilderLesson>) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map(l =>
                l.id === lessonId ? { ...l, ...updates } : l
              ),
            }
          : s
      ),
    }));
  };

  const deleteLesson = (sectionId: string, lessonId: string) => {
    setState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sectionId
          ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) }
          : s
      ),
    }));
  };

  const addAssignment = () => {
    const newAssignment: BuilderAssignment = {
      id: `temp-assignment-${Date.now()}`,
      title: 'New Assignment',
      description: '',
      dueAt: new Date().toISOString(),
      lessonId: '',
      maxPoints: 100,
    };
    setState(prev => ({
      ...prev,
      assignments: [...prev.assignments, newAssignment],
    }));
  };

  const updateAssignment = (assignmentId: string, updates: Partial<BuilderAssignment>) => {
    setState(prev => ({
      ...prev,
      assignments: prev.assignments.map(a =>
        a.id === assignmentId ? { ...a, ...updates } : a
      ),
    }));
  };

  const deleteAssignment = (assignmentId: string) => {
    setState(prev => ({
      ...prev,
      assignments: prev.assignments.filter(a => a.id !== assignmentId),
    }));
  };

  const resetBuilder = () => {
    setState(initialState);
    const { setBuilderCourse } = useCourseStore.getState();
    setBuilderCourse(null);
    document.documentElement.style.setProperty('--course-primary', initialState.metadata.themeColor);
    document.documentElement.style.setProperty('--course-primary-bg', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-hover', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-accent', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-solid', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-icon', `${initialState.metadata.themeColor} / 0.5`);
  };

  const setCreateMode = () => {
    setState(initialState);
    // Clear course from global store and builder course tracking
    clearCurrentCourse();
    const { setBuilderCourse } = useCourseStore.getState();
    setBuilderCourse(null);
    // Apply default glassy theme globally via CSS custom property
    document.documentElement.style.setProperty('--course-primary', initialState.metadata.themeColor);
    document.documentElement.style.setProperty('--course-primary-bg', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-hover', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-accent', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-solid', `${initialState.metadata.themeColor} / 0.5`);
    document.documentElement.style.setProperty('--course-primary-icon', `${initialState.metadata.themeColor} / 0.5`);
  };

  const handleSaveCourse = async () => {
    try {
      // Validate course data
      const validation = fullCourseSchema.safeParse({
        metadata: state.metadata,
        sections: state.sections,
        assignments: state.assignments,
      });

      if (!validation.success) {
        const firstError = validation.error.errors[0];
        toast.error(`Validation Error: ${firstError.message}`);
        return { success: false, error: firstError.message };
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('You must be logged in to save courses');
        return { success: false, error: 'Not authenticated' };
      }

      // Save to database
      const result = await saveCourse(state, user.id);

      if (result.success && result.courseId) {
        // Update state to reflect saved course
        setState(prev => ({
          ...prev,
          currentCourseId: result.courseId!,
          isEditMode: true,
        }));

        // Update global store
        setCurrentCourse(state.metadata.slug, result.courseId, state.metadata.themeColor);

        toast.success(state.isEditMode ? 'Course updated successfully!' : 'Course created successfully!');
        return { success: true, courseId: result.courseId };
      } else {
        toast.error(`Failed to save course: ${result.error}`);
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      console.error('Error in handleSaveCourse:', error);
      toast.error('An unexpected error occurred');
      return { success: false, error: error.message };
    }
  };

  const loadCourse = async (courseId: string) => {
    try {
      // Fetch course metadata
      const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;

      // Fetch modules with lessons
      const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select(`
          *,
          lessons (*)
        `)
        .eq('course_id', courseId)
        .order('order_index', { ascending: true });

      if (modulesError) throw modulesError;

      // Fetch assignments
      const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select(`
          *,
          lessons!inner (
            module_id,
            modules!inner (
              course_id
            )
          )
        `)
        .eq('lessons.modules.course_id', courseId);

      if (assignmentsError) throw assignmentsError;

      // Transform modules into sections
      const sections: BuilderSection[] = (modules || []).map((module: any) => ({
        id: module.id,
        title: module.title,
        orderIndex: module.order_index,
        lessons: (module.lessons || [])
          .sort((a: any, b: any) => a.order_index - b.order_index)
          .map((lesson: any) => ({
            id: lesson.id,
            title: lesson.title,
            slug: lesson.slug,
            contentMarkdown: lesson.content_markdown || '',
            estimatedMinutes: lesson.estimated_minutes || 0,
            orderIndex: lesson.order_index,
          })),
      }));

      // Transform assignments
      const builderAssignments: BuilderAssignment[] = (assignments || []).map((assignment: any) => ({
        id: assignment.id,
        title: assignment.title,
        description: assignment.description_md || '',
        dueAt: assignment.due_at ? new Date(assignment.due_at).toISOString() : new Date().toISOString(),
        lessonId: assignment.lesson_id || '',
        maxPoints: assignment.points || 100,
      }));

      const themeColor = course.theme_color || '42 35% 88%';

      setState({
        metadata: {
          title: course.title,
          slug: course.slug,
          summary: course.summary || '',
          themeColor,
          heroImage: course.hero_image || '',
        },
        sections,
        assignments: builderAssignments,
        currentCourseId: courseId,
        isEditMode: true,
      });

      // Update global course store and apply theme
      setCurrentCourse(course.slug, courseId, themeColor);
      document.documentElement.style.setProperty('--course-primary', themeColor);
      document.documentElement.style.setProperty('--course-primary-bg', `${themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-hover', `${themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-accent', `${themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-solid', `${themeColor} / 0.5`);
      document.documentElement.style.setProperty('--course-primary-icon', `${themeColor} / 0.5`);

      toast.success(`Loaded "${course.title}" for editing`);
    } catch (error: any) {
      console.error('Error loading course:', error);
      toast.error('Failed to load course');
    }
  };

  return (
    <BuilderContext.Provider
      value={{
        state,
        updateMetadata,
        addSection,
        updateSection,
        deleteSection,
        addLesson,
        updateLesson,
        deleteLesson,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        resetBuilder,
        loadCourse,
        setCreateMode,
        saveCourse: handleSaveCourse,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
}

export function useBuilder() {
  const context = useContext(BuilderContext);
  if (!context) {
    throw new Error('useBuilder must be used within BuilderProvider');
  }
  return context;
}
