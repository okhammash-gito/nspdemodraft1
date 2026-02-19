-- Create comprehensive audit log system
-- This tracks all significant actions in the portal for compliance and monitoring

-- Create audit action types enum
CREATE TYPE audit_action_type AS ENUM (
  -- User actions
  'user_registered',
  'user_login',
  'user_role_changed',
  'user_deactivated',
  
  -- Project actions
  'project_created',
  'project_phase_changed',
  'project_status_changed',
  
  -- Task actions
  'task_created',
  'task_assigned',
  'task_completed',
  
  -- Document actions
  'document_uploaded',
  'document_version_created',
  'document_archived',
  
  -- Message actions
  'message_sent',
  
  -- Project membership actions
  'user_added_to_project',
  'user_removed_from_project'
);

-- Create audit entity types enum
CREATE TYPE audit_entity_type AS ENUM (
  'user',
  'project',
  'task',
  'document',
  'message',
  'project_role'
);

-- Create audit log table
CREATE TABLE public.audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  action_type audit_action_type NOT NULL,
  entity_type audit_entity_type NOT NULL,
  entity_id UUID NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  old_value JSONB,
  new_value JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Denormalized fields for better query performance
  user_name TEXT,
  user_email TEXT,
  project_id UUID,
  project_name TEXT
);

-- Add RLS policies for audit log
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Only system admins can view audit logs
CREATE POLICY "System admins can view audit logs" ON public.audit_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.portal_role = 'system_admin'
    )
  );

-- System can insert audit log entries
CREATE POLICY "System can insert audit logs" ON public.audit_log
  FOR INSERT WITH CHECK (true);

-- Add indexes for performance
CREATE INDEX idx_audit_log_created_at ON public.audit_log(created_at DESC);
CREATE INDEX idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_action_type ON public.audit_log(action_type);
CREATE INDEX idx_audit_log_entity_type ON public.audit_log(entity_type);
CREATE INDEX idx_audit_log_entity_id ON public.audit_log(entity_id);
CREATE INDEX idx_audit_log_project_id ON public.audit_log(project_id);

