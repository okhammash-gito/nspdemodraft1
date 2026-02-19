-- Create wiring permit request module
-- This replaces the manual NSP form with a digital workflow

-- Create permit request status enum
CREATE TYPE permit_status AS ENUM (
  'submitted',
  'under_review',
  'approved', 
  'inspection_scheduled',
  'inspection_complete',
  'permit_closed'
);

-- Create service type enum
CREATE TYPE service_type AS ENUM (
  'existing',
  'new'
);

-- Create classification enum
CREATE TYPE permit_classification AS ENUM (
  'residential',
  'commercial'
);

-- Create permit requests table
CREATE TABLE public.permit_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  permit_number TEXT UNIQUE NOT NULL,
  
  -- Site Information (Section 1)
  customer_first_name TEXT NOT NULL,
  customer_last_name TEXT NOT NULL,
  lot_civic_number TEXT NOT NULL,
  street_name TEXT NOT NULL,
  city_town TEXT NOT NULL,
  site_direction TEXT,
  
  -- Contractor Information (Section 2)
  company_name TEXT NOT NULL,
  electrician_name TEXT NOT NULL,
  certificate_number TEXT NOT NULL,
  certificate_expiration_date DATE NOT NULL,
  contractor_email TEXT NOT NULL,
  contractor_phone TEXT NOT NULL,
  contractor_permit_number TEXT,
  
  -- Inspection Details (Section 3)
  service_type service_type NOT NULL,
  amps INTEGER NOT NULL CHECK (amps > 0),
  volts INTEGER NOT NULL CHECK (volts > 0),
  classification permit_classification NOT NULL,
  electrical_products TEXT[], -- Array of selected products
  inspection_type TEXT NOT NULL,
  construction_type TEXT NOT NULL,
  estimated_installed_value DECIMAL(10,2),
  requested_inspection_date DATE NOT NULL,
  
  -- Status and tracking
  status permit_status DEFAULT 'submitted' NOT NULL,
  submitted_by UUID REFERENCES auth.users(id) NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  inspection_scheduled_at TIMESTAMP WITH TIME ZONE,
  inspection_completed_at TIMESTAMP WITH TIME ZONE,
  permit_closed_at TIMESTAMP WITH TIME ZONE,
  
  -- Additional fields
  notes TEXT,
  internal_notes TEXT, -- For NSP staff only
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create permit status history table for tracking changes
CREATE TABLE public.permit_status_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  permit_request_id UUID REFERENCES public.permit_requests(id) ON DELETE CASCADE,
  old_status permit_status,
  new_status permit_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  notes TEXT
);

-- Add RLS policies for permit requests
ALTER TABLE public.permit_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own permit requests
CREATE POLICY "Users can view own permit requests" ON public.permit_requests
  FOR SELECT USING (submitted_by = auth.uid());

-- Users can insert their own permit requests
CREATE POLICY "Users can create permit requests" ON public.permit_requests
  FOR INSERT WITH CHECK (submitted_by = auth.uid());

-- Internal staff can view and update all permit requests
CREATE POLICY "Internal staff can manage permit requests" ON public.permit_requests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add RLS policies for permit status history
ALTER TABLE public.permit_status_history ENABLE ROW LEVEL SECURITY;

-- Users can view history for their own permits
CREATE POLICY "Users can view own permit history" ON public.permit_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.permit_requests 
      WHERE permit_requests.id = permit_status_history.permit_request_id 
      AND permit_requests.submitted_by = auth.uid()
    )
  );

-- System can insert history records
CREATE POLICY "System can insert permit history" ON public.permit_status_history
  FOR INSERT WITH CHECK (true);

-- Internal staff can view all history
CREATE POLICY "Internal staff can view all permit history" ON public.permit_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add indexes for performance
CREATE INDEX idx_permit_requests_submitted_by ON public.permit_requests(submitted_by);
CREATE INDEX idx_permit_requests_status ON public.permit_requests(status);
CREATE INDEX idx_permit_requests_submitted_at ON public.permit_requests(submitted_at DESC);
CREATE INDEX idx_permit_requests_permit_number ON public.permit_requests(permit_number);
CREATE INDEX idx_permit_status_history_permit_id ON public.permit_status_history(permit_request_id);

-- Create function to generate unique permit numbers
CREATE OR REPLACE FUNCTION generate_permit_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  prefix TEXT := 'WP';
  year_code TEXT := EXTRACT(YEAR FROM NOW())::TEXT;
  sequence_num INTEGER;
BEGIN
  -- Get the next sequence number for this year
  SELECT COALESCE(MAX(
    CAST(
      SUBSTRING(permit_number FROM LENGTH(prefix || year_code) + 1) AS INTEGER
    )
  ), 0) + 1 
  INTO sequence_num
  FROM public.permit_requests
  WHERE permit_number LIKE prefix || year_code || '%';
  
  -- Format: WP2024001, WP2024002, etc.
  new_number := prefix || year_code || LPAD(sequence_num::TEXT, 3, '0');
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to auto-generate permit numbers
CREATE OR REPLACE FUNCTION set_permit_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.permit_number IS NULL OR NEW.permit_number = '' THEN
    NEW.permit_number := generate_permit_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to set permit number on insert
