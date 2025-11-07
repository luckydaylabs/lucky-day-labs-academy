import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from '@/hooks/useAuth';
import { DateTime } from 'luxon';
import { FileText, Clock, CheckCircle, Upload, ArrowUpDown } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import AssignmentCard from '@/components/Assignments/AssignmentCard';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export default function Assignments() {
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState<'dueDate' | 'submitted' | 'courseOrder'>('dueDate');

  const { data: enrollments } = useQuery({
    queryKey: ['user-enrollments', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('user_id', user?.id || '');
      return data || [];
    },
    enabled: !!user,
  });

  const { data: assignments, isLoading } = useQuery({
    queryKey: ['assignments', enrollments],
    queryFn: async () => {
      if (!enrollments?.length) return [];

      const { data } = await supabase
        .from('assignments')
        .select(`
          *,
          lessons!inner(
            id,
            title,
            module_id,
            modules!inner(
              id,
              title,
              course_id,
              courses!inner(
                id,
                title
              )
            )
          )
        `)
        .in('lessons.modules.course_id', enrollments.map(e => e.course_id))
        .order('due_at', { ascending: true });

      return data || [];
    },
    enabled: !!enrollments?.length,
  });

  const { data: submissions } = useQuery({
    queryKey: ['user-submissions', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('submissions')
        .select('*')
        .eq('user_id', user?.id || '');
      return data || [];
    },
    enabled: !!user,
  });

  const getSubmissionForAssignment = (assignmentId: string) => {
    return submissions?.find(s => s.assignment_id === assignmentId);
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto pb-6">
        <div className="flex items-center justify-center py-12">
          <p className="text-foreground/60">Loading assignments...</p>
        </div>
      </div>
    );
  }

  if (!assignments?.length) {
    return (
      <div className="h-full overflow-y-auto pb-6">
        <GlassSurface className="p-8">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto mb-4 text-foreground/40" />
            <p className="text-foreground/60 text-lg">No assignments available</p>
          </div>
        </GlassSurface>
      </div>
    );
  }

  // Group assignments by module (lesson section)
  const assignmentsByModule = assignments.reduce((acc: any, assignment: any) => {
    const moduleId = assignment.lessons.modules.id;
    const moduleTitle = assignment.lessons.modules.title;
    
    if (!acc[moduleId]) {
      acc[moduleId] = {
        moduleTitle,
        assignments: []
      };
    }
    
    acc[moduleId].assignments.push(assignment);
    return acc;
  }, {});

  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground mb-2">Assignments</h1>
          <p className="text-lg text-foreground">View and submit your course assignments</p>
        </div>
        
        {/* Icon Thumbnail */}
        <div className="w-40 flex-shrink-0">
          <AspectRatio ratio={16 / 9}>
            <div className="w-full h-full rounded-xl bg-[hsl(var(--course-primary-bg))] flex items-center justify-center border-2 border-black">
              <FileText className="w-12 h-12 text-[hsl(var(--course-primary-icon))]" />
            </div>
          </AspectRatio>
        </div>
      </div>

      <div className="space-y-8">
        {Object.entries(assignmentsByModule).map(([moduleId, data]: [string, any]) => (
          <div key={moduleId}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
                {data.moduleTitle}
              </h2>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 text-foreground/80 hover:text-foreground hover:bg-[hsl(var(--course-primary-hover))] px-3 py-2 rounded-md transition-colors">
                    <span className="text-sm">Sort by</span>
                    <ArrowUpDown className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background border border-border z-50">
                  <DropdownMenuItem 
                    onClick={() => setSortBy('dueDate')}
                    className="cursor-pointer"
                  >
                    Due Date (Most Recent)
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setSortBy('submitted')}
                    className="cursor-pointer"
                  >
                    Submitted
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setSortBy('courseOrder')}
                    className="cursor-pointer"
                  >
                    Course Order
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <div className="space-y-4">
              {data.assignments
                .sort((a: any, b: any) => {
                  if (sortBy === 'dueDate') {
                    return new Date(b.due_at).getTime() - new Date(a.due_at).getTime();
                  } else if (sortBy === 'submitted') {
                    const aSubmitted = getSubmissionForAssignment(a.id);
                    const bSubmitted = getSubmissionForAssignment(b.id);
                    if (aSubmitted && !bSubmitted) return -1;
                    if (!aSubmitted && bSubmitted) return 1;
                    return 0;
                  } else {
                    // courseOrder - keep original order
                    return 0;
                  }
                })
                .map((assignment: any) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    submission={getSubmissionForAssignment(assignment.id)}
                    userId={user?.id || ''}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
