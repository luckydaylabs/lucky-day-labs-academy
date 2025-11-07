-- Add theme_color column to courses table
ALTER TABLE public.courses 
ADD COLUMN theme_color text DEFAULT '42 35% 88%';

-- Set default color for existing courses (off-white/cream)
UPDATE public.courses 
SET theme_color = '42 35% 88%'
WHERE theme_color IS NULL;

-- Make theme_color not null
ALTER TABLE public.courses 
ALTER COLUMN theme_color SET NOT NULL;

COMMENT ON COLUMN public.courses.theme_color IS 'HSL color values (e.g., "210 70% 55%") for course-specific theming';