-- Create ENUMs for supporting tables
CREATE TYPE document_type AS ENUM ('permit', 'plan', 'certificate', 'quote', 'report', 'other');
CREATE TYPE work_order_status AS ENUM ('draft', 'submitted', 'approved', 'in_progress', 'completed', 'cancelled');
CREATE TYPE notification_type AS ENUM (
    'task_assigned',
    'phase_changed',
    'doc_uploaded',
    'user_added',
    'user_removed',
    'system'
);
CREATE TYPE feedback_category AS ENUM ('general', 'task', 'document', 'communication');
CREATE TYPE action_type AS ENUM (
    'create',
    'update',
    'delete',
    'assign',
    'unassign',
    'upload',
    'download',
    'login',
    'logout',
    'permission_change'
);

-- DOCUMENTS table
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    uploaded_by UUID NOT NULL REFERENCES public.user_profiles(id),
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

-- Create indexes for documents
CREATE INDEX idx_documents_project ON public.documents(project_id);
CREATE INDEX idx_documents_task ON public.documents(task_id) WHERE task_id IS NOT NULL;
CREATE INDEX idx_documents_uploaded_by ON public.documents(uploaded_by);
CREATE INDEX idx_documents_type ON public.documents(document_type);
CREATE INDEX idx_documents_archived ON public.documents(is_archived);

-- WORK_ORDERS table (Maximo mock)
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

-- Create indexes for work_orders
CREATE INDEX idx_work_orders_project ON public.work_orders(project_id);
CREATE INDEX idx_work_orders_status ON public.work_orders(status);
CREATE INDEX idx_work_orders_maximo ON public.work_orders(maximo_wo_id) WHERE maximo_wo_id IS NOT NULL;
CREATE INDEX idx_work_orders_visible ON public.work_orders(is_visible_to_external) WHERE is_visible_to_external = TRUE;

-- MESSAGES table
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    sender_id UUID NOT NULL REFERENCES public.user_profiles(id),
    message_body TEXT NOT NULL,
    is_internal_only BOOLEAN DEFAULT FALSE,
    attachments JSONB DEFAULT '[]'::JSONB,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for messages
CREATE INDEX idx_messages_project ON public.messages(project_id);
CREATE INDEX idx_messages_task ON public.messages(task_id) WHERE task_id IS NOT NULL;
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_internal ON public.messages(is_internal_only);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);

-- NOTIFICATIONS table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for notifications
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_project ON public.notifications(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);

-- AUDIT_LOG table
CREATE TABLE public.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.user_profiles(id),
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

-- Create indexes for audit_log
CREATE INDEX idx_audit_log_user ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_project ON public.audit_log(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_audit_log_entity ON public.audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_action ON public.audit_log(action_type);
CREATE INDEX idx_audit_log_created ON public.audit_log(created_at DESC);

-- FEEDBACK table
CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.user_profiles(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    category feedback_category DEFAULT 'general',
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_by UUID REFERENCES public.user_profiles(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for feedback
CREATE INDEX idx_feedback_project ON public.feedback(project_id);
CREATE INDEX idx_feedback_user ON public.feedback(user_id);
CREATE INDEX idx_feedback_category ON public.feedback(category);
CREATE INDEX idx_feedback_unresolved ON public.feedback(is_resolved) WHERE is_resolved = FALSE;

-- Add update triggers for updated_at columns
CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON public.documents
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_work_orders_updated_at
    BEFORE UPDATE ON public.work_orders
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();