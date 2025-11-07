import { BookOpen } from 'lucide-react';
import LessonCard from './LessonCard';

interface ModuleSectionProps {
  module: {
    id: string;
    title: string;
    lessons?: any[];
  }; // Note: Can represent both modules and sections
  completedLessons?: string[];
  onLessonClick?: (lessonSlug: string) => void;
}

export default function ModuleSection({ 
  module, 
  completedLessons = [], 
  onLessonClick 
}: ModuleSectionProps) {
  const isLessonCompleted = (lessonId: string) => {
    return completedLessons.includes(lessonId);
  };

  if (!module.lessons || module.lessons.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
        {module.title}
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-visible">
        {module.lessons
          .sort((a: any, b: any) => (a.order_index || a.orderIndex || 0) - (b.order_index || b.orderIndex || 0))
          .map((lesson: any) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              isCompleted={isLessonCompleted(lesson.id)}
              onClick={onLessonClick ? () => onLessonClick(lesson.slug) : undefined}
            />
          ))}
      </div>
    </div>
  );
}
