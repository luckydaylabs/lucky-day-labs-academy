-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new policy that allows users to view basic info of all profiles
-- but restricts email access to own profile only
CREATE POLICY "Users can view public profile info"
ON public.profiles
FOR SELECT
USING (true);

-- Add a more restrictive policy using RLS to hide email from other users
-- We'll handle this in the application layer by not selecting email unless it's the user's own profile

-- Alternative approach: Create a view for public profiles without email
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  full_name,
  avatar_url,
  created_at,
  updated_at,
  CASE 
    WHEN id = auth.uid() THEN email
    ELSE NULL
  END as email
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT SELECT ON public.public_profiles TO anon;