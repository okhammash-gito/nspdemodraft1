-- Create electrical inspections module
-- This replaces the phone-only booking system (1-800-464-1520)

-- Create inspection types enum
CREATE TYPE inspection_type AS ENUM (
  'rough_in',
  'final'
);

-- Create inspection status enum
CREATE TYPE inspection_status AS ENUM (
  'scheduled',
  'in_progress',
  'completed_pass',
  'completed_fail',
  'completed_incomplete',
  'cancelled',
  'no_show'
);

-- Create inspection time slots table for scheduling availability
CREATE TABLE public.inspection_time_slots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  max_bookings INTEGER DEFAULT 1,
  current_bookings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  CONSTRAINT unique_time_slot UNIQUE (date, start_time, end_time)
);

-- Create inspection bookings table
CREATE TABLE public.inspection_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_reference TEXT UNIQUE NOT NULL,
  
  -- Permit relationship (optional - links to wiring permit if exists)
  permit_number TEXT,
  permit_request_id UUID REFERENCES public.permit_requests(id),
  
  -- Inspection details
  inspection_type inspection_type NOT NULL,
  inspection_address TEXT NOT NULL,
  inspection_city TEXT NOT NULL,
  inspection_postal_code TEXT,
  
  -- Scheduling
  scheduled_date DATE NOT NULL,
  scheduled_start_time TIME NOT NULL,
  scheduled_end_time TIME NOT NULL,
  time_slot_id UUID REFERENCES public.inspection_time_slots(id),
  
  -- Contact information
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  site_contact_name TEXT,
  site_contact_phone TEXT,
  
  -- Status and results
  status inspection_status DEFAULT 'scheduled' NOT NULL,
  inspector_id UUID REFERENCES auth.users(id),
  inspector_notes TEXT,
  
  -- For failed inspections
  deficiencies TEXT[], -- Array of deficiency descriptions
  reinspection_required BOOLEAN DEFAULT false,
  original_booking_id UUID REFERENCES public.inspection_bookings(id), -- For re-inspections
  
  -- Cancellation
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  cancellation_fee_applied BOOLEAN DEFAULT false,
  
  -- Completion details
  inspection_started_at TIMESTAMP WITH TIME ZONE,
  inspection_completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Booking management
  booked_by UUID REFERENCES auth.users(id) NOT NULL,
  booked_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Special instructions
  special_instructions TEXT,
  preparation_notes TEXT
);

-- Create inspection booking history for tracking changes
CREATE TABLE public.inspection_booking_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.inspection_bookings(id) ON DELETE CASCADE,
  old_status inspection_status,
  new_status inspection_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  notes TEXT
);

-- Add RLS policies for inspection bookings
ALTER TABLE public.inspection_bookings ENABLE ROW LEVEL SECURITY;

-- Users can view their own bookings
CREATE POLICY "Users can view own inspection bookings" ON public.inspection_bookings
  FOR SELECT USING (booked_by = auth.uid());

-- Users can insert their own bookings
CREATE POLICY "Users can create inspection bookings" ON public.inspection_bookings
  FOR INSERT WITH CHECK (booked_by = auth.uid());

-- Users can update their own bookings (for cancellations)
CREATE POLICY "Users can cancel own bookings" ON public.inspection_bookings
  FOR UPDATE USING (booked_by = auth.uid() AND status = 'scheduled');

-- Internal staff can view and manage all bookings
CREATE POLICY "Internal staff can manage inspection bookings" ON public.inspection_bookings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add RLS policies for time slots
ALTER TABLE public.inspection_time_slots ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view available time slots
CREATE POLICY "Users can view inspection time slots" ON public.inspection_time_slots
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only internal staff can manage time slots
CREATE POLICY "Internal staff can manage time slots" ON public.inspection_time_slots
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add RLS policies for booking history
ALTER TABLE public.inspection_booking_history ENABLE ROW LEVEL SECURITY;

-- Users can view history for their own bookings
CREATE POLICY "Users can view own booking history" ON public.inspection_booking_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.inspection_bookings 
      WHERE inspection_bookings.id = inspection_booking_history.booking_id 
      AND inspection_bookings.booked_by = auth.uid()
    )
  );

-- System can insert history records
CREATE POLICY "System can insert booking history" ON public.inspection_booking_history
  FOR INSERT WITH CHECK (true);

-- Internal staff can view all history
CREATE POLICY "Internal staff can view all booking history" ON public.inspection_booking_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nsp_user_profiles 
      WHERE nsp_user_profiles.id = auth.uid() 
      AND nsp_user_profiles.user_type = 'internal'
    )
  );

