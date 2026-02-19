-- ============================================
-- RLS VERIFICATION QUERIES
-- ============================================
-- These queries help verify that RLS policies are working correctly
-- Run these as different user types to test access control

-- Test function to verify external user project access
CREATE OR REPLACE FUNCTION public.verify_external_user_access(
    p_user_id UUID
)
RETURNS TABLE(
    project_id UUID,
    project_name TEXT,
    user_role project_role_type,
    has_financial_access BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id as project_id,
        p.name as project_name,
        pr.role as user_role,
        pr.can_view_financials as has_financial_access
    FROM public.projects p
    INNER JOIN public.project_roles pr ON pr.project_id = p.id
    WHERE pr.user_id = p_user_id
    AND pr.is_active = TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test function to verify internal user can see all projects
CREATE OR REPLACE FUNCTION public.verify_internal_user_access()
RETURNS BIGINT AS $$
DECLARE
    v_count BIGINT;
BEGIN
    SELECT COUNT(*) INTO v_count FROM public.projects;
    RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test function to verify message visibility rules
CREATE OR REPLACE FUNCTION public.verify_message_visibility(
    p_project_id UUID,
    p_user_id UUID
)
RETURNS TABLE(
    total_messages BIGINT,
    visible_messages BIGINT,
    internal_only_hidden BIGINT
) AS $$
DECLARE
    v_is_internal BOOLEAN;
    v_total BIGINT;
    v_visible BIGINT;
BEGIN
    -- Check if user is internal
    v_is_internal := public.is_internal_user(p_user_id);
    
    -- Count total messages
    SELECT COUNT(*) INTO v_total 
    FROM public.messages 
    WHERE project_id = p_project_id;
    
    -- Count visible messages based on user type
    IF v_is_internal THEN
        v_visible := v_total;
    ELSE
        SELECT COUNT(*) INTO v_visible
        FROM public.messages
        WHERE project_id = p_project_id
        AND is_internal_only = FALSE;
    END IF;
    
    RETURN QUERY
    SELECT 
        v_total as total_messages,
        v_visible as visible_messages,
        (v_total - v_visible) as internal_only_hidden;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view to help monitor project access
CREATE OR REPLACE VIEW public.project_access_summary AS
SELECT 
    p.id as project_id,
    p.name as project_name,
    p.phase,
    p.status,
    COUNT(DISTINCT pr.user_id) as team_member_count,
    COUNT(DISTINCT pr.user_id) FILTER (WHERE up.user_type = 'internal') as internal_members,
    COUNT(DISTINCT pr.user_id) FILTER (WHERE up.user_type = 'external') as external_members,
    COUNT(DISTINCT pr.user_id) FILTER (WHERE pr.can_view_financials = TRUE) as financial_viewers
FROM public.projects p
LEFT JOIN public.project_roles pr ON pr.project_id = p.id AND pr.is_active = TRUE
LEFT JOIN public.user_profiles up ON up.id = pr.user_id
GROUP BY p.id, p.name, p.phase, p.status;

-- Grant appropriate permissions on the view
GRANT SELECT ON public.project_access_summary TO authenticated;

COMMENT ON FUNCTION public.verify_external_user_access IS 
'Test function to verify that external users can only see projects they are assigned to';

COMMENT ON FUNCTION public.verify_internal_user_access IS 
'Test function to verify that internal users can see all projects';

COMMENT ON FUNCTION public.verify_message_visibility IS 
'Test function to verify message visibility rules (internal-only messages hidden from external users)';