import { Save, Wrench } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { BuilderProvider, useBuilder } from '@/components/CourseBuilder/BuilderContext';
import BuilderSidebar from '@/components/CourseBuilder/BuilderSidebar';
import PreviewPanel from '@/components/CourseBuilder/PreviewPanel';
import CourseSelector from '@/components/CourseBuilder/CourseSelector';
import { useEffect } from 'react';
import { useCourseStore } from '@/store/useCourseStore';

function CourseBuilderContent() {
  const { state, resetBuilder, loadCourse, setCreateMode, saveCourse } = useBuilder();
  const { builderCourseId, setBuilderCourse } = useCourseStore();

  // Auto-load builder course on mount, not the current viewing course
  useEffect(() => {
    console.log('🔨 CourseBuilder mount - builderCourseId:', builderCourseId, 'isEditMode:', state.isEditMode);
    
    if (builderCourseId && !state.isEditMode) {
      // Load the course that was being edited
      loadCourse(builderCourseId);
    } else if (!state.isEditMode && !builderCourseId) {
      // Apply default glassy theme on mount for new course
      document.documentElement.style.setProperty('--course-primary', '220 8% 90%');
    }
  }, []);

  // Track which course is being edited in the builder
  useEffect(() => {
    if (state.currentCourseId) {
      setBuilderCourse(state.currentCourseId);
    }
  }, [state.currentCourseId, setBuilderCourse]);

  const handleSaveCourse = async () => {
    await saveCourse();
  };

  return (
    <div className="h-full flex flex-col pb-6">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold text-foreground">Course Builder</h1>
            <CourseSelector />
          </div>
          <p className="text-lg text-foreground">
            {state.isEditMode ? 'Edit and update your course' : 'Create and manage your courses with ease'}
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={resetBuilder} size="sm">
            Reset Builder
          </Button>
          <Button onClick={handleSaveCourse} size="sm">
            <Save className="w-4 h-4 mr-2" />
            {state.isEditMode ? 'Update Course' : 'Save Course'}
          </Button>
        </div>
        
        {/* Thumbnail */}
        <div className="w-40 flex-shrink-0">
          <AspectRatio ratio={16 / 9}>
            <div className="w-full h-full rounded-xl bg-[hsl(var(--course-primary))]/20 flex items-center justify-center border-2 border-black">
              <Wrench className="w-12 h-12 text-[hsl(var(--course-primary))]" />
            </div>
          </AspectRatio>
        </div>
      </div>

      {/* Split View: Builder + Preview */}
      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left Panel - Builder Forms */}
        <div className="w-2/5 overflow-hidden">
          <BuilderSidebar />
        </div>

        {/* Right Panel - Live Preview */}
        <div className="flex-1 overflow-hidden">
          <PreviewPanel />
        </div>
      </div>
    </div>
  );
}

export default function CourseBuilder() {
  return (
    <BuilderProvider>
      <CourseBuilderContent />
    </BuilderProvider>
  );
}
