-- Enable RLS on all tables
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is internal
CREATE OR REPLACE FUNCTION public.is_internal_user(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_profiles
        WHERE id = user_id AND user_type = 'internal'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper function to check if user has project access
CREATE OR REPLACE FUNCTION public.has_project_access(user_id UUID, project_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Internal users can access all projects
    IF public.is_internal_user(user_id) THEN
        RETURN TRUE;
    END IF;
    
    -- External users need a project_role entry
    RETURN EXISTS (
        SELECT 1 FROM public.project_roles
        WHERE project_roles.project_id = has_project_access.project_id
        AND project_roles.user_id = has_project_access.user_id
        AND is_active = TRUE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================
-- PROJECTS TABLE POLICIES
-- ============================================

-- CRITICAL POLICY: External users can ONLY SELECT projects where they have a role
CREATE POLICY "External users can only view projects they are assigned to" ON public.projects
    FOR SELECT USING (
        public.is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles
            WHERE project_roles.project_id = projects.id
            AND project_roles.user_id = auth.uid()
            AND is_active = TRUE
        )
    );

-- Internal users can insert projects
CREATE POLICY "Internal users can create projects" ON public.projects
    FOR INSERT WITH CHECK (public.is_internal_user(auth.uid()));

-- Internal users can update projects
CREATE POLICY "Internal users can update projects" ON public.projects
    FOR UPDATE USING (public.is_internal_user(auth.uid()));

-- Project managers can update their assigned projects
CREATE POLICY "Project managers can update assigned projects" ON public.projects
    FOR UPDATE USING (
        assigned_pm_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.project_roles
            WHERE project_roles.project_id = projects.id
            AND project_roles.user_id = auth.uid()
            AND project_roles.role IN ('project_manager', 'project_owner')
            AND is_active = TRUE
        )
    );

-- ============================================
-- PROJECT_ROLES TABLE POLICIES
-- ============================================

-- Users can view roles for projects they have access to
CREATE POLICY "Users can view project roles for accessible projects" ON public.project_roles
    FOR SELECT USING (public.has_project_access(auth.uid(), project_id));

-- Internal users and project owners can manage roles
CREATE POLICY "Authorized users can insert project roles" ON public.project_roles
    FOR INSERT WITH CHECK (
        public.is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles pr
            WHERE pr.project_id = project_roles.project_id
            AND pr.user_id = auth.uid()
            AND pr.role IN ('project_owner', 'project_manager')
            AND pr.is_active = TRUE
        )
    );

CREATE POLICY "Authorized users can update project roles" ON public.project_roles
    FOR UPDATE USING (
        public.is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles pr
            WHERE pr.project_id = project_roles.project_id
            AND pr.user_id = auth.uid()
            AND pr.role IN ('project_owner', 'project_manager')
            AND pr.is_active = TRUE
        )
    );

-- ============================================
-- TASKS TABLE POLICIES
-- ============================================

-- Users can view tasks for accessible projects
CREATE POLICY "Users can view tasks for accessible projects" ON public.tasks
    FOR SELECT USING (public.has_project_access(auth.uid(), project_id));

-- Users with appropriate roles can create tasks
CREATE POLICY "Authorized users can create tasks" ON public.tasks
    FOR INSERT WITH CHECK (
        public.is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles
            WHERE project_roles.project_id = tasks.project_id
            AND project_roles.user_id = auth.uid()
            AND project_roles.role NOT IN ('viewer')
            AND is_active = TRUE
        )
    );

-- Task assignees and creators can update tasks
CREATE POLICY "Task assignees and creators can update tasks" ON public.tasks
    FOR UPDATE USING (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        public.is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles
            WHERE project_roles.project_id = tasks.project_id
            AND project_roles.user_id = auth.uid()
            AND project_roles.role IN ('project_owner', 'project_manager')
            AND is_active = TRUE
        )
    );

