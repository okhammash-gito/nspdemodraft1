-- ============================================
-- NSP LCD Portal Database Schema
-- Version: 1.0.0
-- Created: February 2026
-- ============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- CUSTOM TYPES AND ENUMS
-- ============================================

-- Project types
CREATE TYPE project_type AS ENUM ('lcd', 'commercial', 'residential');

-- Project phases
CREATE TYPE project_phase AS ENUM (
    'initiation',
    'service_plan', 
    'design_scoping',
    'prep_construction',
    'construction',
    'final_billing'
);

-- Project and entity statuses
CREATE TYPE project_status AS ENUM ('active', 'on_hold', 'completed', 'cancelled', 'draft');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'blocked', 'complete');
CREATE TYPE work_order_status AS ENUM ('draft', 'submitted', 'approved', 'in_progress', 'completed', 'cancelled');

-- User and role types
CREATE TYPE user_type AS ENUM ('internal', 'external');
CREATE TYPE project_role AS ENUM (
    'project_owner',
    'project_contributor',
    'project_manager',
    'account_manager',
    'project_member',
    'viewer',
    'system_admin'
);

-- Document and notification types
CREATE TYPE document_type AS ENUM ('permit', 'plan', 'certificate', 'quote', 'report', 'other');
CREATE TYPE notification_type AS ENUM (
    'task_assigned',
    'phase_changed',
    'doc_uploaded',
    'user_added',
    'user_removed',
    'system'
);
CREATE TYPE notification_frequency AS ENUM ('instant', 'daily');

-- Feedback and action types
CREATE TYPE feedback_category AS ENUM ('general', 'task', 'document', 'communication');
CREATE TYPE action_type AS ENUM (
    'create',
    'update',
    'delete',
    'assign',
    'unassign',
    'upload',
    'download',
    'view',
    'login',
    'logout'
);
CREATE TYPE trigger_type AS ENUM ('manual', 'doc_upload', 'status_change');

-- ============================================
-- TABLE 1: NSP USER PROFILES (extends auth.users)
-- ============================================
CREATE TABLE public.nsp_user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type user_type NOT NULL DEFAULT 'external',
    company_name TEXT,
    phone TEXT,
    full_name TEXT,
    notification_preferences JSONB DEFAULT jsonb_build_object(
        'email', true,
        'sms', false,
        'frequency', 'instant'
    ),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_nsp_user_profiles_type ON public.nsp_user_profiles(user_type);
CREATE INDEX idx_nsp_user_profiles_company ON public.nsp_user_profiles(company_name);

-- ============================================
-- TABLE 2: PROJECTS
-- ============================================
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    project_type project_type NOT NULL,
    phase project_phase NOT NULL DEFAULT 'initiation',
    status project_status NOT NULL DEFAULT 'active',
    building_developer_name TEXT,
    created_date TIMESTAMPTZ DEFAULT NOW(),
    start_date DATE,
    target_completion_date DATE,
    assigned_pm_id UUID REFERENCES public.nsp_user_profiles(id),
    assigned_kam_id UUID REFERENCES public.nsp_user_profiles(id),
    maximo_project_id TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_projects_type ON public.projects(project_type);
CREATE INDEX idx_projects_phase ON public.projects(phase);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_pm ON public.projects(assigned_pm_id);
CREATE INDEX idx_projects_kam ON public.projects(assigned_kam_id);
CREATE INDEX idx_projects_maximo ON public.projects(maximo_project_id) WHERE maximo_project_id IS NOT NULL;

-- ============================================
-- TABLE 3: PROJECT ROLES
-- ============================================
CREATE TABLE public.project_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.nsp_user_profiles(id) ON DELETE CASCADE,
    role project_role NOT NULL,
    real_role_description TEXT,
    can_view_financials BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, user_id, role)
);

CREATE INDEX idx_project_roles_project ON public.project_roles(project_id);
CREATE INDEX idx_project_roles_user ON public.project_roles(user_id);
CREATE INDEX idx_project_roles_role ON public.project_roles(role);
CREATE INDEX idx_project_roles_active ON public.project_roles(is_active) WHERE is_active = TRUE;

-- ============================================
-- TABLE 4: TASKS
-- ============================================
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES public.nsp_user_profiles(id),
    created_by UUID NOT NULL REFERENCES public.nsp_user_profiles(id),
    due_date DATE,
    status task_status NOT NULL DEFAULT 'pending',
    blocked_by_task_id UUID REFERENCES public.tasks(id),
    trigger_type trigger_type DEFAULT 'manual',
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX idx_tasks_project ON public.tasks(project_id);
CREATE INDEX idx_tasks_assigned ON public.tasks(assigned_to);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_tasks_due_date ON public.tasks(due_date) WHERE due_date IS NOT NULL;
CREATE INDEX idx_tasks_blocked ON public.tasks(blocked_by_task_id) WHERE blocked_by_task_id IS NOT NULL;

