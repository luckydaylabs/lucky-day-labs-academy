-- Fix function search path security issue
CREATE OR REPLACE FUNCTION public.slugify(text_input text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SECURITY DEFINER
SET search_path = 'public'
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