-- Add indexes for performance
CREATE INDEX idx_inspection_bookings_booked_by ON public.inspection_bookings(booked_by);
CREATE INDEX idx_inspection_bookings_status ON public.inspection_bookings(status);
CREATE INDEX idx_inspection_bookings_scheduled_date ON public.inspection_bookings(scheduled_date);
CREATE INDEX idx_inspection_bookings_permit_number ON public.inspection_bookings(permit_number);
CREATE INDEX idx_inspection_bookings_booking_reference ON public.inspection_bookings(booking_reference);
CREATE INDEX idx_inspection_time_slots_date ON public.inspection_time_slots(date);
CREATE INDEX idx_inspection_time_slots_available ON public.inspection_time_slots(is_available) WHERE is_available = true;
CREATE INDEX idx_inspection_booking_history_booking_id ON public.inspection_booking_history(booking_id);

-- Create function to generate unique booking reference numbers
CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  prefix TEXT := 'INS';
  year_code TEXT := EXTRACT(YEAR FROM NOW())::TEXT;
  sequence_num INTEGER;
BEGIN
  -- Get the next sequence number for this year
  SELECT COALESCE(MAX(
    CAST(
      SUBSTRING(booking_reference FROM LENGTH(prefix || year_code) + 1) AS INTEGER
    )
  ), 0) + 1 
  INTO sequence_num
  FROM public.inspection_bookings
  WHERE booking_reference LIKE prefix || year_code || '%';
  
  -- Format: INS2024001, INS2024002, etc.
  new_number := prefix || year_code || LPAD(sequence_num::TEXT, 3, '0');
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to auto-generate booking reference numbers
CREATE OR REPLACE FUNCTION set_booking_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.booking_reference IS NULL OR NEW.booking_reference = '' THEN
    NEW.booking_reference := generate_booking_reference();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to set booking reference on insert
DROP TRIGGER IF EXISTS trigger_set_booking_reference ON public.inspection_bookings;
CREATE TRIGGER trigger_set_booking_reference
  BEFORE INSERT ON public.inspection_bookings
  FOR EACH ROW
  EXECUTE FUNCTION set_booking_reference();

