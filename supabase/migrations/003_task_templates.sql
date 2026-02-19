-- Create task templates table for workflow configuration
-- This allows PMs to create task templates per phase that auto-generate tasks

-- Create task templates table
CREATE TABLE public.task_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  phase TEXT NOT NULL, -- e.g., 'design', 'permits', 'construction', etc.
  default_assignee_role project_role, -- Role-based assignment (not specific user)
  priority task_priority DEFAULT 'medium',
  estimated_duration_days INTEGER DEFAULT 7,
  trigger_type TEXT DEFAULT 'manual' CHECK (trigger_type IN ('manual', 'on_phase_entry', 'on_doc_upload')),
  trigger_doc_type TEXT, -- Only used when trigger_type = 'on_doc_upload'
  depends_on_template_id UUID REFERENCES public.task_templates(id), -- Template dependency
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) NOT NULL
);

-- Add RLS policies for task templates
ALTER TABLE public.task_templates ENABLE ROW LEVEL SECURITY;

-- PMs and system admins can manage templates
CREATE POLICY "Project managers can manage task templates" ON public.task_templates
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND (nsp_user_profiles.portal_role = 'project_manager' OR nsp_user_profiles.portal_role = 'system_admin')
    )
  );

-- All internal users can read templates
CREATE POLICY "Internal users can read task templates" ON public.task_templates
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add indexes for performance
CREATE INDEX idx_task_templates_phase ON public.task_templates(phase);
CREATE INDEX idx_task_templates_trigger ON public.task_templates(trigger_type);
CREATE INDEX idx_task_templates_dependency ON public.task_templates(depends_on_template_id);

-- Add project phases enum if it doesn't exist
DO $$ BEGIN
  CREATE TYPE project_phase AS ENUM (
    'intake',
    'design', 
    'permits',
    'construction',
    'commissioning',
    'complete'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Add project phase field to projects table
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS current_phase project_phase DEFAULT 'intake';

-- Create function to auto-generate tasks from templates when phase changes
CREATE OR REPLACE FUNCTION auto_generate_tasks_from_templates()
RETURNS TRIGGER AS $$
DECLARE
  template_record RECORD;
  new_task_id UUID;
  assignee_id UUID;
BEGIN
  -- Only trigger when phase actually changes
  IF OLD.current_phase = NEW.current_phase THEN
    RETURN NEW;
  END IF;

  -- Get templates for the new phase
  FOR template_record IN 
    SELECT * FROM public.task_templates 
    WHERE phase = NEW.current_phase::text 
    AND trigger_type = 'on_phase_entry'
    ORDER BY created_at
  LOOP
    -- Find a user with the matching role for assignment (prefer project team members)
    SELECT pr.user_id INTO assignee_id
    FROM public.project_roles pr
    JOIN public.nsp_user_profiles up ON pr.user_id = up.id
    WHERE pr.project_id = NEW.id 
    AND pr.role = template_record.default_assignee_role
    LIMIT 1;
    
    -- If no project team member found, find any internal user with that role
    IF assignee_id IS NULL THEN
      SELECT id INTO assignee_id
      FROM public.nsp_user_profiles 
      WHERE portal_role = template_record.default_assignee_role
      AND user_type = 'internal'
      LIMIT 1;
    END IF;

    -- Create the task from template
    INSERT INTO public.tasks (
      project_id,
      title,
      description,
      assigned_to,
      priority,
      status,
      trigger_type,
      due_date,
      created_by,
      dependency_task_id
    ) VALUES (
      NEW.id,
      template_record.name,
      template_record.description,
      assignee_id,
      template_record.priority,
      'pending',
      template_record.trigger_type,
      CURRENT_DATE + INTERVAL '1 day' * template_record.estimated_duration_days,
      auth.uid(),
      CASE 
        WHEN template_record.depends_on_template_id IS NOT NULL THEN
          (SELECT t.id FROM public.tasks t 
           JOIN public.task_templates tt ON t.title = tt.name
           WHERE tt.id = template_record.depends_on_template_id 
           AND t.project_id = NEW.id 
           LIMIT 1)
        ELSE NULL
      END
    ) RETURNING id INTO new_task_id;

  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for auto task generation
DROP TRIGGER IF EXISTS trigger_auto_generate_tasks ON public.projects;
CREATE TRIGGER trigger_auto_generate_tasks
  AFTER UPDATE OF current_phase ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_tasks_from_templates();

-- Add some default task templates for common phases
INSERT INTO public.task_templates (name, description, phase, default_assignee_role, priority, estimated_duration_days, trigger_type, created_by) VALUES
  ('Initial Site Assessment', 'Conduct preliminary site evaluation and feasibility study', 'intake', 'project_manager', 'high', 5, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Customer Requirements Review', 'Review and validate customer requirements and specifications', 'intake', 'account_manager', 'high', 3, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Engineering Design Phase', 'Create detailed engineering designs and specifications', 'design', 'project_member', 'high', 14, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Design Review Meeting', 'Internal design review and approval process', 'design', 'project_manager', 'high', 2, 'manual', (SELECT id FROM auth.users LIMIT 1)),
  ('Permit Application Submission', 'Submit required permits to local authorities', 'permits', 'project_member', 'critical', 1, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Permit Status Tracking', 'Monitor permit application status and respond to requests', 'permits', 'project_member', 'high', 30, 'manual', (SELECT id FROM auth.users LIMIT 1)),
  ('Site Preparation', 'Prepare construction site and coordinate access', 'construction', 'project_member', 'high', 3, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Equipment Installation', 'Install and configure electrical equipment', 'construction', 'project_member', 'critical', 7, 'manual', (SELECT id FROM auth.users LIMIT 1)),
  ('System Testing', 'Perform comprehensive system testing and validation', 'commissioning', 'project_member', 'critical', 5, 'on_phase_entry', (SELECT id FROM auth.users LIMIT 1)),
  ('Final Inspection', 'Coordinate final inspection with authorities', 'commissioning', 'project_manager', 'critical', 2, 'manual', (SELECT id FROM auth.users LIMIT 1));

-- Add template dependencies (Design Review depends on Engineering Design)
UPDATE public.task_templates 
SET depends_on_template_id = (
  SELECT id FROM public.task_templates WHERE name = 'Engineering Design Phase' LIMIT 1
)
WHERE name = 'Design Review Meeting';

-- Add template dependencies (System Testing depends on Equipment Installation)
UPDATE public.task_templates 
SET depends_on_template_id = (
  SELECT id FROM public.task_templates WHERE name = 'Equipment Installation' LIMIT 1
)
WHERE name = 'System Testing';