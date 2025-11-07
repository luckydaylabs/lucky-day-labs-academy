import { BookOpen } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import ModuleSection from '@/components/Lessons/ModuleSection';
import { useBuilder } from './BuilderContext';
import GlassSurface from '@/components/GlassSurface';

export default function PreviewLessons() {
  const { state } = useBuilder();

  if (!state?.metadata?.title) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-foreground/40" />
          <p className="text-foreground/60">Enter course details to see preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pb-6">
      {/* Header matching Lessons.tsx */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            {state.metadata.title || 'Course Title'}
          </h1>
          <p className="text-lg text-foreground">
            {state.metadata.summary || 'Explore all lessons in this course'}
          </p>
        </div>
        
        {/* Course Thumbnail */}
        <div className="w-40 flex-shrink-0">
          <AspectRatio ratio={16 / 9}>
            {state.metadata.heroImage ? (
              <div className="w-full h-full rounded-xl overflow-hidden border-2 border-black">
                <img 
                  src={state.metadata.heroImage} 
                  alt={state.metadata.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-full rounded-xl bg-[hsl(var(--course-primary-bg))] flex items-center justify-center border-2 border-black">
                <BookOpen className="w-12 h-12 text-[hsl(var(--course-primary-icon))]" />
              </div>
            )}
          </AspectRatio>
        </div>
      </div>

      {/* Sections */}
      {!state.sections || state.sections.length === 0 ? (
        <GlassSurface className="p-8">
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-foreground/40" />
            <p className="text-foreground/60 text-lg">No sections added yet</p>
            <p className="text-sm text-foreground/40 mt-2">
              Add sections and lessons to see them here
            </p>
          </div>
        </GlassSurface>
      ) : (
        <div className="space-y-8">
          {(state.sections || []).map((section) => (
            <ModuleSection
              key={section.id}
              module={section}
              completedLessons={[]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