-- Create function to log booking status changes
CREATE OR REPLACE FUNCTION log_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.inspection_booking_history (
      booking_id,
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
        WHEN NEW.status = 'in_progress' THEN 'Inspection started'
        WHEN NEW.status = 'completed_pass' THEN 'Inspection completed - PASSED'
        WHEN NEW.status = 'completed_fail' THEN 'Inspection completed - FAILED'
        WHEN NEW.status = 'completed_incomplete' THEN 'Inspection completed - INCOMPLETE'
        WHEN NEW.status = 'cancelled' THEN 'Inspection cancelled'
        WHEN NEW.status = 'no_show' THEN 'Customer no-show'
        ELSE 'Status updated'
      END
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to log status changes
DROP TRIGGER IF EXISTS trigger_log_booking_status_change ON public.inspection_bookings;
CREATE TRIGGER trigger_log_booking_status_change
  AFTER UPDATE ON public.inspection_bookings
  FOR EACH ROW
  EXECUTE FUNCTION log_booking_status_change();

-- Create function to update booking timestamps
CREATE OR REPLACE FUNCTION update_booking_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  
  -- Set specific timestamps based on status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    CASE NEW.status
      WHEN 'in_progress' THEN
        NEW.inspection_started_at := now();
      WHEN 'completed_pass', 'completed_fail', 'completed_incomplete' THEN
        NEW.inspection_completed_at := now();
      WHEN 'cancelled' THEN
        NEW.cancelled_at := now();
      ELSE
        -- No specific timestamp to set
    END CASE;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update timestamps
DROP TRIGGER IF EXISTS trigger_update_booking_timestamps ON public.inspection_bookings;
CREATE TRIGGER trigger_update_booking_timestamps
  BEFORE UPDATE ON public.inspection_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_booking_timestamps();

-- Create function to update time slot booking counts
CREATE OR REPLACE FUNCTION update_time_slot_bookings()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle INSERT (new booking)
  IF TG_OP = 'INSERT' AND NEW.time_slot_id IS NOT NULL AND NEW.status = 'scheduled' THEN
    UPDATE public.inspection_time_slots 
    SET current_bookings = current_bookings + 1,
        is_available = (current_bookings + 1) < max_bookings
    WHERE id = NEW.time_slot_id;
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE (status change)
  IF TG_OP = 'UPDATE' AND OLD.time_slot_id = NEW.time_slot_id THEN
    -- If booking was cancelled or completed, decrease count
    IF OLD.status = 'scheduled' AND NEW.status IN ('cancelled', 'completed_pass', 'completed_fail', 'completed_incomplete', 'no_show') THEN
      UPDATE public.inspection_time_slots 
      SET current_bookings = GREATEST(0, current_bookings - 1),
          is_available = (GREATEST(0, current_bookings - 1)) < max_bookings
      WHERE id = OLD.time_slot_id;
    END IF;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE (booking removed)
  IF TG_OP = 'DELETE' AND OLD.time_slot_id IS NOT NULL AND OLD.status = 'scheduled' THEN
    UPDATE public.inspection_time_slots 
    SET current_bookings = GREATEST(0, current_bookings - 1),
        is_available = (GREATEST(0, current_bookings - 1)) < max_bookings
    WHERE id = OLD.time_slot_id;
    RETURN OLD;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update time slot counts
DROP TRIGGER IF EXISTS trigger_update_time_slot_bookings ON public.inspection_bookings;
CREATE TRIGGER trigger_update_time_slot_bookings
  AFTER INSERT OR UPDATE OR DELETE ON public.inspection_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_time_slot_bookings();

-- Create function to validate booking dates and times
CREATE OR REPLACE FUNCTION validate_inspection_booking(
  p_scheduled_date DATE,
  p_start_time TIME,
  p_end_time TIME
)
RETURNS TABLE (
  is_valid BOOLEAN,
  error_message TEXT
) AS $$
BEGIN
  -- Check if date is in the future
  IF p_scheduled_date <= CURRENT_DATE THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'Inspection date must be in the future' as error_message;
    RETURN;
  END IF;
  
  -- Check if date is a weekday (Monday-Friday)
  IF EXTRACT(DOW FROM p_scheduled_date) NOT BETWEEN 1 AND 5 THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'Inspections are only available Monday through Friday' as error_message;
    RETURN;
  END IF;
  
  -- Check if time is within business hours (7 AM - 6 PM)
  IF p_start_time < '07:00'::TIME OR p_end_time > '18:00'::TIME THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'Inspections are only available between 7:00 AM and 6:00 PM' as error_message;
    RETURN;
  END IF;
  
  -- Check if end time is after start time
  IF p_end_time <= p_start_time THEN
    RETURN QUERY SELECT 
      false as is_valid, 
      'End time must be after start time' as error_message;
    RETURN;
  END IF;
  
  -- All validations passed
  RETURN QUERY SELECT 
    true as is_valid, 
    NULL::TEXT as error_message;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Generate time slots for the next 3 months (Monday-Friday, 7 AM - 6 PM, 2-hour slots)
-- Mock data: 60% of weekdays are available
DO $$
DECLARE
  current_date DATE := CURRENT_DATE + INTERVAL '1 day'; -- Start tomorrow
  end_date DATE := CURRENT_DATE + INTERVAL '3 months';
  slot_start TIME;
  slot_end TIME;
  is_available BOOLEAN;
BEGIN
  WHILE current_date <= end_date LOOP
    -- Only create slots for weekdays
    IF EXTRACT(DOW FROM current_date) BETWEEN 1 AND 5 THEN
      -- Create 2-hour time slots from 7 AM to 6 PM
      slot_start := '07:00'::TIME;
      
      WHILE slot_start < '16:00'::TIME LOOP -- Last slot starts at 4 PM, ends at 6 PM
        slot_end := slot_start + INTERVAL '2 hours';
        
        -- Mock availability: 60% chance of being available
        is_available := (RANDOM() < 0.6);
        
        INSERT INTO public.inspection_time_slots (
          date,
          start_time,
          end_time,
          is_available,
          max_bookings,
          current_bookings
        ) VALUES (
          current_date,
          slot_start,
          slot_end,
          is_available,
          1, -- One booking per slot
          0
        );
        
        slot_start := slot_start + INTERVAL '2 hours';
      END LOOP;
    END IF;
    
    current_date := current_date + INTERVAL '1 day';
  END LOOP;
END $$;

-- Insert demo inspection bookings
DO $$
DECLARE
  demo_user_id UUID;
  demo_slot_id UUID;
BEGIN
  -- Get a demo user
  SELECT id INTO demo_user_id FROM auth.users LIMIT 1;
  
  -- Get an available time slot
  SELECT id INTO demo_slot_id 
  FROM public.inspection_time_slots 
  WHERE is_available = true 
  AND date > CURRENT_DATE 
  ORDER BY date, start_time 
  LIMIT 1;
  
  IF demo_user_id IS NOT NULL AND demo_slot_id IS NOT NULL THEN
    INSERT INTO public.inspection_bookings (
      permit_number,
      inspection_type,
      inspection_address,
      inspection_city,
      inspection_postal_code,
      scheduled_date,
      scheduled_start_time,
      scheduled_end_time,
      time_slot_id,
      contact_name,
      contact_phone,
      contact_email,
      site_contact_name,
      site_contact_phone,
      booked_by,
      special_instructions
    ) 
    SELECT 
      'WP2024001',
      'rough_in',
      '123 Main Street',
      'Halifax',
      'B3H 2Y8',
      ts.date,
      ts.start_time,
      ts.end_time,
      ts.id,
      'John Smith',
      '902-555-0123',
      'john@example.com',
      'John Smith',
      '902-555-0123',
      demo_user_id,
      'Please call upon arrival. Site access through rear entrance.'
    FROM public.inspection_time_slots ts
    WHERE ts.id = demo_slot_id;
  END IF;
END $$;