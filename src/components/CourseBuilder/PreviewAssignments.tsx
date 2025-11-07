import { BookOpen, ClipboardList } from 'lucide-react';
import { useBuilder } from './BuilderContext';
import { Badge } from '@/components/ui/badge';
import GlassSurface from '@/components/GlassSurface';

export default function PreviewAssignments() {
  const { state } = useBuilder();

  if (!state.assignments || state.assignments.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <ClipboardList className="w-12 h-12 mx-auto mb-4 text-foreground/40" />
          <p className="text-foreground/60">Add assignments to see preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-4">
      <div className="grid grid-cols-1 gap-4">
        {(state.assignments || []).map((assignment) => (
          <GlassSurface key={assignment.id} className="p-6">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-foreground">
                {assignment.title || 'Untitled Assignment'}
              </h3>
              <Badge variant="secondary" className="ml-2">
                {assignment.maxPoints} pts
              </Badge>
            </div>

            {assignment.description && (
              <p className="text-foreground/80 mb-4 text-sm whitespace-pre-wrap">
                {assignment.description}
              </p>
            )}

            <div className="flex items-center gap-4 text-xs text-foreground/60">
              {assignment.dueAt && (
                <div className="flex items-center gap-1">
                  <span>Due:</span>
                  <span className="font-medium">
                    {new Date(assignment.dueAt).toLocaleDateString()} at{' '}
                    {new Date(assignment.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>
          </GlassSurface>
        ))}
      </div>
    </div>
  );
}
