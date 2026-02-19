-- Create cable locate request module
-- This handles underground cable locate requests for safe digging

-- Create cable locate status enum
CREATE TYPE locate_status AS ENUM (
  'submitted',
  'under_review',
  'scheduled',
  'locate_in_progress',
  'locate_complete',
  'report_available'
);

-- Create cable locate requests table
CREATE TABLE public.cable_locate_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_number TEXT UNIQUE NOT NULL,
  
  -- Contact Information
  contact_name TEXT NOT NULL,
  business_name TEXT,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  nsp_account_number TEXT,
  
  -- Location Details
  nearest_civic_address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  
  -- Service Requirements
  halifax_water_request BOOLEAN NOT NULL DEFAULT false,
  overhead_safe_clearance BOOLEAN NOT NULL DEFAULT false,
  locate_required_date DATE NOT NULL,
  work_start_date DATE NOT NULL,
  
  -- Site Details
  site_contact_name TEXT NOT NULL,
  site_contact_phone TEXT NOT NULL,
  work_description TEXT NOT NULL,
  
  -- Location Map
  location_map_url TEXT, -- URL to uploaded map file
  location_map_filename TEXT,
  
  -- Emergency handling
  is_emergency BOOLEAN NOT NULL DEFAULT false,
  
  -- Status and tracking
  status locate_status DEFAULT 'submitted' NOT NULL,
  submitted_by UUID REFERENCES auth.users(id) NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  scheduled_by UUID REFERENCES auth.users(id),
  scheduled_at TIMESTAMP WITH TIME ZONE,
  scheduled_date DATE,
  locate_started_at TIMESTAMP WITH TIME ZONE,
  locate_completed_at TIMESTAMP WITH TIME ZONE,
  report_generated_at TIMESTAMP WITH TIME ZONE,
  report_url TEXT, -- URL to locate report file
  
  -- Additional fields
  notes TEXT,
  internal_notes TEXT, -- For NSP staff only
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create cable locate status history table for tracking changes
CREATE TABLE public.cable_locate_status_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  locate_request_id UUID REFERENCES public.cable_locate_requests(id) ON DELETE CASCADE,
  old_status locate_status,
  new_status locate_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  notes TEXT
);

-- Add RLS policies for cable locate requests
ALTER TABLE public.cable_locate_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own locate requests
CREATE POLICY "Users can view own locate requests" ON public.cable_locate_requests
  FOR SELECT USING (submitted_by = auth.uid());

-- Users can insert their own locate requests
CREATE POLICY "Users can create locate requests" ON public.cable_locate_requests
  FOR INSERT WITH CHECK (submitted_by = auth.uid());

-- Internal staff can view and update all locate requests
CREATE POLICY "Internal staff can manage locate requests" ON public.cable_locate_requests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add RLS policies for cable locate status history
ALTER TABLE public.cable_locate_status_history ENABLE ROW LEVEL SECURITY;

-- Users can view history for their own locate requests
CREATE POLICY "Users can view own locate history" ON public.cable_locate_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.cable_locate_requests 
      WHERE cable_locate_requests.id = cable_locate_status_history.locate_request_id 
      AND cable_locate_requests.submitted_by = auth.uid()
    )
  );

-- System can insert history records
CREATE POLICY "System can insert locate history" ON public.cable_locate_status_history
  FOR INSERT WITH CHECK (true);

-- Internal staff can view all history
CREATE POLICY "Internal staff can view all locate history" ON public.cable_locate_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add indexes for performance
CREATE INDEX idx_cable_locate_requests_submitted_by ON public.cable_locate_requests(submitted_by);
CREATE INDEX idx_cable_locate_requests_status ON public.cable_locate_requests(status);
CREATE INDEX idx_cable_locate_requests_submitted_at ON public.cable_locate_requests(submitted_at DESC);
CREATE INDEX idx_cable_locate_requests_request_number ON public.cable_locate_requests(request_number);
CREATE INDEX idx_cable_locate_requests_locate_required_date ON public.cable_locate_requests(locate_required_date);
CREATE INDEX idx_cable_locate_status_history_locate_id ON public.cable_locate_status_history(locate_request_id);

-- Create function to generate unique locate request numbers
CREATE OR REPLACE FUNCTION generate_locate_request_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  prefix TEXT := 'CL';
  year_code TEXT := EXTRACT(YEAR FROM NOW())::TEXT;
  sequence_num INTEGER;
BEGIN
  -- Get the next sequence number for this year
  SELECT COALESCE(MAX(
    CAST(
      SUBSTRING(request_number FROM LENGTH(prefix || year_code) + 1) AS INTEGER
    )
  ), 0) + 1 
  INTO sequence_num
  FROM public.cable_locate_requests
  WHERE request_number LIKE prefix || year_code || '%';
  
  -- Format: CL2024001, CL2024002, etc.
  new_number := prefix || year_code || LPAD(sequence_num::TEXT, 3, '0');
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to auto-generate locate request numbers
CREATE OR REPLACE FUNCTION set_locate_request_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.request_number IS NULL OR NEW.request_number = '' THEN
    NEW.request_number := generate_locate_request_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to set locate request number on insert
