import { BookOpen, Clock, CheckCircle } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface LessonCardProps {
  lesson: {
    id: string;
    title: string;
    slug?: string;
    content_markdown?: string;
    contentMarkdown?: string;
    estimated_minutes?: number;
    estimatedMinutes?: number;
  };
  isCompleted?: boolean;
  onClick?: () => void;
}

export default function LessonCard({ lesson, isCompleted = false, onClick }: LessonCardProps) {
  const estimatedMinutes = lesson.estimated_minutes || lesson.estimatedMinutes;
  const contentMarkdown = lesson.content_markdown || lesson.contentMarkdown;

  return (
    <button
      onClick={onClick}
      className="text-left group w-full"
      disabled={!onClick}
    >
      <div
        className={`bg-[hsl(var(--course-primary-bg))] backdrop-blur-md rounded-xl p-4 border border-black hover:-translate-y-2 transition-all ${
          isCompleted ? 'ring-2 ring-emerald-500' : ''
        } ${!onClick ? 'cursor-default' : ''}`}
      >
        {/* Lesson Thumbnail */}
        <AspectRatio ratio={16 / 9} className="mb-4">
          <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-black/10 to-black/20 flex items-center justify-center border border-black/30">
            <BookOpen className="w-12 h-12 text-foreground/40" />
          </div>
        </AspectRatio>

        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {isCompleted && (
              <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            )}
          </div>
          {estimatedMinutes && (
            <div className="flex items-center gap-1 text-xs text-foreground/80 bg-black/20 px-2 py-1 rounded-full">
              <Clock className="w-3 h-3" />
              <span>{estimatedMinutes}min</span>
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-black transition-colors line-clamp-2">
          {lesson.title}
        </h3>

        {contentMarkdown && (
          <p className="text-sm text-foreground/80 line-clamp-2">
            {contentMarkdown.split('\n')[0].replace(/^#+ /, '')}
          </p>
        )}
      </div>
    </button>
  );
}
