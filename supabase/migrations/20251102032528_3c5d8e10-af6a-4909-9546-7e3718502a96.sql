-- Fix Function Search Path Mutable security issue
-- Update the update_updated_at_column function to include search_path for security
-- Using CREATE OR REPLACE to avoid dropping triggers

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;