import { useState } from 'react';
import { ChevronDown, Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInstructorCourses } from '@/hooks/useInstructorCourses';
import { useBuilder } from './BuilderContext';

export default function CourseSelector() {
  const { data: courses, isLoading } = useInstructorCourses();
  const { state, loadCourse, setCreateMode } = useBuilder();
  const [isOpen, setIsOpen] = useState(false);

  const currentCourse = courses?.find(c => c.id === state.currentCourseId);

  const handleSelectCourse = async (courseId: string) => {
    await loadCourse(courseId);
    setIsOpen(false);
  };

  const handleCreateNew = () => {
    setCreateMode();
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="min-w-[200px] justify-between bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        >
          <span className="truncate">
            {state.isEditMode && currentCourse 
              ? currentCourse.title 
              : 'New Course'}
          </span>
          <ChevronDown className="ml-2 h-4 w-4 opacity-50 flex-shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="start" 
        className="w-[300px] max-h-[400px] overflow-y-auto bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50"
      >
        <DropdownMenuItem 
          onClick={handleCreateNew}
          className="flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="font-medium">Create New Course</span>
        </DropdownMenuItem>
        
        {courses && courses.length > 0 && (
          <>
            <DropdownMenuSeparator />
            
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Your Courses
            </div>
            
            {courses.map((course) => (
              <DropdownMenuItem
                key={course.id}
                onClick={() => handleSelectCourse(course.id)}
                className="flex items-start gap-2 cursor-pointer py-2"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{course.title}</span>
                    {state.currentCourseId === course.id && (
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    )}
                  </div>
                  {course.summary && (
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {course.summary}
                    </p>
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </>
        )}
        
        {isLoading && (
          <div className="px-2 py-4 text-sm text-center text-muted-foreground">
            Loading courses...
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
