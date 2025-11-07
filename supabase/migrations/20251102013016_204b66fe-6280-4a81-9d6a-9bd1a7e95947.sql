-- Add RLS policies for user_roles table so users can read their own roles
-- and instructors/admins can read all roles

-- Allow users to read their own role
CREATE POLICY "Users can view their own role"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

-- Allow instructors to view all roles
CREATE POLICY "Instructors can view all roles"
ON public.user_roles
FOR SELECT
USING (has_role(auth.uid(), 'instructor'));

-- Allow support admins to view all roles
CREATE POLICY "Support admins can view all roles"
ON public.user_roles
FOR SELECT
USING (has_role(auth.uid(), 'support_admin'));