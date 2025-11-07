import { z } from 'zod';

export const courseMetadataSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  slug: z.string().trim().min(1, 'Slug is required').max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must only contain lowercase letters, numbers, and hyphens'),
  summary: z.string().trim().max(1000, 'Summary must be less than 1000 characters').optional(),
  themeColor: z.string().trim().regex(/^\d+\s+\d+%\s+\d+%$/, 'Theme color must be in HSL format (e.g., "42 35% 88%")'),
  heroImage: z.string().url('Hero image must be a valid URL').optional().or(z.literal('')),
});

export const lessonSchema = z.object({
  title: z.string().trim().min(1, 'Lesson title is required').max(200),
  slug: z.string().trim().min(1, 'Lesson slug is required').max(100),
  contentMarkdown: z.string().optional(),
  estimatedMinutes: z.number().int().min(0).max(999),
  orderIndex: z.number().int().min(0),
});

export const sectionSchema = z.object({
  title: z.string().trim().min(1, 'Section title is required').max(200),
  orderIndex: z.number().int().min(0),
  lessons: z.array(lessonSchema).min(1, 'Each section must have at least one lesson'),
});

export const assignmentSchema = z.object({
  title: z.string().trim().min(1, 'Assignment title is required').max(200),
  description: z.string().optional(),
  dueAt: z.string().datetime().optional().or(z.literal('')),
  lessonId: z.string().uuid('Must be linked to a valid lesson').optional().or(z.literal('')),
  maxPoints: z.number().int().min(0).max(1000),
});

export const fullCourseSchema = z.object({
  metadata: courseMetadataSchema,
  sections: z.array(sectionSchema).min(1, 'Course must have at least one section'),
  assignments: z.array(assignmentSchema).optional(),
});

export type CourseMetadata = z.infer<typeof courseMetadataSchema>;
export type CourseLesson = z.infer<typeof lessonSchema>;
export type CourseSection = z.infer<typeof sectionSchema>;
export type CourseAssignment = z.infer<typeof assignmentSchema>;
export type FullCourse = z.infer<typeof fullCourseSchema>;
