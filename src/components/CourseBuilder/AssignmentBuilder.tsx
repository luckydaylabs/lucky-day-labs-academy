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

export default function AssignmentBuilder() {
  const { state, addAssignment, updateAssignment, deleteAssignment } = useBuilder();

  if (!state.assignments || state.assignments.length === 0) {
    return (
      <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
        <p className="text-foreground/60 mb-4">No assignments yet</p>
        <Button onClick={addAssignment}>
          <Plus className="w-4 h-4 mr-2" />
          Add First Assignment
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Accordion type="single" collapsible className="space-y-2">
        {(state.assignments || []).map((assignment, index) => (
          <AccordionItem 
            key={assignment.id} 
            value={assignment.id}
            className="border border-border rounded-lg bg-card"
          >
            <AccordionTrigger className="px-4 hover:no-underline">
              <div className="flex items-center gap-2 flex-1">
                <GripVertical className="w-4 h-4 text-foreground/40" />
                <span className="font-medium">
                  {assignment.title || `Assignment ${index + 1}`}
                </span>
                <span className="text-xs text-foreground/60 ml-2">
                  ({assignment.maxPoints} points)
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Assignment Title</Label>
                  <Input
                    value={assignment.title}
                    onChange={(e) => updateAssignment(assignment.id, { title: e.target.value })}
                    placeholder="e.g., Build a Todo App"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={assignment.description}
                    onChange={(e) => updateAssignment(assignment.id, { description: e.target.value })}
                    placeholder="Describe the assignment requirements..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input
                      type="datetime-local"
                      value={assignment.dueAt ? new Date(assignment.dueAt).toISOString().slice(0, 16) : ''}
                      onChange={(e) => updateAssignment(assignment.id, { dueAt: new Date(e.target.value).toISOString() })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Max Points</Label>
                    <Input
                      type="number"
                      value={assignment.maxPoints}
                      onChange={(e) => updateAssignment(assignment.id, { maxPoints: parseInt(e.target.value) || 0 })}
                      placeholder="100"
                    />
                  </div>
                </div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteAssignment(assignment.id)}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Assignment
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Button onClick={addAssignment} variant="outline" className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Assignment
      </Button>
    </div>
  );
}
