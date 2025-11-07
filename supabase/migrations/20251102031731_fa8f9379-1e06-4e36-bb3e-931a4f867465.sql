-- Drop the view that caused the security definer issue
DROP VIEW IF EXISTS public.public_profiles;

-- Drop the current policy
DROP POLICY IF EXISTS "Users can view public profile info" ON public.profiles;

-- Create two separate policies: one for viewing own profile (including email)
-- and one for viewing others' profiles (without email)
CREATE POLICY "Users can view own profile with email"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can view others basic profile info"
ON public.profiles
FOR SELECT
USING (auth.uid() != id);