-- ============================================
-- TABLE 5: DOCUMENTS
-- ============================================
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    uploaded_by UUID NOT NULL REFERENCES public.nsp_user_profiles(id),
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    version_number INTEGER DEFAULT 1,
    is_archived BOOLEAN DEFAULT FALSE,
    document_type document_type DEFAULT 'other',
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_documents_project ON public.documents(project_id);
CREATE INDEX idx_documents_task ON public.documents(task_id) WHERE task_id IS NOT NULL;
CREATE INDEX idx_documents_uploaded_by ON public.documents(uploaded_by);
CREATE INDEX idx_documents_type ON public.documents(document_type);
CREATE INDEX idx_documents_active ON public.documents(is_archived) WHERE is_archived = FALSE;

-- ============================================
-- TABLE 6: WORK ORDERS (Maximo mock)
-- ============================================
CREATE TABLE public.work_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    maximo_wo_id TEXT UNIQUE,
    description TEXT NOT NULL,
    status work_order_status DEFAULT 'draft',
    assigned_team TEXT,
    estimated_cost DECIMAL(12, 2),
    actual_cost DECIMAL(12, 2),
    is_visible_to_external BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_work_orders_project ON public.work_orders(project_id);
CREATE INDEX idx_work_orders_status ON public.work_orders(status);
CREATE INDEX idx_work_orders_maximo ON public.work_orders(maximo_wo_id) WHERE maximo_wo_id IS NOT NULL;
CREATE INDEX idx_work_orders_visible ON public.work_orders(is_visible_to_external) WHERE is_visible_to_external = TRUE;

-- ============================================
-- TABLE 7: MESSAGES
-- ============================================
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    sender_id UUID NOT NULL REFERENCES public.nsp_user_profiles(id),
    message_body TEXT NOT NULL,
    is_internal_only BOOLEAN DEFAULT FALSE,
    attachments JSONB DEFAULT '[]'::JSONB,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_project ON public.messages(project_id);
CREATE INDEX idx_messages_task ON public.messages(task_id) WHERE task_id IS NOT NULL;
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_internal ON public.messages(is_internal_only);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);

