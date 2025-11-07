-- Add slug column to lessons table
ALTER TABLE public.lessons 
ADD COLUMN slug text;

-- Create function to generate URL-safe slugs
CREATE OR REPLACE FUNCTION public.slugify(text_input text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  slug text;
BEGIN
  -- Convert to lowercase
  slug := lower(text_input);
  
  -- Replace spaces and special chars with hyphens
  slug := regexp_replace(slug, '[^a-z0-9]+', '-', 'g');
  
  -- Remove leading/trailing hyphens
  slug := trim(both '-' from slug);
  
  -- Limit length to 100 chars
  slug := substring(slug from 1 for 100);
  
  RETURN slug;
END;
$$;

-- Generate slugs for existing lessons
UPDATE public.lessons 
SET slug = slugify(title) || '-' || substring(id::text from 1 for 8)
WHERE slug IS NULL;

-- Make slug not null and add unique constraint
ALTER TABLE public.lessons 
ALTER COLUMN slug SET NOT NULL;

CREATE UNIQUE INDEX lessons_module_id_slug_key 
ON public.lessons(module_id, slug);

-- Add last_accessed_at to enrollments for course switching
ALTER TABLE public.enrollments
ADD COLUMN last_accessed_at timestamp with time zone DEFAULT now();

-- Create index for faster queries
CREATE INDEX enrollments_user_id_last_accessed_idx 
ON public.enrollments(user_id, last_accessed_at DESC);

-- Add thumbnail_url to courses (using hero_image as alias)
COMMENT ON COLUMN public.courses.hero_image IS 'Course thumbnail/hero image URL';

-- Create function to get user's most recent course
CREATE OR REPLACE FUNCTION public.get_user_recent_course(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT course_id
  FROM public.enrollments
  WHERE user_id = _user_id
  AND status = 'active'
  ORDER BY last_accessed_at DESC NULLS LAST
  LIMIT 1
$function$;

-- Create function to update last accessed
CREATE OR REPLACE FUNCTION public.update_course_access(_user_id uuid, _course_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.enrollments
  SET last_accessed_at = now()
  WHERE user_id = _user_id AND course_id = _course_id;
END;
$function$;

-- Add RLS policy for updating last_accessed_at
CREATE POLICY "Users can update own enrollment access time"
ON public.enrollments
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);