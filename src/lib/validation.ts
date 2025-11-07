import { z } from 'zod';

/**
 * Validation schemas for instructor content updates
 * These enforce strict input validation to prevent injection attacks
 * and data integrity issues
 */

// Allowed fields for lesson updates - prevents arbitrary column updates
export const ALLOWED_LESSON_FIELDS = [
  'title',
  'content_markdown',
  'estimated_minutes',
  'video_url',
] as const;

export type AllowedLessonField = typeof ALLOWED_LESSON_FIELDS[number];

// Password validation schema with strong requirements
export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character');

// Email validation schema
export const emailSchema = z
  .string()
  .email('Invalid email address')
  .max(255, 'Email must be less than 255 characters');

// Full name validation schema
export const fullNameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Name must be less than 100 characters');

// Lesson field validation schemas
export const lessonValidationSchemas = {
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must be less than 200 characters'),
  
  content_markdown: z
    .string()
    .max(100000, 'Content must be less than 100KB'),
  
  estimated_minutes: z
    .number()
    .int('Estimated minutes must be a whole number')
    .min(0, 'Estimated minutes cannot be negative')
    .max(10000, 'Estimated minutes seems unreasonably high'),
  
  video_url: z
    .string()
    .url('Must be a valid URL')
    .max(2048, 'URL must be less than 2048 characters')
    .optional()
    .or(z.literal('')),
} as const;

/**
 * Validates a lesson field update
 * @param field - The field name to update
 * @param value - The value to validate
 * @returns Validated value or throws ZodError
 */
export function validateLessonField(field: string, value: any): any {
  // Check if field is allowed
  if (!ALLOWED_LESSON_FIELDS.includes(field as AllowedLessonField)) {
    throw new Error(`Invalid field: ${field}. Only specific fields can be updated.`);
  }

  const schema = lessonValidationSchemas[field as AllowedLessonField];
  return schema.parse(value);
}

/**
 * Validates signup form data
 */
export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  fullName: fullNameSchema,
});

/**
 * Validates signin form data
 */
export const signinSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

/**
 * Validates waitlist signup form data
 */
export const waitlistSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
});