-- ============================================
-- TABLE 8: NOTIFICATIONS
-- ============================================
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.nsp_user_profiles(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_project ON public.notifications(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);

-- ============================================
-- TABLE 9: AUDIT LOG
-- ============================================
CREATE TABLE public.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.nsp_user_profiles(id),
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    action_type action_type NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    old_value JSONB,
    new_value JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON public.audit_log(user_id);
CREATE INDEX idx_audit_project ON public.audit_log(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_audit_entity ON public.audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_action ON public.audit_log(action_type);
CREATE INDEX idx_audit_created ON public.audit_log(created_at DESC);

-- ============================================
-- TABLE 10: FEEDBACK
-- ============================================
CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.nsp_user_profiles(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    category feedback_category DEFAULT 'general',
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_by UUID REFERENCES public.nsp_user_profiles(id),
    resolved_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_feedback_project ON public.feedback(project_id);
CREATE INDEX idx_feedback_user ON public.feedback(user_id);
CREATE INDEX idx_feedback_category ON public.feedback(category);
CREATE INDEX idx_feedback_unresolved ON public.feedback(is_resolved) WHERE is_resolved = FALSE;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.nsp_user_profiles (id, full_name)
    VALUES (
        NEW.id, 
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to auto-set completed_at when task completes
CREATE OR REPLACE FUNCTION handle_task_completion()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'complete' AND OLD.status != 'complete' THEN
        NEW.completed_at = NOW();
    ELSIF NEW.status != 'complete' AND OLD.status = 'complete' THEN
        NEW.completed_at = NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Update triggers for updated_at columns
CREATE TRIGGER update_nsp_user_profiles_updated_at BEFORE UPDATE ON public.nsp_user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_roles_updated_at BEFORE UPDATE ON public.project_roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON public.work_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- User creation trigger
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Task completion trigger
CREATE TRIGGER on_task_completion BEFORE UPDATE OF status ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION handle_task_completion();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.nsp_user_profiles ENABLE ROW LEVEL SECURITY;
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
CREATE OR REPLACE FUNCTION is_internal_user(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.nsp_user_profiles
        WHERE id = user_id AND user_type = 'internal'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper function to check project access
CREATE OR REPLACE FUNCTION has_project_access(user_id UUID, project_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Internal users can access all projects
    IF is_internal_user(user_id) THEN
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
-- USER PROFILES POLICIES
-- ============================================
CREATE POLICY "Users can view own profile" ON public.nsp_user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.nsp_user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Internal users can view all profiles" ON public.nsp_user_profiles
    FOR SELECT USING (is_internal_user(auth.uid()));

-- ============================================
-- PROJECTS POLICIES (CRITICAL)
-- ============================================
-- External users can ONLY see projects they have a role in
CREATE POLICY "Project access based on roles" ON public.projects
    FOR SELECT USING (
        is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles
            WHERE project_roles.project_id = projects.id
            AND project_roles.user_id = auth.uid()
            AND is_active = TRUE
        )
    );

CREATE POLICY "Internal users can create projects" ON public.projects
    FOR INSERT WITH CHECK (is_internal_user(auth.uid()));

CREATE POLICY "Project managers can update projects" ON public.projects
    FOR UPDATE USING (
        is_internal_user(auth.uid()) OR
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
-- PROJECT ROLES POLICIES
-- ============================================
CREATE POLICY "View roles for accessible projects" ON public.project_roles
    FOR SELECT USING (has_project_access(auth.uid(), project_id));

CREATE POLICY "Manage roles for owned projects" ON public.project_roles
    FOR ALL USING (
        is_internal_user(auth.uid()) OR
        EXISTS (
            SELECT 1 FROM public.project_roles pr
            WHERE pr.project_id = project_roles.project_id
            AND pr.user_id = auth.uid()
            AND pr.role IN ('project_owner', 'project_manager')
            AND pr.is_active = TRUE
        )
    );

-- ============================================
-- TASKS POLICIES
-- ============================================
CREATE POLICY "View tasks for accessible projects" ON public.tasks
    FOR SELECT USING (has_project_access(auth.uid(), project_id));

CREATE POLICY "Create tasks in accessible projects" ON public.tasks
    FOR INSERT WITH CHECK (
        has_project_access(auth.uid(), project_id) AND
        created_by = auth.uid()
    );

CREATE POLICY "Update assigned or created tasks" ON public.tasks
    FOR UPDATE USING (
        assigned_to = auth.uid() OR
        created_by = auth.uid() OR
        is_internal_user(auth.uid())
    );

-- ============================================
-- DOCUMENTS POLICIES
-- ============================================
CREATE POLICY "View documents for accessible projects" ON public.documents
    FOR SELECT USING (has_project_access(auth.uid(), project_id));

CREATE POLICY "Upload documents to accessible projects" ON public.documents
    FOR INSERT WITH CHECK (
        has_project_access(auth.uid(), project_id) AND
        uploaded_by = auth.uid()
    );

CREATE POLICY "Update own documents" ON public.documents
    FOR UPDATE USING (
        uploaded_by = auth.uid() OR
        is_internal_user(auth.uid())
    );

-- ============================================
-- WORK ORDERS POLICIES
-- ============================================
CREATE POLICY "View work orders based on visibility" ON public.work_orders
    FOR SELECT USING (
        is_internal_user(auth.uid()) OR
        (is_visible_to_external = TRUE AND has_project_access(auth.uid(), project_id))
    );

CREATE POLICY "Internal users manage work orders" ON public.work_orders
    FOR ALL USING (is_internal_user(auth.uid()));

-- ============================================
-- MESSAGES POLICIES
-- ============================================
CREATE POLICY "View appropriate messages" ON public.messages
    FOR SELECT USING (
        is_internal_user(auth.uid()) OR
        (is_internal_only = FALSE AND has_project_access(auth.uid(), project_id))
    );

CREATE POLICY "Send messages to accessible projects" ON public.messages
    FOR INSERT WITH CHECK (
        has_project_access(auth.uid(), project_id) AND
        sender_id = auth.uid() AND
        (is_internal_user(auth.uid()) OR is_internal_only = FALSE)
    );

CREATE POLICY "Edit own messages" ON public.messages
    FOR UPDATE USING (sender_id = auth.uid());

-- ============================================
-- NOTIFICATIONS POLICIES
-- ============================================
CREATE POLICY "View own notifications" ON public.notifications
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Update own notifications" ON public.notifications
    FOR UPDATE USING (user_id = auth.uid());

-- System can create notifications via service role
CREATE POLICY "System creates notifications" ON public.notifications
    FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- AUDIT LOG POLICIES
-- ============================================
CREATE POLICY "Internal users view audit logs" ON public.audit_log
    FOR SELECT USING (is_internal_user(auth.uid()));

-- Audit logs are insert-only via service role
CREATE POLICY "System creates audit logs" ON public.audit_log
    FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- FEEDBACK POLICIES
-- ============================================
CREATE POLICY "View feedback for accessible projects" ON public.feedback
    FOR SELECT USING (has_project_access(auth.uid(), project_id));

CREATE POLICY "Submit feedback for accessible projects" ON public.feedback
    FOR INSERT WITH CHECK (
        has_project_access(auth.uid(), project_id) AND
        user_id = auth.uid()
    );

CREATE POLICY "Internal users update feedback" ON public.feedback
    FOR UPDATE USING (is_internal_user(auth.uid()));

-- ============================================
-- GRANT PERMISSIONS
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;