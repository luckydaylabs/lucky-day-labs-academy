import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '@/hooks/useAuth';
import { useCourseParams } from '@/hooks/useCourseNavigation';
import { useLessonBySlug } from '@/hooks/useCourseData';
import { InlineTextEdit } from '@/components/InlineEdit/InlineTextEdit';
import { InlineMarkdownEdit } from '@/components/InlineEdit/InlineMarkdownEdit';
import { InlineImageEdit } from '@/components/InlineEdit/InlineImageEdit';
import { toast } from 'sonner';
import { validateLessonField } from '@/lib/validation';

export default function LessonDetail() {
  const { courseSlug, lessonSlug } = useCourseParams();
  const navigate = useNavigate();
  const { userRole } = useAuth();
  const queryClient = useQueryClient();

  const isInstructor = userRole === 'instructor';

  const { data: lesson, isLoading } = useLessonBySlug(courseSlug, lessonSlug);

  /**
   * Updates a lesson field with proper validation
   * SECURITY: Only allows updates to predefined fields with validated input
   * This prevents injection attacks and maintains data integrity
   * 
   * NOTE: All instructor features are protected by RLS policies that verify
   * the user has the 'instructor' role via the has_role() database function.
   * Client-side checks are for UX only - security is enforced at the database level.
   */
  const updateLesson = async (field: string, value: any) => {
    if (!lesson?.id) return;

    try {
      // Validate field and value before database update
      const validatedValue = validateLessonField(field, value);

      const { error } = await supabase
        .from('lessons')
        .update({ [field]: validatedValue })
        .eq('id', lesson.id);

      if (error) throw error;

      // Refresh the lesson data
      await queryClient.invalidateQueries({ queryKey: ['lesson', courseSlug, lessonSlug] });
      toast.success('Lesson updated successfully');
    } catch (error: any) {
      console.error('Failed to update lesson:', error);
      toast.error(error.message || 'Failed to update lesson');
      throw error;
    }
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4" />
          <div className="aspect-video bg-gray-300 rounded mb-6" />
          <div className="space-y-3">
            <div className="h-4 bg-gray-300 rounded" />
            <div className="h-4 bg-gray-300 rounded" />
            <div className="h-4 bg-gray-300 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground text-lg mb-4">Lesson not found</p>
          <Button 
            onClick={() => navigate('/')}
            className="h-12 bg-accent text-card border border-card hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Overview
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-y-auto pr-2">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex gap-4 flex-1">
          {/* Thumbnail */}
          <div className="w-48 aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
            {isInstructor ? (
              <InlineImageEdit
                value={lesson.video_url}
                onSave={(newValue) => updateLesson('video_url', newValue)}
                className="w-full h-full"
                fallbackText={lesson.title.charAt(0)}
              />
            ) : lesson.video_url ? (
              <img
                src={lesson.video_url}
                alt={lesson.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span className="text-4xl font-bold text-primary/40">
                {lesson.title.charAt(0)}
              </span>
            )}
          </div>

          {/* Title and subtitle */}
          <div className="flex flex-col justify-center">
            {isInstructor ? (
              <InlineTextEdit
                value={lesson.title}
                onSave={(newValue) => updateLesson('title', newValue)}
                className="text-4xl font-bold text-foreground mb-2"
              />
            ) : (
              <h1 className="text-4xl font-bold text-foreground mb-2">{lesson.title}</h1>
            )}
            <p className="text-foreground">
              {isInstructor ? (
                <InlineTextEdit
                  value={lesson.estimated_minutes?.toString() || '0'}
                  onSave={(newValue) => updateLesson('estimated_minutes', parseInt(newValue) || 0)}
                  className="inline"
                />
              ) : (
                lesson.estimated_minutes
              )}{' '}
              minutes
              {lesson.module?.title && ` • ${lesson.module.title}`}
            </p>
          </div>
        </div>

        {/* Back button in top right */}
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="h-12 bg-accent text-card border border-card hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Overview
        </Button>
      </div>

      <div className="prose prose-lg max-w-none text-foreground flex-1">
        {isInstructor ? (
          <InlineMarkdownEdit
            value={lesson.content_markdown || ''}
            onSave={(newValue) => updateLesson('content_markdown', newValue)}
            className="prose prose-lg max-w-none"
          />
        ) : lesson.content_markdown ? (
          <ReactMarkdown>{lesson.content_markdown}</ReactMarkdown>
        ) : (
          <p className="text-muted-foreground italic">No content available</p>
        )}
      </div>
    </div>
  );
}