DROP TRIGGER IF EXISTS trigger_set_locate_request_number ON public.cable_locate_requests;
CREATE TRIGGER trigger_set_locate_request_number
  BEFORE INSERT ON public.cable_locate_requests
  FOR EACH ROW
  EXECUTE FUNCTION set_locate_request_number();

-- Create function to log status changes for cable locate
CREATE OR REPLACE FUNCTION log_locate_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.cable_locate_status_history (
      locate_request_id,
      old_status,
      new_status,
      changed_by,
      notes
    ) VALUES (
      NEW.id,
      OLD.status,
      NEW.status,
      auth.uid(),
      CASE 
        WHEN NEW.status = 'under_review' THEN 'Request moved to review'
        WHEN NEW.status = 'scheduled' THEN 'Locate has been scheduled'
        WHEN NEW.status = 'locate_in_progress' THEN 'Field team has started locate work'
        WHEN NEW.status = 'locate_complete' THEN 'Locate work completed successfully'
        WHEN NEW.status = 'report_available' THEN 'Locate report is now available'
        ELSE 'Status updated'
      END
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to log status changes
DROP TRIGGER IF EXISTS trigger_log_locate_status_change ON public.cable_locate_requests;
CREATE TRIGGER trigger_log_locate_status_change
  AFTER UPDATE ON public.cable_locate_requests
  FOR EACH ROW
  EXECUTE FUNCTION log_locate_status_change();

-- Create function to update timestamp on changes for cable locate
CREATE OR REPLACE FUNCTION update_locate_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  
  -- Set specific timestamps based on status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    CASE NEW.status
      WHEN 'under_review' THEN
        NEW.reviewed_at := now();
        NEW.reviewed_by := auth.uid();
      WHEN 'scheduled' THEN
        NEW.scheduled_at := now();
        NEW.scheduled_by := auth.uid();
      WHEN 'locate_in_progress' THEN
        NEW.locate_started_at := now();
      WHEN 'locate_complete' THEN
        NEW.locate_completed_at := now();
      WHEN 'report_available' THEN
        NEW.report_generated_at := now();
      ELSE
        -- No specific timestamp to set
    END CASE;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update timestamps
DROP TRIGGER IF EXISTS trigger_update_locate_timestamps ON public.cable_locate_requests;
CREATE TRIGGER trigger_update_locate_timestamps
  BEFORE UPDATE ON public.cable_locate_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_locate_timestamps();

-- Create function to validate locate request dates
CREATE OR REPLACE FUNCTION validate_locate_dates(
  p_locate_required_date DATE,
  p_work_start_date DATE
)
RETURNS TABLE (
  is_valid BOOLEAN,
  error_message TEXT
) AS $$
BEGIN
  -- Check if locate required date is at least 48 hours from now (2 business days)
  IF p_locate_required_date <= CURRENT_DATE + INTERVAL '2 days' THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'Locate required date must be at least 2 business days from today' as error_message;
    RETURN;
  END IF;
  
  -- Check if work start date is after locate required date
  IF p_work_start_date <= p_locate_required_date THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'Work start date must be after locate required date' as error_message;
    RETURN;
  END IF;
  
  -- All validations passed
  RETURN QUERY SELECT 
    true as is_valid, 
    NULL::TEXT as error_message;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert some demo cable locate requests for testing
DO $$
DECLARE
  demo_user_id UUID;
BEGIN
  -- Get a demo user
  SELECT id INTO demo_user_id FROM auth.users LIMIT 1;
  
  IF demo_user_id IS NOT NULL THEN
    INSERT INTO public.cable_locate_requests (
      contact_name,
      business_name,
      contact_phone,
      contact_email,
      nsp_account_number,
      nearest_civic_address,
      city,
      postal_code,
      halifax_water_request,
      overhead_safe_clearance,
      locate_required_date,
      work_start_date,
      site_contact_name,
      site_contact_phone,
      work_description,
      is_emergency,
      submitted_by
    ) VALUES 
    (
      'John MacKenzie',
      'MacKenzie Construction Ltd.',
      '902-555-0789',
      'john@mackenzieconstruction.ca',
      'NSP123456789',
      '1234 Spring Garden Road',
      'Halifax',
      'B3H 2Y8',
      true,
      false,
      CURRENT_DATE + INTERVAL '5 days',
      CURRENT_DATE + INTERVAL '7 days',
      'Mike Thompson',
      '902-555-0987',
      'Installing new fiber optic cable for residential internet service. Excavation required along the front yard approximately 50 meters.',
      false,
      demo_user_id
    ),
    (
      'Sarah Wilson',
      'Atlantic Utilities Inc.',
      '902-555-0456',
      'sarah@atlanticutilities.ca',
      NULL,
      '789 Barrington Street',
      'Dartmouth',
      'B2Y 3K8',
      false,
      true,
      CURRENT_DATE + INTERVAL '3 days',
      CURRENT_DATE + INTERVAL '5 days',
      'Sarah Wilson',
      '902-555-0456',
      'Emergency water line repair. Small excavation required in parking area.',
      false,
      demo_user_id
    );
  END IF;
END $$;