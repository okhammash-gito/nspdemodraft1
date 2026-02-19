-- Create notifications system
-- This handles in-app notifications and user preferences

-- Create notification types enum
CREATE TYPE notification_type AS ENUM (
  'task_assigned',
  'phase_changed', 
  'doc_uploaded',
  'user_added',
  'user_removed',
  'system'
);

-- Create notification frequency enum
CREATE TYPE notification_frequency AS ENUM (
  'instant',
  'daily_digest',
  'weekly_digest'
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_id UUID REFERENCES auth.users(id) NOT NULL,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  project_id UUID REFERENCES public.projects(id),
  project_name TEXT, -- Denormalized for performance
  task_id UUID REFERENCES public.tasks(id),
  task_title TEXT, -- Denormalized for performance
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  read_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB -- For additional notification-specific data
);

-- Create user notification preferences table
CREATE TABLE public.user_notification_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE NOT NULL,
  email_enabled BOOLEAN DEFAULT TRUE,
  sms_enabled BOOLEAN DEFAULT FALSE,
  frequency notification_frequency DEFAULT 'instant',
  task_assigned_enabled BOOLEAN DEFAULT TRUE,
  phase_changed_enabled BOOLEAN DEFAULT TRUE,
  doc_uploaded_enabled BOOLEAN DEFAULT TRUE,
  user_added_enabled BOOLEAN DEFAULT TRUE,
  user_removed_enabled BOOLEAN DEFAULT TRUE,
  system_enabled BOOLEAN DEFAULT TRUE,
  phone_number TEXT, -- For SMS notifications
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add RLS policies for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (recipient_id = auth.uid());

-- System can insert notifications for any user
CREATE POLICY "System can insert notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (recipient_id = auth.uid());

-- Add RLS policies for user notification preferences
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Users can manage their own preferences
CREATE POLICY "Users can manage own preferences" ON public.user_notification_preferences
  FOR ALL USING (user_id = auth.uid());

