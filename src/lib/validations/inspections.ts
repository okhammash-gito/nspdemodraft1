import { z } from 'zod';

// Inspection types
export const INSPECTION_TYPES = [
  {
    value: 'rough_in',
    label: 'Rough-In Inspection',
    description: 'Inspection of electrical wiring and components before walls are closed up. Required before drywall installation.'
  },
  {
    value: 'final',
    label: 'Final Inspection',
    description: 'Final inspection of completed electrical installation including all fixtures, outlets, and panels. Required before electrical service activation.'
  }
] as const;

// Inspection booking schema
export const inspectionBookingSchema = z.object({
  // Step 1: Inspection Type
  inspection_type: z.enum(['rough_in', 'final'], {
    required_error: 'Please select an inspection type'
  }),
  
  // Step 2: Permit Information
  permit_number: z
    .string()
    .min(1, 'Permit number is required')
    .max(20, 'Permit number must not exceed 20 characters')
    .regex(/^[A-Z0-9\-]+$/, 'Permit number can only contain uppercase letters, numbers, and hyphens'),
    
  // Step 3: Scheduling
  scheduled_date: z
    .string()
    .min(1, 'Inspection date is required')
    .refine((date) => {
      const inspectionDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return inspectionDate > today;
    }, 'Inspection date must be in the future')
    .refine((date) => {
      const inspectionDate = new Date(date);
      const dayOfWeek = inspectionDate.getDay();
      return dayOfWeek >= 1 && dayOfWeek <= 5; // Monday to Friday
    }, 'Inspections are only available Monday through Friday'),
    
  time_slot_id: z
    .string()
    .min(1, 'Please select a time slot'),
    
  // Step 4: Contact Information
  contact_name: z
    .string()
    .min(1, 'Contact name is required')
    .min(2, 'Contact name must be at least 2 characters')
    .max(100, 'Contact name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Contact name can only contain letters, spaces, apostrophes, and hyphens'),
    
  contact_phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^(\+?1[-.\s]?)?(\(?([0-9]{3})\)?[-.\s]?)?([0-9]{3})[-.\s]?([0-9]{4})$/, 
           'Please enter a valid North American phone number (e.g., 902-555-0123)'),
    
  contact_email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(100, 'Email must not exceed 100 characters'),
    
  // Step 5: Site Information
  inspection_address: z
    .string()
    .min(1, 'Inspection address is required')
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must not exceed 200 characters'),
    
  inspection_city: z
    .string()
    .min(1, 'City is required')
    .min(2, 'City must be at least 2 characters')
    .max(50, 'City must not exceed 50 characters'),
    
  inspection_postal_code: z
    .string()
    .regex(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, 'Please enter a valid Canadian postal code (e.g., B3H 2Y8)')
    .transform((code) => code.toUpperCase().replace(/\s/g, ' '))
    .optional(),
    
  site_contact_name: z
    .string()
    .max(100, 'Site contact name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]*$/, 'Site contact name can only contain letters, spaces, apostrophes, and hyphens')
    .optional(),
    
  site_contact_phone: z
    .string()
    .regex(/^(\+?1[-.\s]?)?(\(?([0-9]{3})\)?[-.\s]?)?([0-9]{3})[-.\s]?([0-9]{4})?$/, 
           'Please enter a valid North American phone number (e.g., 902-555-0123)')
    .optional()
    .or(z.literal('')),
    
  special_instructions: z
    .string()
    .max(500, 'Special instructions must not exceed 500 characters')
    .optional()
});

// Time slot interface
export interface TimeSlot {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
  current_bookings: number;
  max_bookings: number;
}

// Booking interface
export interface InspectionBooking {
  id?: string;
  booking_reference?: string;
  permit_number: string;
  inspection_type: 'rough_in' | 'final';
  inspection_address: string;
  inspection_city: string;
  inspection_postal_code?: string;
  scheduled_date: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  time_slot_id: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  site_contact_name?: string;
  site_contact_phone?: string;
  special_instructions?: string;
  status?: string;
  booked_at?: string;
  updated_at?: string;
}

// Type definitions
export type InspectionBookingData = z.infer<typeof inspectionBookingSchema>;

// Helper function to format time for display
export const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${minutes} ${ampm}`;
};

// Helper function to format time slot for display
export const formatTimeSlot = (startTime: string, endTime: string) => {
  return `${formatTime(startTime)} - ${formatTime(endTime)}`;
};

// Helper function to check if cancellation is within 24 hours
export const isWithin24Hours = (scheduledDate: string, startTime: string) => {
  const scheduledDateTime = new Date(`${scheduledDate}T${startTime}`);
  const now = new Date();
  const timeDifference = scheduledDateTime.getTime() - now.getTime();
  const hoursDifference = timeDifference / (1000 * 3600);
  
  return hoursDifference <= 24 && hoursDifference > 0;
};

// Helper function to get next available date (excluding weekends)
export const getNextAvailableDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // If tomorrow is weekend, move to Monday
  const dayOfWeek = tomorrow.getDay();
  if (dayOfWeek === 0) { // Sunday
    tomorrow.setDate(tomorrow.getDate() + 1);
  } else if (dayOfWeek === 6) { // Saturday
    tomorrow.setDate(tomorrow.getDate() + 2);
  }
  
  return tomorrow.toISOString().split('T')[0];
};

// Helper function to validate permit number exists
export const validatePermitNumber = async (permitNumber: string, supabase: any) => {
  const { data, error } = await supabase
    .from('permit_requests')
    .select('id, permit_number, status')
    .eq('permit_number', permitNumber)
    .single();
    
  if (error || !data) {
    return {
      isValid: false,
      message: 'Permit number not found. Please verify the permit number or proceed without linking to a permit.'
    };
  }
  
  if (data.status === 'permit_closed') {
    return {
      isValid: false,
      message: 'This permit has been closed and cannot have new inspections scheduled.'
    };
  }
  
  return {
    isValid: true,
    message: `Linked to permit ${data.permit_number}`,
    permitData: data
  };
};

// Preparation notes for different inspection types
export const getPreparationNotes = (inspectionType: 'rough_in' | 'final') => {
  switch (inspectionType) {
    case 'rough_in':
      return [
        'Ensure all electrical wiring is complete and accessible',
        'Remove any insulation covering electrical components',
        'Have electrical permits and plans available on site',
        'Ensure safe access to all areas requiring inspection',
        'All electrical boxes should be installed and properly secured'
      ];
    case 'final':
      return [
        'All electrical work must be complete including fixtures and outlets',
        'Ensure electrical panel is properly labeled',
        'Have electrical permits and inspection certificates available',
        'All areas should be cleaned and accessible for inspection',
        'Test all electrical components before inspection'
      ];
    default:
      return [];
  }
};