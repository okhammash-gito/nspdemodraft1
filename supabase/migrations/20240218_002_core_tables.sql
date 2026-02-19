-- Create ENUMs for project and task management
CREATE TYPE project_type AS ENUM ('lcd', 'commercial', 'residential');
CREATE TYPE project_phase AS ENUM (
    'initiation',
    'service_plan',
    'design_scoping',
    'prep_construction',
    'construction',
    'final_billing'
);
CREATE TYPE project_status AS ENUM ('active', 'on_hold', 'completed', 'cancelled');
CREATE TYPE project_role_type AS ENUM (
    'project_owner',
    'project_contributor',
    'project_manager',
    'account_manager',
    'project_member',
    'viewer',
    'system_admin'
);
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'blocked', 'complete');
CREATE TYPE task_trigger_type AS ENUM ('manual', 'doc_upload', 'status_change');

-- PROJECTS table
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
    assigned_pm_id UUID REFERENCES public.user_profiles(id),
    assigned_kam_id UUID REFERENCES public.user_profiles(id),
    maximo_project_id TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for projects
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_phase ON public.projects(phase);
CREATE INDEX idx_projects_type ON public.projects(project_type);
CREATE INDEX idx_projects_pm ON public.projects(assigned_pm_id);
CREATE INDEX idx_projects_kam ON public.projects(assigned_kam_id);
CREATE INDEX idx_projects_maximo ON public.projects(maximo_project_id) WHERE maximo_project_id IS NOT NULL;

-- PROJECT_ROLES table
CREATE TABLE public.project_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role project_role_type NOT NULL,
    real_role_description TEXT,
    can_view_financials BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, user_id, role)
);

-- Create indexes for project_roles
CREATE INDEX idx_project_roles_project ON public.project_roles(project_id);
CREATE INDEX idx_project_roles_user ON public.project_roles(user_id);
CREATE INDEX idx_project_roles_role ON public.project_roles(role);
CREATE INDEX idx_project_roles_active ON public.project_roles(is_active) WHERE is_active = TRUE;

-- TASKS table
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES public.user_profiles(id),
    created_by UUID NOT NULL REFERENCES public.user_profiles(id),
    due_date DATE,
    status task_status NOT NULL DEFAULT 'pending',
    blocked_by_task_id UUID REFERENCES public.tasks(id),
    trigger_type task_trigger_type DEFAULT 'manual',
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- Create indexes for tasks
CREATE INDEX idx_tasks_project ON public.tasks(project_id);
CREATE INDEX idx_tasks_assigned ON public.tasks(assigned_to);
CREATE INDEX idx_tasks_created_by ON public.tasks(created_by);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_tasks_due_date ON public.tasks(due_date) WHERE due_date IS NOT NULL;
CREATE INDEX idx_tasks_blocked_by ON public.tasks(blocked_by_task_id) WHERE blocked_by_task_id IS NOT NULL;

-- Add update triggers for updated_at columns
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_project_roles_updated_at
    BEFORE UPDATE ON public.project_roles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically set completed_at when task status changes to complete
CREATE OR REPLACE FUNCTION public.handle_task_completion()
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

CREATE TRIGGER on_task_status_change
    BEFORE UPDATE OF status ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.handle_task_completion();