-- Add indexes for performance
CREATE INDEX idx_notifications_recipient_id ON public.notifications(recipient_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX idx_notifications_unread ON public.notifications(recipient_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_project_id ON public.notifications(project_id);

-- Create function to get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER 
    FROM public.notifications 
    WHERE recipient_id = user_id AND is_read = FALSE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.notifications 
  SET is_read = TRUE, read_at = now() 
  WHERE recipient_id = user_id AND is_read = FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create task assignment notification
CREATE OR REPLACE FUNCTION create_task_assigned_notification()
RETURNS TRIGGER AS $$
DECLARE
  assignee_name TEXT;
  project_name TEXT;
BEGIN
  -- Only send notification if task is being assigned (not created without assignee)
  IF NEW.assigned_to IS NOT NULL AND (OLD.assigned_to IS NULL OR OLD.assigned_to != NEW.assigned_to) THEN
    -- Get project name
    SELECT projects.project_name INTO project_name
    FROM public.projects 
    WHERE projects.id = NEW.project_id;

    -- Create notification
    INSERT INTO public.notifications (
      recipient_id,
      type,
      title,
      body,
      project_id,
      project_name,
      task_id,
      task_title
    ) VALUES (
      NEW.assigned_to,
      'task_assigned',
      'New Task Assigned',
      'You have been assigned a new task: ' || NEW.title,
      NEW.project_id,
      project_name,
      NEW.id,
      NEW.title
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create phase change notification
CREATE OR REPLACE FUNCTION create_phase_change_notification()
RETURNS TRIGGER AS $$
DECLARE
  project_member RECORD;
BEGIN
  -- Only notify if phase actually changed
  IF OLD.current_phase != NEW.current_phase THEN
    -- Notify all project members
    FOR project_member IN 
      SELECT pr.user_id 
      FROM public.project_roles pr
      WHERE pr.project_id = NEW.id
    LOOP
      INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        project_id,
        project_name
      ) VALUES (
        project_member.user_id,
        'phase_changed',
        'Project Phase Updated',
        'Project ' || NEW.project_name || ' has moved to ' || NEW.current_phase || ' phase',
        NEW.id,
        NEW.project_name
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create document upload notification  
CREATE OR REPLACE FUNCTION create_document_upload_notification()
RETURNS TRIGGER AS $$
DECLARE
  project_member RECORD;
  project_name TEXT;
  uploader_name TEXT;
BEGIN
  -- Get project name and uploader name
  SELECT p.project_name INTO project_name
  FROM public.projects p 
  WHERE p.id = NEW.project_id;

  SELECT up.full_name INTO uploader_name
  FROM public.nsp_user_profiles up
  WHERE up.id = NEW.uploaded_by_id;

  -- Notify all project members except the uploader
  FOR project_member IN 
    SELECT pr.user_id 
    FROM public.project_roles pr
    WHERE pr.project_id = NEW.project_id 
    AND pr.user_id != NEW.uploaded_by_id
  LOOP
    INSERT INTO public.notifications (
      recipient_id,
      type,
      title,
      body,
      project_id,
      project_name,
      metadata
    ) VALUES (
      project_member.user_id,
      'doc_uploaded',
      'New Document Uploaded',
      uploader_name || ' uploaded a new document to ' || project_name,
      NEW.project_id,
      project_name,
      jsonb_build_object('document_name', NEW.file_name, 'document_type', NEW.document_type)
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create user added notification
CREATE OR REPLACE FUNCTION create_user_added_notification()
RETURNS TRIGGER AS $$
DECLARE
  project_name TEXT;
BEGIN
  -- Get project name
  SELECT p.project_name INTO project_name
  FROM public.projects p 
  WHERE p.id = NEW.project_id;

  -- Create notification for the added user
  INSERT INTO public.notifications (
    recipient_id,
    type,
    title,
    body,
    project_id,
    project_name
  ) VALUES (
    NEW.user_id,
    'user_added',
    'Added to Project',
    'You have been added to project ' || project_name || ' as ' || NEW.role,
    NEW.project_id,
    project_name
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to create user removed notification
CREATE OR REPLACE FUNCTION create_user_removed_notification()
RETURNS TRIGGER AS $$
DECLARE
  project_name TEXT;
BEGIN
  -- Get project name
  SELECT p.project_name INTO project_name
  FROM public.projects p 
  WHERE p.id = OLD.project_id;

  -- Create notification for the removed user
  INSERT INTO public.notifications (
    recipient_id,
    type,
    title,
    body,
    project_id,
    project_name
  ) VALUES (
    OLD.user_id,
    'user_removed',
    'Removed from Project',
    'Your access to project ' || project_name || ' has been removed',
    OLD.project_id,
    project_name
  );

  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for automatic notification creation
DROP TRIGGER IF EXISTS trigger_task_assigned_notification ON public.tasks;
CREATE TRIGGER trigger_task_assigned_notification
  AFTER INSERT OR UPDATE OF assigned_to ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION create_task_assigned_notification();

DROP TRIGGER IF EXISTS trigger_phase_change_notification ON public.projects;
CREATE TRIGGER trigger_phase_change_notification
  AFTER UPDATE OF current_phase ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION create_phase_change_notification();

DROP TRIGGER IF EXISTS trigger_document_upload_notification ON public.documents;
CREATE TRIGGER trigger_document_upload_notification
  AFTER INSERT ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION create_document_upload_notification();

DROP TRIGGER IF EXISTS trigger_user_added_notification ON public.project_roles;
CREATE TRIGGER trigger_user_added_notification
  AFTER INSERT ON public.project_roles
  FOR EACH ROW
  EXECUTE FUNCTION create_user_added_notification();

DROP TRIGGER IF EXISTS trigger_user_removed_notification ON public.project_roles;
CREATE TRIGGER trigger_user_removed_notification
  BEFORE DELETE ON public.project_roles
  FOR EACH ROW
  EXECUTE FUNCTION create_user_removed_notification();

-- Create default notification preferences for new users
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_notification_preferences (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create default preferences for new users
DROP TRIGGER IF EXISTS trigger_create_default_notification_preferences ON auth.users;
CREATE TRIGGER trigger_create_default_notification_preferences
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_notification_preferences();

-- Insert some demo notifications for testing
INSERT INTO public.notifications (recipient_id, type, title, body, project_id, project_name) VALUES
  ((SELECT id FROM auth.users LIMIT 1), 'system', 'Welcome to NSP Portal', 'Welcome to the NSP Service Portal! Your account has been set up successfully.', NULL, NULL),
  ((SELECT id FROM auth.users LIMIT 1), 'task_assigned', 'New Task Assigned', 'You have been assigned a new task: Complete initial site assessment', 
   (SELECT id FROM public.projects LIMIT 1), (SELECT project_name FROM public.projects LIMIT 1));

-- Create function for demo email/SMS sending
CREATE OR REPLACE FUNCTION demo_send_notification_email(
  user_email TEXT,
  notification_title TEXT,
  notification_body TEXT
) RETURNS VOID AS $$
BEGIN
  -- In production, this would integrate with SendGrid/Twilio
  -- For demo, we'll just log to the database
  RAISE NOTICE 'DEMO EMAIL: Sending to % - Subject: % - Body: %', user_email, notification_title, notification_body;
END;
$$ LANGUAGE plpgsql;