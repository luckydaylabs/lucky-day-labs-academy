import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GlassSurface from '@/components/GlassSurface';
import { cn } from '@/lib/utils';
import { CalendarEvent } from '@/pages/Calendar';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, addWeeks, startOfDay } from 'date-fns';

interface CalendarViewProps {
  view: 'month' | 'week';
  events: CalendarEvent[];
  enrolledCourses: any[];
  onEventClick: (event: CalendarEvent) => void;
  onPeriodChange?: (period: string) => void;
}

export default function CalendarView({ view, events, enrolledCourses, onEventClick, onPeriodChange }: CalendarViewProps) {
  console.log('📅 CalendarView render - total events:', events.length, events);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const weekViewRef = useRef<HTMLDivElement>(null);

  // Notify parent of period changes
  useEffect(() => {
    if (onPeriodChange) {
      const period = view === 'month' 
        ? format(currentDate, 'MMMM yyyy')
        : `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`;
      onPeriodChange(period);
    }
  }, [currentDate, view, weekOffset, onPeriodChange]);

  // Auto-scroll to 7AM when in week view
  useEffect(() => {
    if (weekViewRef.current && view === 'week') {
      // Scroll to 7AM (hour index 7, each hour is roughly 64px tall)
      weekViewRef.current.scrollTop = 7 * 65;
    }
  }, [view, currentDate]);

  const getCourseColor = (courseId: string) => {
    const course = enrolledCourses.find((e: any) => e.course.id === courseId);
    return course?.course.theme_color || '42 35% 88%';
  };

  const navigatePrev = () => {
    if (view === 'month') {
      setWeekOffset(prev => prev - 1);
    } else {
      setCurrentDate(addWeeks(currentDate, -1));
    }
  };

  const navigateNext = () => {
    if (view === 'month') {
      setWeekOffset(prev => prev + 1);
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setWeekOffset(0);
  };

  const getEventsForDay = (day: Date) => {
    const dayEvents = events.filter(event => {
      const eventStart = startOfDay(new Date(event.starts_at));
      const isMatch = isSameDay(eventStart, day);
      if (isMatch) {
        console.log('📅 Event matches day:', format(day, 'MMM d, yyyy'), event.title, event);
      }
      return isMatch;
    });
    console.log('📅 Events for', format(day, 'MMM d'), ':', dayEvents.length);
    return dayEvents;
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    
    // Calculate the starting day based on week offset
    const startDay = addWeeks(calendarStart, weekOffset);
    
    // Generate 3 weeks (21 days)
    const days = [];
    for (let i = 0; i < 21; i++) {
      days.push(addDays(startDay, i));
    }

    return (
      <div className="grid grid-cols-7 gap-px bg-border/50 rounded-2xl overflow-hidden">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName) => (
          <div
            key={dayName}
            className="bg-muted/30 backdrop-blur-sm p-3 text-center text-sm font-semibold text-foreground"
          >
            <span className="hidden sm:inline">{dayName}</span>
            <span className="sm:hidden">{dayName.charAt(0)}</span>
          </div>
        ))}

        {/* Calendar days */}
        {days.map((day, index) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, new Date());

          return (
            <GlassSurface
              key={index}
              opacity={isCurrentMonth ? 'light' : 'light'}
              className={cn(
                'min-h-40 sm:min-h-48 p-3 transition-all',
                !isCurrentMonth && 'opacity-40',
                isToday && 'ring-2 ring-[hsl(var(--course-primary-accent))] animate-pulse-slow'
              )}
              border={false}
              rounded="sm"
            >
              <div
                className={cn(
                  'text-sm font-semibold mb-2',
                  isToday && 'text-foreground',
                  !isCurrentMonth && 'text-muted-foreground',
                  isCurrentMonth && !isToday && 'text-foreground'
                )}
              >
                {format(day, 'd')}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <button
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className="w-full text-left px-2 py-1 rounded text-xs font-medium transition-all truncate hover:opacity-90 relative"
                    style={{ 
                      backgroundColor: `hsl(${getCourseColor(event.course_id)})`,
                      color: 'hsl(var(--foreground))'
                    }}
                  >
                    {event.isAssignment && <span className="mr-1">📝</span>}
                    {!event.isAssignment && format(new Date(event.starts_at), 'h:mm a')} {event.title}
                    {event.isAssignment && <span className="ml-1 text-[10px] opacity-75">Due</span>}
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground pl-2">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </GlassSurface>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    const hours = Array.from({ length: 24 }, (_, i) => i); // All hours 0-23

    return (
      <div ref={weekViewRef} className="overflow-auto rounded-2xl" style={{ maxHeight: '600px' }}>
        <GlassSurface opacity="light" className="min-w-[700px]">
          <div className="grid grid-cols-8 border-b border-border/30 sticky top-0 bg-background/95 backdrop-blur-sm z-10">
            <div className="p-3 text-sm font-semibold text-foreground">Time</div>
            {weekDays.map((day) => (
              <div
                key={day.toISOString()}
                className={cn(
                  'p-3 text-center text-sm font-semibold',
                  isSameDay(day, new Date()) && 'text-foreground'
                )}
              >
                <div className="hidden sm:block">{format(day, 'EEE')}</div>
                <div className="sm:hidden">{format(day, 'EEEEE')}</div>
                <div className="text-xs font-normal text-muted-foreground">
                  {format(day, 'MMM d')}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-8">
            {hours.map((hour) => (
              <div key={hour} className="contents">
                <div className="p-2 text-xs text-muted-foreground border-b border-border/20">
                  {format(new Date().setHours(hour, 0), 'h a')}
                </div>
                {weekDays.map((day) => {
                  const dayEvents = getEventsForDay(day).filter(event => {
                    const eventHour = new Date(event.starts_at).getHours();
                    return eventHour === hour;
                  });

                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      className="min-h-16 p-1 border-b border-border/20 hover:bg-[hsl(var(--course-primary-hover))] transition-colors"
                    >
                      {dayEvents.map((event) => (
                        <button
                          key={event.id}
                          onClick={() => onEventClick(event)}
                          className="w-full text-left px-2 py-1 rounded text-xs font-medium mb-1 transition-all hover:opacity-90"
                          style={{ 
                            backgroundColor: `hsl(${getCourseColor(event.course_id)})`,
                            color: 'hsl(var(--foreground))'
                          }}
                        >
                          <div className="font-semibold truncate">
                            {event.isAssignment && <span className="mr-1">📝</span>}
                            {event.title}
                          </div>
                          <div className="text-[10px] opacity-75">
                            {event.isAssignment 
                              ? `Due: ${format(new Date(event.starts_at), 'h:mm a')}`
                              : `${format(new Date(event.starts_at), 'h:mm a')} - ${format(new Date(event.ends_at), 'h:mm a')}`
                            }
                          </div>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </GlassSurface>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 flex-1 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 rounded-lg border bg-background/50 backdrop-blur-sm p-1">
          <Button variant="ghost" size="icon" onClick={navigatePrev} className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={goToToday} className="h-8">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={navigateNext} className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {view === 'month' ? renderMonthView() : renderWeekView()}
      </div>

      {/* Course Legend */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-foreground">Your Enrolled Courses</span>
        {enrolledCourses.map((enrollment: any) => (
          <div 
            key={enrollment.course.id} 
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:opacity-90 cursor-default"
            style={{ 
              backgroundColor: `hsl(${enrollment.course.theme_color})`,
              color: 'hsl(var(--foreground))'
            }}
          >
            {enrollment.course.title}
          </div>
        ))}
      </div>
    </div>
  );
}
