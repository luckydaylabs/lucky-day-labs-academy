import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import CalendarView from '@/components/Calendar/CalendarView';
import EventDialog from '@/components/Calendar/EventDialog';
import { Button } from '@/components/ui/button';
import { Plus, Calendar as CalendarIcon, Grid3x3 } from 'lucide-react';
import { useEnrolledCourses } from '@/hooks/useCourseData';
import { cn } from '@/lib/utils';

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  type: 'class' | 'deadline' | 'office_hours' | 'assignment';
  course_id: string;
  linked_assignment_id: string | null;
  isAssignment?: boolean;
}

export default function Calendar() {
  const { user, userRole } = useAuth();
  const { data: enrolledCourses, isLoading: coursesLoading } = useEnrolledCourses();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [view, setView] = useState<'month' | 'week'>('month');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPeriod, setCurrentPeriod] = useState<string>('');

  const canEdit = userRole === 'instructor' || userRole === 'support_admin';

  useEffect(() => {
    if (enrolledCourses && enrolledCourses.length > 0) {
      fetchEvents();
    }
  }, [enrolledCourses]);

  const fetchEvents = async () => {
    try {
      const courseIds = enrolledCourses?.map((e: any) => e.course.id) || [];
      console.log('📅 Fetching events for courses:', courseIds);
      
      // Fetch regular events
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .in('course_id', courseIds)
        .order('starts_at', { ascending: true });

      if (eventsError) throw eventsError;
      
      // Fetch assignments with course info via lessons and modules
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('assignments')
        .select(`
          *,
          lesson:lessons (
            id,
            module:modules (
              id,
              course_id
            )
          )
        `)
        .not('due_at', 'is', null);

      if (assignmentsError) throw assignmentsError;

      // Filter assignments for enrolled courses and convert to calendar events
      const assignmentEvents: CalendarEvent[] = assignmentsData
        ?.filter((assignment: any) => {
          const courseId = assignment.lesson?.module?.course_id;
          return courseIds.includes(courseId);
        })
        .map((assignment: any) => ({
          id: assignment.id,
          title: assignment.title,
          description: assignment.description_md,
          starts_at: assignment.due_at!,
          ends_at: assignment.due_at!,
          type: 'assignment' as const,
          course_id: assignment.lesson?.module?.course_id,
          linked_assignment_id: assignment.id,
          isAssignment: true,
        })) || [];

      // Combine events and assignments
      const allEvents = [...(eventsData || []), ...assignmentEvents];
      console.log('📅 Events fetched:', eventsData?.length || 0, 'events', assignmentEvents.length, 'assignments');
      setEvents(allEvents);
    } catch (error: any) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    }
  };

  const handleCreateEvent = async (eventData: Partial<CalendarEvent>) => {
    try {
      // Don't allow creating assignment type events through this dialog
      if (eventData.type === 'assignment') {
        toast.error('Assignments must be created through lessons');
        return;
      }

      const { error } = await supabase.from('events').insert([{
        title: eventData.title!,
        description: eventData.description,
        starts_at: eventData.starts_at!,
        ends_at: eventData.ends_at!,
        type: eventData.type as 'class' | 'deadline' | 'office_hours',
        course_id: eventData.course_id!,
      }]);

      if (error) throw error;
      toast.success('Event created');
      fetchEvents();
      setIsDialogOpen(false);
    } catch (error: any) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    }
  };

  const handleUpdateEvent = async (id: string, eventData: Partial<CalendarEvent>) => {
    try {
      // Don't allow updating assignments through this dialog
      if (selectedEvent?.isAssignment) {
        toast.error('Assignments must be edited through lessons');
        return;
      }

      const updateData: any = {
        title: eventData.title,
        description: eventData.description,
        starts_at: eventData.starts_at,
        ends_at: eventData.ends_at,
        course_id: eventData.course_id,
      };

      if (eventData.type && eventData.type !== 'assignment') {
        updateData.type = eventData.type;
      }

      const { error } = await supabase
        .from('events')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      toast.success('Event updated');
      fetchEvents();
      setIsDialogOpen(false);
      setSelectedEvent(null);
    } catch (error: any) {
      console.error('Error updating event:', error);
      toast.error('Failed to update event');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      // Don't allow deleting assignments through this dialog
      if (selectedEvent?.isAssignment) {
        toast.error('Assignments must be deleted through lessons');
        return;
      }

      const { error } = await supabase.from('events').delete().eq('id', id);

      if (error) throw error;
      toast.success('Event deleted');
      fetchEvents();
      setIsDialogOpen(false);
      setSelectedEvent(null);
    } catch (error: any) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  if (coursesLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading calendar...</p>
      </div>
    );
  }

  if (!enrolledCourses || enrolledCourses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <CalendarIcon className="h-16 w-16 text-muted-foreground" />
        <p className="text-lg text-muted-foreground">No enrolled courses found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl font-bold text-foreground">
            My Calendar{currentPeriod && `: ${currentPeriod}`}
          </h2>
          <p className="text-lg text-foreground mt-1">All events from your enrolled courses</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border bg-background/50 backdrop-blur-sm p-1">
            <Button
              variant={view === 'month' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('month')}
              className={cn(
                "h-8",
                view === 'month' && "bg-[hsl(var(--course-primary-solid))] text-foreground hover:bg-[hsl(var(--course-primary-solid))]/90"
              )}
            >
              <CalendarIcon className="h-4 w-4" />
              <span className="ml-1 hidden sm:inline">Month</span>
            </Button>
            <Button
              variant={view === 'week' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('week')}
              className={cn(
                "h-8",
                view === 'week' && "bg-[hsl(var(--course-primary))] text-foreground hover:bg-[hsl(var(--course-primary))]/90"
              )}
            >
              <Grid3x3 className="h-4 w-4" />
              <span className="ml-1 hidden sm:inline">Week</span>
            </Button>
          </div>

          {canEdit && (
            <Button
              size="icon"
              onClick={() => {
                setIsCreating(true);
                setSelectedEvent(null);
                setIsDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <CalendarView
        view={view}
        events={events}
        enrolledCourses={enrolledCourses || []}
        onEventClick={(event) => {
          console.log('📅 Event clicked:', event);
          setSelectedEvent(event);
          setIsCreating(false);
          setIsDialogOpen(true);
        }}
        onPeriodChange={setCurrentPeriod}
      />

      

      {canEdit && (
        <EventDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          event={selectedEvent}
          isCreating={isCreating}
          onSave={(data) => {
            if (isCreating) {
              handleCreateEvent(data);
            } else if (selectedEvent) {
              handleUpdateEvent(selectedEvent.id, data);
            }
          }}
          onDelete={() => selectedEvent && handleDeleteEvent(selectedEvent.id)}
        />
      )}
    </div>
  );
}