-- Create function to log audit events
CREATE OR REPLACE FUNCTION log_audit_event(
  p_action_type audit_action_type,
  p_entity_type audit_entity_type,
  p_entity_id UUID,
  p_user_id UUID DEFAULT NULL,
  p_old_value JSONB DEFAULT NULL,
  p_new_value JSONB DEFAULT NULL,
  p_project_id UUID DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  audit_id UUID;
  user_profile RECORD;
  project_name TEXT;
BEGIN
  -- Get user details if user_id provided
  IF p_user_id IS NOT NULL THEN
    SELECT up.full_name, up.email INTO user_profile
    FROM public.nsp_user_profiles up
    WHERE up.id = p_user_id;
  END IF;

  -- Get project name if project_id provided
  IF p_project_id IS NOT NULL THEN
    SELECT p.project_name INTO project_name
    FROM public.projects p
    WHERE p.id = p_project_id;
  END IF;

  -- Insert audit log entry
  INSERT INTO public.audit_log (
    action_type,
    entity_type,
    entity_id,
    user_id,
    old_value,
    new_value,
    user_name,
    user_email,
    project_id,
    project_name
  ) VALUES (
    p_action_type,
    p_entity_type,
    p_entity_id,
    p_user_id,
    p_old_value,
    p_new_value,
    user_profile.full_name,
    user_profile.email,
    p_project_id,
    project_name
  ) RETURNING id INTO audit_id;

  RETURN audit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for user registration
CREATE OR REPLACE FUNCTION audit_user_registration()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM log_audit_event(
    'user_registered',
    'user',
    NEW.id,
    NEW.id,
    NULL,
    jsonb_build_object(
      'email', NEW.email,
      'created_at', NEW.created_at
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for user profile changes
CREATE OR REPLACE FUNCTION audit_user_profile_changes()
RETURNS TRIGGER AS $$
DECLARE
  old_data JSONB;
  new_data JSONB;
BEGIN
  -- Build old and new value objects
  old_data := jsonb_build_object(
    'full_name', OLD.full_name,
    'user_type', OLD.user_type,
    'portal_role', OLD.portal_role
  );
  
  new_data := jsonb_build_object(
    'full_name', NEW.full_name,
    'user_type', NEW.user_type,
    'portal_role', NEW.portal_role
  );

  -- Only log if there are actual changes
  IF old_data != new_data THEN
    -- Check if role changed
    IF OLD.portal_role != NEW.portal_role THEN
      PERFORM log_audit_event(
        'user_role_changed',
        'user',
        NEW.id,
        auth.uid(),
        jsonb_build_object('portal_role', OLD.portal_role),
        jsonb_build_object('portal_role', NEW.portal_role)
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for project changes
CREATE OR REPLACE FUNCTION audit_project_changes()
RETURNS TRIGGER AS $$
DECLARE
  old_data JSONB;
  new_data JSONB;
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_audit_event(
      'project_created',
      'project',
      NEW.id,
      auth.uid(),
      NULL,
      jsonb_build_object(
        'project_name', NEW.project_name,
        'status', NEW.status,
        'current_phase', NEW.current_phase
      ),
      NEW.id
    );
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Check for phase changes
    IF OLD.current_phase != NEW.current_phase THEN
      PERFORM log_audit_event(
        'project_phase_changed',
        'project',
        NEW.id,
        auth.uid(),
        jsonb_build_object('current_phase', OLD.current_phase),
        jsonb_build_object('current_phase', NEW.current_phase),
        NEW.id
      );
    END IF;

    -- Check for status changes
    IF OLD.status != NEW.status THEN
      PERFORM log_audit_event(
        'project_status_changed',
        'project',
        NEW.id,
        auth.uid(),
        jsonb_build_object('status', OLD.status),
        jsonb_build_object('status', NEW.status),
        NEW.id
      );
    END IF;
    
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for task changes
CREATE OR REPLACE FUNCTION audit_task_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_audit_event(
      'task_created',
      'task',
      NEW.id,
      auth.uid(),
      NULL,
      jsonb_build_object(
        'title', NEW.title,
        'assigned_to', NEW.assigned_to,
        'status', NEW.status,
        'priority', NEW.priority
      ),
      NEW.project_id
    );
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Check for assignment changes
    IF (OLD.assigned_to IS NULL AND NEW.assigned_to IS NOT NULL) OR
       (OLD.assigned_to IS NOT NULL AND NEW.assigned_to IS NULL) OR
       (OLD.assigned_to != NEW.assigned_to) THEN
      PERFORM log_audit_event(
        'task_assigned',
        'task',
        NEW.id,
        auth.uid(),
        jsonb_build_object('assigned_to', OLD.assigned_to),
        jsonb_build_object('assigned_to', NEW.assigned_to),
        NEW.project_id
      );
    END IF;

    -- Check for completion
    IF OLD.status != 'complete' AND NEW.status = 'complete' THEN
      PERFORM log_audit_event(
        'task_completed',
        'task',
        NEW.id,
        auth.uid(),
        jsonb_build_object('status', OLD.status),
        jsonb_build_object('status', NEW.status, 'completed_at', NEW.completed_at),
        NEW.project_id
      );
    END IF;
    
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for document changes
CREATE OR REPLACE FUNCTION audit_document_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Check if this is a new version (version_number > 1)
    IF NEW.version_number > 1 THEN
      PERFORM log_audit_event(
        'document_version_created',
        'document',
        NEW.id,
        auth.uid(),
        NULL,
        jsonb_build_object(
          'file_name', NEW.file_name,
          'document_type', NEW.document_type,
          'version_number', NEW.version_number
        ),
        NEW.project_id
      );
    ELSE
      PERFORM log_audit_event(
        'document_uploaded',
        'document',
        NEW.id,
        auth.uid(),
        NULL,
        jsonb_build_object(
          'file_name', NEW.file_name,
          'document_type', NEW.document_type,
          'file_size', NEW.file_size
        ),
        NEW.project_id
      );
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Check for archival
    IF OLD.is_archived = false AND NEW.is_archived = true THEN
      PERFORM log_audit_event(
        'document_archived',
        'document',
        NEW.id,
        auth.uid(),
        jsonb_build_object('is_archived', OLD.is_archived),
        jsonb_build_object('is_archived', NEW.is_archived),
        NEW.project_id
      );
    END IF;
    
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for message audit
CREATE OR REPLACE FUNCTION audit_message_sent()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM log_audit_event(
    'message_sent',
    'message',
    NEW.id,
    auth.uid(),
    NULL,
    jsonb_build_object(
      'message_type', NEW.message_type,
      'has_attachments', (NEW.attachments IS NOT NULL AND jsonb_array_length(NEW.attachments) > 0)
    ),
    NEW.project_id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function for project role changes
CREATE OR REPLACE FUNCTION audit_project_role_changes()
RETURNS TRIGGER AS $$
DECLARE
  project_name TEXT;
BEGIN
  -- Get project name
  SELECT p.project_name INTO project_name
  FROM public.projects p
  WHERE p.id = COALESCE(NEW.project_id, OLD.project_id);

  IF TG_OP = 'INSERT' THEN
    PERFORM log_audit_event(
      'user_added_to_project',
      'project_role',
      NEW.id,
      auth.uid(),
      NULL,
      jsonb_build_object(
        'user_id', NEW.user_id,
        'role', NEW.role,
        'project_name', project_name
      ),
      NEW.project_id
    );
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    PERFORM log_audit_event(
      'user_removed_from_project',
      'project_role',
      OLD.id,
      auth.uid(),
      jsonb_build_object(
        'user_id', OLD.user_id,
        'role', OLD.role,
        'project_name', project_name
      ),
      NULL,
      OLD.project_id
    );
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create all audit triggers
DROP TRIGGER IF EXISTS trigger_audit_user_registration ON auth.users;
CREATE TRIGGER trigger_audit_user_registration
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION audit_user_registration();

DROP TRIGGER IF EXISTS trigger_audit_user_profile_changes ON public.nsp_user_profiles;
CREATE TRIGGER trigger_audit_user_profile_changes
  AFTER UPDATE ON public.nsp_user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION audit_user_profile_changes();

DROP TRIGGER IF EXISTS trigger_audit_project_changes ON public.projects;
CREATE TRIGGER trigger_audit_project_changes
  AFTER INSERT OR UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION audit_project_changes();

DROP TRIGGER IF EXISTS trigger_audit_task_changes ON public.tasks;
CREATE TRIGGER trigger_audit_task_changes
  AFTER INSERT OR UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION audit_task_changes();

DROP TRIGGER IF EXISTS trigger_audit_document_changes ON public.documents;
CREATE TRIGGER trigger_audit_document_changes
  AFTER INSERT OR UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION audit_document_changes();

DROP TRIGGER IF EXISTS trigger_audit_message_sent ON public.project_messages;
CREATE TRIGGER trigger_audit_message_sent
  AFTER INSERT ON public.project_messages
  FOR EACH ROW
  EXECUTE FUNCTION audit_message_sent();

DROP TRIGGER IF EXISTS trigger_audit_project_role_changes ON public.project_roles;
CREATE TRIGGER trigger_audit_project_role_changes
  AFTER INSERT OR DELETE ON public.project_roles
  FOR EACH ROW
  EXECUTE FUNCTION audit_project_role_changes();

-- Create function to search audit logs with filters
CREATE OR REPLACE FUNCTION search_audit_logs(
  p_user_id UUID DEFAULT NULL,
  p_project_id UUID DEFAULT NULL,
  p_action_type TEXT DEFAULT NULL,
  p_start_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  p_end_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  p_search_text TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 100,
  p_offset INTEGER DEFAULT 0
) RETURNS TABLE (
  id UUID,
  action_type audit_action_type,
  entity_type audit_entity_type,
  entity_id UUID,
  user_name TEXT,
  user_email TEXT,
  project_name TEXT,
  old_value JSONB,
  new_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    al.id,
    al.action_type,
    al.entity_type,
    al.entity_id,
    al.user_name,
    al.user_email,
    al.project_name,
    al.old_value,
    al.new_value,
    al.created_at
  FROM public.audit_log al
  WHERE 
    (p_user_id IS NULL OR al.user_id = p_user_id)
    AND (p_project_id IS NULL OR al.project_id = p_project_id)
    AND (p_action_type IS NULL OR al.action_type::text = p_action_type)
    AND (p_start_date IS NULL OR al.created_at >= p_start_date)
    AND (p_end_date IS NULL OR al.created_at <= p_end_date)
    AND (
      p_search_text IS NULL OR 
      al.user_name ILIKE '%' || p_search_text || '%' OR
      al.user_email ILIKE '%' || p_search_text || '%' OR
      al.project_name ILIKE '%' || p_search_text || '%' OR
      al.old_value::text ILIKE '%' || p_search_text || '%' OR
      al.new_value::text ILIKE '%' || p_search_text || '%'
    )
  ORDER BY al.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert some demo audit log entries for testing
DO $$
DECLARE
  demo_user_id UUID;
  demo_project_id UUID;
BEGIN
  -- Get a demo user and project
  SELECT id INTO demo_user_id FROM auth.users LIMIT 1;
  SELECT id INTO demo_project_id FROM public.projects LIMIT 1;
  
  IF demo_user_id IS NOT NULL AND demo_project_id IS NOT NULL THEN
    -- Insert demo audit entries
    PERFORM log_audit_event(
      'user_login',
      'user',
      demo_user_id,
      demo_user_id,
      NULL,
      jsonb_build_object('timestamp', now())
    );
    
    PERFORM log_audit_event(
      'project_created',
      'project',
      demo_project_id,
      demo_user_id,
      NULL,
      jsonb_build_object('project_name', 'Demo Project', 'status', 'active'),
      demo_project_id
    );
  END IF;
END $$;