DROP TRIGGER IF EXISTS trigger_set_permit_number ON public.permit_requests;
CREATE TRIGGER trigger_set_permit_number
  BEFORE INSERT ON public.permit_requests
  FOR EACH ROW
  EXECUTE FUNCTION set_permit_number();

-- Create function to log status changes
CREATE OR REPLACE FUNCTION log_permit_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.permit_status_history (
      permit_request_id,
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
        WHEN NEW.status = 'under_review' THEN 'Permit moved to review'
        WHEN NEW.status = 'approved' THEN 'Permit approved for inspection'
        WHEN NEW.status = 'inspection_scheduled' THEN 'Inspection has been scheduled'
        WHEN NEW.status = 'inspection_complete' THEN 'Inspection completed successfully'
        WHEN NEW.status = 'permit_closed' THEN 'Permit closed'
        ELSE 'Status updated'
      END
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to log status changes
DROP TRIGGER IF EXISTS trigger_log_permit_status_change ON public.permit_requests;
CREATE TRIGGER trigger_log_permit_status_change
  AFTER UPDATE ON public.permit_requests
  FOR EACH ROW
  EXECUTE FUNCTION log_permit_status_change();

-- Create function to update timestamp on changes
CREATE OR REPLACE FUNCTION update_permit_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  
  -- Set specific timestamps based on status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    CASE NEW.status
      WHEN 'under_review' THEN
        NEW.reviewed_at := now();
        NEW.reviewed_by := auth.uid();
      WHEN 'approved' THEN
        NEW.approved_at := now();
        NEW.approved_by := auth.uid();
      WHEN 'inspection_scheduled' THEN
        NEW.inspection_scheduled_at := now();
      WHEN 'inspection_complete' THEN
        NEW.inspection_completed_at := now();
      WHEN 'permit_closed' THEN
        NEW.permit_closed_at := now();
      ELSE
        -- No specific timestamp to set
    END CASE;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update timestamps
DROP TRIGGER IF EXISTS trigger_update_permit_timestamps ON public.permit_requests;
CREATE TRIGGER trigger_update_permit_timestamps
  BEFORE UPDATE ON public.permit_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_permit_timestamps();

-- Create function to check certificate expiration
CREATE OR REPLACE FUNCTION check_certificate_expiration(cert_date DATE)
RETURNS TABLE (
  is_expired BOOLEAN,
  is_expiring_soon BOOLEAN,
  days_until_expiration INTEGER
) AS $$
DECLARE
  days_diff INTEGER;
BEGIN
  days_diff := cert_date - CURRENT_DATE;
  
  RETURN QUERY SELECT
    days_diff < 0 as is_expired,
    days_diff >= 0 AND days_diff <= 60 as is_expiring_soon,
    days_diff as days_until_expiration;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert some demo permit requests for testing
DO $$
DECLARE
  demo_user_id UUID;
BEGIN
  -- Get a demo user
  SELECT id INTO demo_user_id FROM auth.users LIMIT 1;
  
  IF demo_user_id IS NOT NULL THEN
    INSERT INTO public.permit_requests (
      customer_first_name,
      customer_last_name,
      lot_civic_number,
      street_name,
      city_town,
      site_direction,
      company_name,
      electrician_name,
      certificate_number,
      certificate_expiration_date,
      contractor_email,
      contractor_phone,
      service_type,
      amps,
      volts,
      classification,
      electrical_products,
      inspection_type,
      construction_type,
      estimated_installed_value,
      requested_inspection_date,
      submitted_by
    ) VALUES 
    (
      'John',
      'Smith',
      '123',
      'Main Street',
      'Halifax',
      'Near the park',
      'Smith Electric Ltd.',
      'Mike Johnson',
      'EL12345',
      CURRENT_DATE + INTERVAL '6 months',
      'mike@smithelectric.ca',
      '902-555-0123',
      'new',
      200,
      240,
      'residential',
      ARRAY['Panel Upgrade', 'New Outlets', 'Lighting'],
      'Final Inspection',
      'New Construction',
      15000.00,
      CURRENT_DATE + INTERVAL '2 weeks',
      demo_user_id
    ),
    (
      'Sarah',
      'Wilson',
      '456',
      'Oak Avenue',
      'Dartmouth',
      '',
      'Wilson Contracting',
      'Sarah Wilson',
      'EL67890',
      CURRENT_DATE + INTERVAL '3 months',
      'sarah@wilsoncontracting.ca',
      '902-555-0456',
      'existing',
      100,
      120,
      'residential',
      ARRAY['Service Upgrade'],
      'Rough-in Inspection',
      'Renovation',
      8500.00,
      CURRENT_DATE + INTERVAL '1 week',
      demo_user_id
    );
  END IF;
END $$;