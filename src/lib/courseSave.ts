import { supabase } from '@/integrations/supabase/client';
import { BuilderState } from '@/components/CourseBuilder/BuilderContext';

interface SaveResult {
  success: boolean;
  courseId?: string;
  error?: string;
}

export async function saveCourse(state: BuilderState, userId: string): Promise<SaveResult> {
  try {
    const { metadata, sections, assignments, currentCourseId, isEditMode } = state;

    // Step 1: Upsert course metadata
    const courseData = {
      title: metadata.title,
      slug: metadata.slug,
      summary: metadata.summary || null,
      theme_color: metadata.themeColor,
      hero_image: metadata.heroImage || null,
      published: false,
    };

    let courseId = currentCourseId;

    if (isEditMode && currentCourseId) {
      // Update existing course
      const { error: courseError } = await supabase
        .from('courses')
        .update(courseData)
        .eq('id', currentCourseId);

      if (courseError) throw courseError;
    } else {
      // Create new course
      const { data: newCourse, error: courseError } = await supabase
        .from('courses')
        .insert(courseData)
        .select('id')
        .single();

      if (courseError) throw courseError;
      if (!newCourse) throw new Error('Failed to create course');
      
      courseId = newCourse.id;

      // Assign current user as instructor
      const { error: instructorError } = await supabase
        .from('course_instructors')
        .insert({
          course_id: courseId,
          user_id: userId,
        });

      if (instructorError) throw instructorError;
    }

    if (!courseId) throw new Error('Course ID not found');

    // Step 2: Manage sections (modules) and lessons
    const sectionIdMap = new Map<string, string>(); // temp ID -> real ID

    // Get existing modules to determine what to delete
    if (isEditMode) {
      const { data: existingModules } = await supabase
        .from('modules')
        .select('id')
        .eq('course_id', courseId);

      const currentSectionIds = sections
        .filter(s => !s.id.startsWith('temp-'))
        .map(s => s.id);

      const modulesToDelete = (existingModules || [])
        .filter(m => !currentSectionIds.includes(m.id))
        .map(m => m.id);

      if (modulesToDelete.length > 0) {
        await supabase.from('modules').delete().in('id', modulesToDelete);
      }
    }

    // Upsert sections
    for (const section of sections) {
      const moduleData = {
        course_id: courseId,
        title: section.title,
        order_index: section.orderIndex,
      };

      if (section.id.startsWith('temp-')) {
        // Insert new module
        const { data: newModule, error: moduleError } = await supabase
          .from('modules')
          .insert(moduleData)
          .select('id')
          .single();

        if (moduleError) throw moduleError;
        if (!newModule) throw new Error('Failed to create module');
        
        sectionIdMap.set(section.id, newModule.id);
      } else {
        // Update existing module
        const { error: moduleError } = await supabase
          .from('modules')
          .update(moduleData)
          .eq('id', section.id);

        if (moduleError) throw moduleError;
        sectionIdMap.set(section.id, section.id);
      }
    }

    // Step 3: Manage lessons
    const lessonIdMap = new Map<string, string>(); // temp ID -> real ID

    for (const section of sections) {
      const realModuleId = sectionIdMap.get(section.id);
      if (!realModuleId) continue;

      // Get existing lessons to determine what to delete
      if (isEditMode && !section.id.startsWith('temp-')) {
        const { data: existingLessons } = await supabase
          .from('lessons')
          .select('id')
          .eq('module_id', realModuleId);

        const currentLessonIds = section.lessons
          .filter(l => !l.id.startsWith('temp-'))
          .map(l => l.id);

        const lessonsToDelete = (existingLessons || [])
          .filter(l => !currentLessonIds.includes(l.id))
          .map(l => l.id);

        if (lessonsToDelete.length > 0) {
          await supabase.from('lessons').delete().in('id', lessonsToDelete);
        }
      }

      // Upsert lessons
      for (const lesson of section.lessons) {
        const lessonData = {
          module_id: realModuleId,
          title: lesson.title,
          slug: lesson.slug,
          content_markdown: lesson.contentMarkdown || null,
          estimated_minutes: lesson.estimatedMinutes,
          order_index: lesson.orderIndex,
        };

        if (lesson.id.startsWith('temp-')) {
          // Insert new lesson
          const { data: newLesson, error: lessonError } = await supabase
            .from('lessons')
            .insert(lessonData)
            .select('id')
            .single();

          if (lessonError) throw lessonError;
          if (!newLesson) throw new Error('Failed to create lesson');
          
          lessonIdMap.set(lesson.id, newLesson.id);
        } else {
          // Update existing lesson
          const { error: lessonError } = await supabase
            .from('lessons')
            .update(lessonData)
            .eq('id', lesson.id);

          if (lessonError) throw lessonError;
          lessonIdMap.set(lesson.id, lesson.id);
        }
      }
    }

    // Step 4: Manage assignments
    if (assignments && assignments.length > 0) {
      // Get existing assignments to determine what to delete
      if (isEditMode) {
        const { data: existingAssignments } = await supabase
          .from('assignments')
          .select('id, lesson_id, lessons!inner(module_id, modules!inner(course_id))')
          .eq('lessons.modules.course_id', courseId);

        const currentAssignmentIds = assignments
          .filter(a => !a.id.startsWith('temp-'))
          .map(a => a.id);

        const assignmentsToDelete = (existingAssignments || [])
          .filter(a => !currentAssignmentIds.includes(a.id))
          .map(a => a.id);

        if (assignmentsToDelete.length > 0) {
          await supabase.from('assignments').delete().in('id', assignmentsToDelete);
        }
      }

      // Upsert assignments
      for (const assignment of assignments) {
        // Map lesson ID if it was a temp ID
        const realLessonId = lessonIdMap.get(assignment.lessonId) || assignment.lessonId;

        const assignmentData = {
          title: assignment.title,
          description_md: assignment.description || null,
          due_at: assignment.dueAt ? assignment.dueAt : null,
          lesson_id: realLessonId,
          points: assignment.maxPoints,
          type: 'project' as const, // Default to project type
        };

        if (assignment.id.startsWith('temp-')) {
          // Insert new assignment
          const { error: assignmentError } = await supabase
            .from('assignments')
            .insert(assignmentData);

          if (assignmentError) throw assignmentError;
        } else {
          // Update existing assignment
          const { error: assignmentError } = await supabase
            .from('assignments')
            .update(assignmentData)
            .eq('id', assignment.id);

          if (assignmentError) throw assignmentError;
        }
      }
    }

    return { success: true, courseId };
  } catch (error: any) {
    console.error('Error saving course:', error);
    return { success: false, error: error.message || 'Unknown error occurred' };
  }
}
