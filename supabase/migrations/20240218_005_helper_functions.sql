-- ============================================
-- HELPER FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION public.create_audit_log(
    p_action_type action_type,
    p_entity_type TEXT,
    p_entity_id UUID,
    p_old_value JSONB DEFAULT NULL,
    p_new_value JSONB DEFAULT NULL,
    p_project_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_audit_id UUID;
BEGIN
    INSERT INTO public.audit_log (
        user_id,
        project_id,
        action_type,
        entity_type,
        entity_id,
        old_value,
        new_value
    ) VALUES (
        auth.uid(),
        p_project_id,
        p_action_type,
        p_entity_type,
        p_entity_id,
        p_old_value,
        p_new_value
    ) RETURNING id INTO v_audit_id;
    
    RETURN v_audit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create notifications
CREATE OR REPLACE FUNCTION public.create_notification(
    p_user_id UUID,
    p_type notification_type,
    p_title TEXT,
    p_body TEXT DEFAULT NULL,
    p_project_id UUID DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID AS $$
DECLARE
    v_notification_id UUID;
BEGIN
    INSERT INTO public.notifications (
        user_id,
        project_id,
        type,
        title,
        body,
        metadata
    ) VALUES (
        p_user_id,
        p_project_id,
        p_type,
        p_title,
        p_body,
        p_metadata
    ) RETURNING id INTO v_notification_id;
    
    RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to notify when a task is assigned
CREATE OR REPLACE FUNCTION public.notify_task_assignment()
RETURNS TRIGGER AS $$
BEGIN
    -- Only notify on new assignment or reassignment
    IF NEW.assigned_to IS NOT NULL AND (OLD.assigned_to IS NULL OR OLD.assigned_to != NEW.assigned_to) THEN
        PERFORM public.create_notification(
            NEW.assigned_to,
            'task_assigned',
            'New task assigned to you',
            'Task: ' || NEW.title,
            NEW.project_id,
            jsonb_build_object('task_id', NEW.id)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_task_assignment
    AFTER INSERT OR UPDATE OF assigned_to ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.notify_task_assignment();

-- Trigger to notify when project phase changes
CREATE OR REPLACE FUNCTION public.notify_phase_change()
RETURNS TRIGGER AS $$
DECLARE
    v_user_record RECORD;
BEGIN
    IF NEW.phase != OLD.phase THEN
        -- Notify all project members
        FOR v_user_record IN 
            SELECT user_id FROM public.project_roles
            WHERE project_id = NEW.id AND is_active = TRUE
        LOOP
            PERFORM public.create_notification(
                v_user_record.user_id,
                'phase_changed',
                'Project phase updated',
                'Project ' || NEW.name || ' moved to ' || NEW.phase::TEXT,
                NEW.id,
                jsonb_build_object(
                    'old_phase', OLD.phase::TEXT,
                    'new_phase', NEW.phase::TEXT
                )
            );
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_project_phase_change
    AFTER UPDATE OF phase ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.notify_phase_change();

-- Trigger to notify when a document is uploaded
CREATE OR REPLACE FUNCTION public.notify_document_upload()
RETURNS TRIGGER AS $$
DECLARE
    v_user_record RECORD;
    v_uploader_name TEXT;
BEGIN
    -- Get uploader name
    SELECT full_name INTO v_uploader_name
    FROM public.user_profiles
    WHERE id = NEW.uploaded_by;
    
    -- Notify project members (except uploader)
    FOR v_user_record IN 
        SELECT user_id FROM public.project_roles
        WHERE project_id = NEW.project_id 
        AND is_active = TRUE
        AND user_id != NEW.uploaded_by
    LOOP
        PERFORM public.create_notification(
            v_user_record.user_id,
            'doc_uploaded',
            'New document uploaded',
            COALESCE(v_uploader_name, 'A team member') || ' uploaded: ' || NEW.file_name,
            NEW.project_id,
            jsonb_build_object(
                'document_id', NEW.id,
                'document_type', NEW.document_type::TEXT
            )
        );
    END LOOP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_document_upload
    AFTER INSERT ON public.documents
    FOR EACH ROW EXECUTE FUNCTION public.notify_document_upload();

-- Trigger to audit project role changes
CREATE OR REPLACE FUNCTION public.audit_project_role_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public.create_audit_log(
            'create',
            'project_roles',
            NEW.id,
            NULL,
            row_to_json(NEW)::JSONB,
            NEW.project_id
        );
    ELSIF TG_OP = 'UPDATE' THEN
        PERFORM public.create_audit_log(
            'update',
            'project_roles',
            NEW.id,
            row_to_json(OLD)::JSONB,
            row_to_json(NEW)::JSONB,
            NEW.project_id
        );
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM public.create_audit_log(
            'delete',
            'project_roles',
            OLD.id,
            row_to_json(OLD)::JSONB,
            NULL,
            OLD.project_id
        );
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER audit_project_roles
    AFTER INSERT OR UPDATE OR DELETE ON public.project_roles
    FOR EACH ROW EXECUTE FUNCTION public.audit_project_role_change();

-- Function to get project statistics
CREATE OR REPLACE FUNCTION public.get_project_stats(p_project_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total_tasks', COUNT(DISTINCT t.id),
        'completed_tasks', COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'complete'),
        'pending_tasks', COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'pending'),
        'blocked_tasks', COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'blocked'),
        'total_documents', COUNT(DISTINCT d.id),
        'total_messages', COUNT(DISTINCT m.id),
        'team_members', COUNT(DISTINCT pr.user_id)
    ) INTO v_stats
    FROM public.projects p
    LEFT JOIN public.tasks t ON t.project_id = p.id
    LEFT JOIN public.documents d ON d.project_id = p.id AND NOT d.is_archived
    LEFT JOIN public.messages m ON m.project_id = p.id
    LEFT JOIN public.project_roles pr ON pr.project_id = p.id AND pr.is_active = TRUE
    WHERE p.id = p_project_id;
    
    RETURN v_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Function to check if user can view project financials
CREATE OR REPLACE FUNCTION public.can_view_financials(p_user_id UUID, p_project_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Internal users can always view financials
    IF public.is_internal_user(p_user_id) THEN
        RETURN TRUE;
    END IF;
    
    -- Check if user has financial permission in project_roles
    RETURN EXISTS (
        SELECT 1 FROM public.project_roles
        WHERE project_id = p_project_id
        AND user_id = p_user_id
        AND can_view_financials = TRUE
        AND is_active = TRUE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Create indexes for better query performance
CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, created_at DESC) 
    WHERE is_read = FALSE;
CREATE INDEX idx_tasks_project_status ON public.tasks(project_id, status);
CREATE INDEX idx_documents_project_active ON public.documents(project_id, created_at DESC) 
    WHERE is_archived = FALSE;
CREATE INDEX idx_messages_project_recent ON public.messages(project_id, created_at DESC);
CREATE INDEX idx_project_roles_user_active ON public.project_roles(user_id, project_id) 
    WHERE is_active = TRUE;