import { z } from 'zod';

// Electrical products options
export const ELECTRICAL_PRODUCTS = [
  'Panel Upgrade',
  'Service Upgrade', 
  'New Outlets',
  'Lighting',
  'HVAC',
  'Hot Water Tank',
  'Pool/Spa',
  'Generator',
  'EV Charger',
  'Solar Panels',
  'Heat Pump',
  'Other'
] as const;

// Inspection types
export const INSPECTION_TYPES = [
  'Rough-in Inspection',
  'Final Inspection',
  'Service Inspection',
  'Partial Inspection',
  'Re-inspection'
] as const;

// Construction types
export const CONSTRUCTION_TYPES = [
  'New Construction',
  'Renovation',
  'Addition',
  'Repair',
  'Upgrade'
] as const;

// Section 1 - Site Information
export const siteInformationSchema = z.object({
  customer_first_name: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, apostrophes, and hyphens'),
    
  customer_last_name: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, apostrophes, and hyphens'),
    
  lot_civic_number: z
    .string()
    .min(1, 'Lot/Civic number is required')
    .max(20, 'Lot/Civic number must not exceed 20 characters'),
    
  street_name: z
    .string()
    .min(1, 'Street name is required')
    .min(3, 'Street name must be at least 3 characters')
    .max(100, 'Street name must not exceed 100 characters'),
    
  city_town: z
    .string()
    .min(1, 'City/Town is required')
    .min(2, 'City/Town must be at least 2 characters')
    .max(50, 'City/Town must not exceed 50 characters'),
    
  site_direction: z
    .string()
    .max(200, 'Site direction must not exceed 200 characters')
    .optional()
});

// Section 2 - Contractor Information
export const contractorInformationSchema = z.object({
  company_name: z
    .string()
    .min(1, 'Company name is required')
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must not exceed 100 characters'),
    
  electrician_name: z
    .string()
    .min(1, 'Electrician name is required')
    .min(2, 'Electrician name must be at least 2 characters')
    .max(100, 'Electrician name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Electrician name can only contain letters, spaces, apostrophes, and hyphens'),
    
  certificate_number: z
    .string()
    .min(1, 'Certificate number is required')
    .min(3, 'Certificate number must be at least 3 characters')
    .max(20, 'Certificate number must not exceed 20 characters')
    .regex(/^[A-Z0-9]+$/, 'Certificate number can only contain uppercase letters and numbers'),
    
  certificate_expiration_date: z
    .string()
    .min(1, 'Certificate expiration date is required')
    .refine((date) => {
      const expirationDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return expirationDate > today;
    }, 'Certificate must not be expired')
    .refine((date) => {
      const expirationDate = new Date(date);
      const futureLimit = new Date();
      futureLimit.setFullYear(futureLimit.getFullYear() + 10);
      return expirationDate <= futureLimit;
    }, 'Certificate expiration date seems too far in the future'),
    
  contractor_email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(100, 'Email must not exceed 100 characters'),
    
  contractor_phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})$/, 
           'Please enter a valid North American phone number (e.g., 902-555-0123)'),
    
  contractor_permit_number: z
    .string()
    .max(30, 'Permit number must not exceed 30 characters')
    .optional()
});

// Section 3 - Inspection Details  
export const inspectionDetailsSchema = z.object({
  service_type: z.enum(['existing', 'new'], {
    required_error: 'Service type is required'
  }),
  
  amps: z
    .number({
      required_error: 'Amps is required',
      invalid_type_error: 'Amps must be a number'
    })
    .int('Amps must be a whole number')
    .min(15, 'Amps must be at least 15')
    .max(1000, 'Amps must not exceed 1000'),
    
  volts: z
    .number({
      required_error: 'Volts is required',
      invalid_type_error: 'Volts must be a number'
    })
    .int('Volts must be a whole number')
    .min(120, 'Volts must be at least 120')
    .max(600, 'Volts must not exceed 600'),
    
  classification: z.enum(['residential', 'commercial'], {
    required_error: 'Classification is required'
  }),
  
  electrical_products: z
    .array(z.enum(ELECTRICAL_PRODUCTS))
    .min(1, 'Please select at least one electrical product'),
    
  inspection_type: z.enum(INSPECTION_TYPES, {
    required_error: 'Inspection type is required'
  }),
  
  construction_type: z.enum(CONSTRUCTION_TYPES, {
    required_error: 'Construction type is required'
  }),
  
  estimated_installed_value: z
    .number({
      required_error: 'Estimated installed value is required',
      invalid_type_error: 'Estimated installed value must be a number'
    })
    .min(0, 'Estimated installed value must be non-negative')
    .max(10000000, 'Estimated installed value seems too high'),
    
  requested_inspection_date: z
    .string()
    .min(1, 'Requested inspection date is required')
    .refine((date) => {
      const inspectionDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return inspectionDate >= today;
    }, 'Inspection date must be today or in the future')
    .refine((date) => {
      const inspectionDate = new Date(date);
      const maxDate = new Date();
      maxDate.setMonth(maxDate.getMonth() + 6);
      return inspectionDate <= maxDate;
    }, 'Inspection date must be within the next 6 months')
});

// Complete permit request schema
export const permitRequestSchema = z.object({
  ...siteInformationSchema.shape,
  ...contractorInformationSchema.shape,
  ...inspectionDetailsSchema.shape
});

// Type definitions
export type SiteInformation = z.infer<typeof siteInformationSchema>;
export type ContractorInformation = z.infer<typeof contractorInformationSchema>;
export type InspectionDetails = z.infer<typeof inspectionDetailsSchema>;
export type PermitRequest = z.infer<typeof permitRequestSchema>;

// Helper function to check certificate expiration status
export const checkCertificateExpiration = (expirationDate: string) => {
  const expDate = new Date(expirationDate);
  const today = new Date();
  const daysDiff = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
  
  return {
    isExpired: daysDiff < 0,
    isExpiringSoon: daysDiff >= 0 && daysDiff <= 60,
    daysUntilExpiration: daysDiff,
    status: daysDiff < 0 ? 'expired' : 
            daysDiff <= 60 ? 'expiring-soon' : 
            'valid'
  };
};

// Helper function to format phone number
export const formatPhoneNumber = (phone: string) => {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  return phone;
};