import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useBuilder } from './BuilderContext';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface LessonBuilderProps {
  sectionId: string;
}

export default function LessonBuilder({ sectionId }: LessonBuilderProps) {
  const { state, addLesson, updateLesson, deleteLesson } = useBuilder();
  
  const section = state.sections?.find(s => s.id === sectionId);
  if (!section) return null;

  if (!section.lessons || section.lessons.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-foreground/60 mb-3">No lessons yet</p>
        <Button size="sm" variant="outline" onClick={() => addLesson(sectionId)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Lesson
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-foreground">Lessons</h4>
      <Accordion type="single" collapsible className="space-y-2">
        {(section.lessons || []).map((lesson, index) => (
          <AccordionItem 
            key={lesson.id} 
            value={lesson.id}
            className="border border-border rounded-md bg-background"
          >
            <AccordionTrigger className="px-3 py-2 hover:no-underline">
              <div className="flex items-center gap-2">
                <GripVertical className="w-3 h-3 text-foreground/40" />
                <span className="text-sm font-medium">
                  {lesson.title || `Lesson ${index + 1}`}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Title</Label>
                  <Input
                    value={lesson.title}
                    onChange={(e) => updateLesson(sectionId, lesson.id, { title: e.target.value })}
                    placeholder="e.g., Getting Started"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Lesson Slug</Label>
                  <Input
                    value={lesson.slug}
                    onChange={(e) => updateLesson(sectionId, lesson.id, { slug: e.target.value })}
                    placeholder="e.g., getting-started"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Content (Markdown)</Label>
                  <Textarea
                    value={lesson.contentMarkdown}
                    onChange={(e) => updateLesson(sectionId, lesson.id, { contentMarkdown: e.target.value })}
                    placeholder="# Lesson content here..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={lesson.estimatedMinutes}
                    onChange={(e) => updateLesson(sectionId, lesson.id, { estimatedMinutes: parseInt(e.target.value) || 0 })}
                    placeholder="30"
                  />
                </div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteLesson(sectionId, lesson.id)}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Lesson
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Button size="sm" variant="outline" onClick={() => addLesson(sectionId)} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Lesson
      </Button>
    </div>
  );
}
