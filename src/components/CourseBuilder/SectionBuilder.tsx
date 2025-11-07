import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useBuilder } from './BuilderContext';
import LessonBuilder from './LessonBuilder';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function SectionBuilder() {
  const { state, addSection, updateSection, deleteSection } = useBuilder();

  if (!state.sections || state.sections.length === 0) {
    return (
      <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
        <p className="text-foreground/60 mb-4">No sections yet</p>
        <Button onClick={addSection}>
          <Plus className="w-4 h-4 mr-2" />
          Add First Section
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Accordion type="single" collapsible className="space-y-2">
        {(state.sections || []).map((section, index) => (
          <AccordionItem 
            key={section.id} 
            value={section.id}
            className="border border-border rounded-lg bg-card"
          >
            <AccordionTrigger className="px-4 hover:no-underline">
              <div className="flex items-center gap-2 flex-1">
                <GripVertical className="w-4 h-4 text-foreground/40" />
                <span className="font-medium">
                  {section.title || `Section ${index + 1}`}
                </span>
                <span className="text-xs text-foreground/60 ml-2">
                  ({section.lessons.length} lessons)
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input
                    value={section.title}
                    onChange={(e) => updateSection(section.id, { title: e.target.value })}
                    placeholder="e.g., Introduction to React"
                  />
                </div>

                <div className="border-t border-border pt-4">
                  <LessonBuilder sectionId={section.id} />
                </div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteSection(section.id)}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Section
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Button onClick={addSection} variant="outline" className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Section
      </Button>
    </div>
  );
}
