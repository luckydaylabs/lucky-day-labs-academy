import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { ClipboardList, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DateTime } from 'luxon';

export default function AssignmentMiniList() {
  const navigate = useNavigate();

  const { data: assignments } = useQuery({
    queryKey: ['upcoming-assignments'],
    queryFn: async () => {
      const { data } = await supabase
        .from('assignments')
        .select('*')
        .gte('due_at', new Date().toISOString())
        .order('due_at', { ascending: true })
        .limit(5);

      return data || [];
    },
  });

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide flex items-center gap-2">
        <ClipboardList className="w-4 h-4" />
        Upcoming Assignments
      </h3>

      <div className="space-y-2">
        {assignments?.map((assignment) => (
          <button
            key={assignment.id}
            onClick={() => navigate('/assignments')}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-secondary/5 transition-colors group"
          >
            <div className="text-sm font-medium group-hover:text-primary transition-colors">
              {assignment.title}
            </div>
            <div className="text-xs text-foreground flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3" />
              Due {DateTime.fromISO(assignment.due_at).toRelative()}
            </div>
          </button>
        ))}

        {!assignments || assignments.length === 0 && (
          <div className="text-sm text-foreground px-3 py-2">
            No upcoming assignments
          </div>
        )}
      </div>
    </div>
  );
}
