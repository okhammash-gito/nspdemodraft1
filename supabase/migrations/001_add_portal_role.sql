-- Add portal_role field to nsp_user_profiles table
-- This represents a user's primary system role, separate from project-specific roles

ALTER TABLE public.nsp_user_profiles 
ADD COLUMN portal_role project_role;

-- Add index for portal_role
CREATE INDEX idx_nsp_user_profiles_portal_role ON public.nsp_user_profiles(portal_role);

-- Add some example data for testing
-- Note: Replace these UUIDs with actual user IDs from your auth.users table when testing

-- Update existing demo user with project manager role
-- UPDATE public.nsp_user_profiles 
-- SET portal_role = 'project_manager', user_type = 'internal'
-- WHERE email = 'project.manager@nspdemo.com';

-- Add real_role_description field to provide user-friendly role names
ALTER TABLE public.nsp_user_profiles 
ADD COLUMN real_role_description TEXT;

-- Update the handle_new_user function to set a default portal_role for external users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.nsp_user_profiles (id, full_name, portal_role, user_type)
    VALUES (
        NEW.id, 
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        'project_owner', -- Default for external users
        'external'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;