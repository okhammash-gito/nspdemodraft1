-- Add portal_role data for the demo user that was mentioned in previous conversations
-- This assumes the user exists from previous setup

-- Update the project manager demo user
UPDATE public.nsp_user_profiles 
SET 
  portal_role = 'project_manager',
  user_type = 'internal',
  real_role_description = 'LCD Project Manager'
WHERE email = 'project.manager@nspdemo.com';

-- If the above doesn't work, try updating by looking for the email pattern
UPDATE public.nsp_user_profiles 
SET 
  portal_role = 'project_manager',
  user_type = 'internal',
  real_role_description = 'LCD Project Manager'
WHERE full_name ILIKE '%project%manager%' 
   OR id IN (
     SELECT u.id FROM auth.users u 
     WHERE u.email = 'project.manager@nspdemo.com'
   );

-- Add some additional demo users if they exist
UPDATE public.nsp_user_profiles 
SET 
  portal_role = 'account_manager',
  user_type = 'internal',
  real_role_description = 'Key Account Manager'
WHERE full_name ILIKE '%account%manager%'
   OR id IN (
     SELECT u.id FROM auth.users u 
     WHERE u.email LIKE '%account%manager%'
   );

UPDATE public.nsp_user_profiles 
SET 
  portal_role = 'project_owner',
  user_type = 'external',
  real_role_description = 'Building Developer'
WHERE user_type = 'external' 
  AND (portal_role IS NULL OR portal_role = 'project_owner');

-- Check the results
-- SELECT id, email, full_name, user_type, portal_role, real_role_description 
-- FROM public.nsp_user_profiles;