-- ============================================
-- DOCUMENTS TABLE POLICIES
-- ============================================

-- Users can view documents for accessible projects
CREATE POLICY "Users can view documents for accessible projects" ON public.documents
    FOR SELECT USING (public.has_project_access(auth.uid(), project_id));

-- Users with appropriate roles can upload documents
CREATE POLICY "Authorized users can upload documents" ON public.documents
    FOR INSERT WITH CHECK (
        public.has_project_access(auth.uid(), project_id) AND
        uploaded_by = auth.uid()
    );

-- Document uploaders and internal users can update documents
CREATE POLICY "Document owners can update documents" ON public.documents
    FOR UPDATE USING (
        uploaded_by = auth.uid() OR
        public.is_internal_user(auth.uid())
    );

-- ============================================
-- WORK_ORDERS TABLE POLICIES
-- ============================================

-- Complex policy for work orders visibility
CREATE POLICY "Users can view appropriate work orders" ON public.work_orders
    FOR SELECT USING (
        -- Internal users can see all work orders
        public.is_internal_user(auth.uid()) OR
        -- External users can only see visible work orders for their projects
        (is_visible_to_external = TRUE AND public.has_project_access(auth.uid(), project_id))
    );

-- Only internal users can manage work orders
CREATE POLICY "Internal users can insert work orders" ON public.work_orders
    FOR INSERT WITH CHECK (public.is_internal_user(auth.uid()));

CREATE POLICY "Internal users can update work orders" ON public.work_orders
    FOR UPDATE USING (public.is_internal_user(auth.uid()));

-- ============================================
-- MESSAGES TABLE POLICIES
-- ============================================

-- Complex policy for message visibility
CREATE POLICY "Users can view appropriate messages" ON public.messages
    FOR SELECT USING (
        -- Internal users can see all messages
        public.is_internal_user(auth.uid()) OR
        -- External users cannot see internal-only messages
        (is_internal_only = FALSE AND public.has_project_access(auth.uid(), project_id))
    );

-- Users can send messages to accessible projects
CREATE POLICY "Users can send messages" ON public.messages
    FOR INSERT WITH CHECK (
        public.has_project_access(auth.uid(), project_id) AND
        sender_id = auth.uid() AND
        -- External users cannot send internal-only messages
        (public.is_internal_user(auth.uid()) OR is_internal_only = FALSE)
    );

-- Message senders can edit their own messages
CREATE POLICY "Users can edit own messages" ON public.messages
    FOR UPDATE USING (sender_id = auth.uid());

-- ============================================
-- NOTIFICATIONS TABLE POLICIES
-- ============================================

-- Users can only view their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
    FOR SELECT USING (user_id = auth.uid());

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON public.notifications
    FOR UPDATE USING (user_id = auth.uid());

-- System can create notifications (via service role)
CREATE POLICY "System can create notifications" ON public.notifications
    FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- AUDIT_LOG TABLE POLICIES
-- ============================================

-- Only internal users can view audit logs
CREATE POLICY "Internal users can view audit logs" ON public.audit_log
    FOR SELECT USING (public.is_internal_user(auth.uid()));

-- Audit logs are insert-only via service role
CREATE POLICY "System can insert audit logs" ON public.audit_log
    FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- FEEDBACK TABLE POLICIES
-- ============================================

-- Users can view feedback for accessible projects
CREATE POLICY "Users can view feedback for accessible projects" ON public.feedback
    FOR SELECT USING (public.has_project_access(auth.uid(), project_id));

-- Users can submit feedback for accessible projects
CREATE POLICY "Users can submit feedback" ON public.feedback
    FOR INSERT WITH CHECK (
        public.has_project_access(auth.uid(), project_id) AND
        user_id = auth.uid()
    );

-- Internal users can update feedback (resolve it)
CREATE POLICY "Internal users can update feedback" ON public.feedback
    FOR UPDATE USING (public.is_internal_user(auth.uid()));