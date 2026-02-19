import { z } from 'zod';

// Contact Information schema
export const contactInformationSchema = z.object({
  contact_name: z
    .string()
    .min(1, 'Contact name is required')
    .min(2, 'Contact name must be at least 2 characters')
    .max(100, 'Contact name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Contact name can only contain letters, spaces, apostrophes, and hyphens'),
    
  business_name: z
    .string()
    .max(100, 'Business name must not exceed 100 characters')
    .optional(),
    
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
    
  nsp_account_number: z
    .string()
    .max(20, 'NSP account number must not exceed 20 characters')
    .optional()
});

// Location Details schema
export const locationDetailsSchema = z.object({
  nearest_civic_address: z
    .string()
    .min(1, 'Nearest civic address is required')
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must not exceed 200 characters'),
    
  city: z
    .string()
    .min(1, 'City is required')
    .min(2, 'City must be at least 2 characters')
    .max(50, 'City must not exceed 50 characters'),
    
  postal_code: z
    .string()
    .min(1, 'Postal code is required')
    .regex(/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, 'Please enter a valid Canadian postal code (e.g., B3H 2Y8)')
    .transform((code) => code.toUpperCase().replace(/\s/g, ' '))
});

// Service Requirements schema
export const serviceRequirementsSchema = z.object({
  halifax_water_request: z
    .boolean({
      required_error: 'Please specify if Halifax Water request is needed'
    }),
    
  overhead_safe_clearance: z
    .boolean({
      required_error: 'Please specify if overhead safe clearance is needed'
    }),
    
  locate_required_date: z
    .string()
    .min(1, 'Locate required date is required')
    .refine((date) => {
      const locateDate = new Date(date);
      const minDate = new Date();
      minDate.setDate(minDate.getDate() + 2); // At least 2 days from now
      minDate.setHours(0, 0, 0, 0);
      return locateDate >= minDate;
    }, 'Locate required date must be at least 2 business days from today')
    .refine((date) => {
      const locateDate = new Date(date);
      const maxDate = new Date();
      maxDate.setMonth(maxDate.getMonth() + 6); // Within 6 months
      return locateDate <= maxDate;
    }, 'Locate required date must be within the next 6 months'),
    
  work_start_date: z
    .string()
    .min(1, 'Work start date is required')
    .refine((date) => {
      const workDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return workDate >= today;
    }, 'Work start date must be today or in the future')
    .refine((date) => {
      const workDate = new Date(date);
      const maxDate = new Date();
      maxDate.setFullYear(maxDate.getFullYear() + 1); // Within 1 year
      return workDate <= maxDate;
    }, 'Work start date must be within the next year')
}).refine((data) => {
  const locateDate = new Date(data.locate_required_date);
  const workDate = new Date(data.work_start_date);
  return workDate > locateDate;
}, {
  message: 'Work start date must be after locate required date',
  path: ['work_start_date']
});

// Site Details schema
export const siteDetailsSchema = z.object({
  site_contact_name: z
    .string()
    .min(1, 'Site contact name is required')
    .min(2, 'Site contact name must be at least 2 characters')
    .max(100, 'Site contact name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Site contact name can only contain letters, spaces, apostrophes, and hyphens'),
    
  site_contact_phone: z
    .string()
    .min(1, 'Site contact phone is required')
    .regex(/^(\+?1[-.\s]?)?(\(?([0-9]{3})\)?[-.\s]?)?([0-9]{3})[-.\s]?([0-9]{4})$/, 
           'Please enter a valid North American phone number (e.g., 902-555-0123)'),
    
  work_description: z
    .string()
    .min(1, 'Work description is required')
    .min(10, 'Work description must be at least 10 characters')
    .max(1000, 'Work description must not exceed 1000 characters'),
    
  location_map_filename: z
    .string()
    .optional(),
    
  location_map_url: z
    .string()
    .url('Invalid file URL')
    .optional(),
    
  is_emergency: z
    .boolean()
    .default(false)
});

// Complete cable locate request schema
export const cableLocateRequestSchema = z.object({
  ...contactInformationSchema.shape,
  ...locationDetailsSchema.shape,
  ...serviceRequirementsSchema.shape,
  ...siteDetailsSchema.shape
});

// Type definitions
export type ContactInformation = z.infer<typeof contactInformationSchema>;
export type LocationDetails = z.infer<typeof locationDetailsSchema>;
export type ServiceRequirements = z.infer<typeof serviceRequirementsSchema>;
export type SiteDetails = z.infer<typeof siteDetailsSchema>;
export type CableLocateRequest = z.infer<typeof cableLocateRequestSchema>;

// Helper function to format phone number
export const formatPhoneNumber = (phone: string) => {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  return phone;
};

// Helper function to format postal code
export const formatPostalCode = (postalCode: string) => {
  const cleaned = postalCode.replace(/\s/g, '').toUpperCase();
  if (cleaned.length === 6) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
  }
  return postalCode;
};

// Helper function to validate file upload
export const validateMapUpload = (file: File) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a JPG or PNG image file'
    };
  }
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 5MB'
    };
  }
  
  return {
    valid: true,
    error: null
  };
};

// Helper function to calculate business days
export const addBusinessDays = (startDate: Date, businessDays: number) => {
  const result = new Date(startDate);
  let daysAdded = 0;
  
  while (daysAdded < businessDays) {
    result.setDate(result.getDate() + 1);
    const dayOfWeek = result.getDay();
    
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      daysAdded++;
    }
  }
  
  return result;
};

// Helper function to get minimum locate date (2 business days from today)
export const getMinimumLocateDate = () => {
  const today = new Date();
  return addBusinessDays(today, 2);
};