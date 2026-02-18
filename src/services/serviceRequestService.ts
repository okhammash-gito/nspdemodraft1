
import { ProjectManager, Contact, BillingInformation } from '@/types/contact';

export interface ServiceRequestData {
  // Basic service information
  serviceType: string;
  serviceAddress: string;
  projectDetails: any;
  
  // Enhanced contact and billing information
  builderProjectManager?: ProjectManager;
  pseProjectManager?: ProjectManager;
  contacts: Contact[];
  billingInformation?: BillingInformation;
  
  // Submission metadata
  submissionDate: string;
  requestId: string;
}

export const createServiceRequest = (data: ServiceRequestData): Promise<string> => {
  // Simulate API call to create service request
  return new Promise((resolve) => {
    setTimeout(() => {
      const requestId = `SR-${Date.now()}`;
      console.log('Service request created:', { ...data, requestId });
      
      // In a real implementation, this would:
      // 1. Save to database
      // 2. Send notifications to all contacts
      // 3. Assign PSE project manager
      // 4. Create initial project timeline
      // 5. Send confirmation emails
      
      resolve(requestId);
    }, 1000);
  });
};

export const assignPSEProjectManager = (serviceType: string, serviceAddress: string): ProjectManager | null => {
  // Simulate auto-assignment logic based on service area and type
  const managers: ProjectManager[] = [
    {
      id: 'pse-pm-1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@pse.com',
      phone: '(206) 555-0123',
      company: 'Puget Sound Energy',
      territory: 'Seattle Metro',
      experience: '8 years'
    },
    {
      id: 'pse-pm-2',
      name: 'Michael Chen',
      email: 'michael.chen@pse.com',
      phone: '(425) 555-0456',
      company: 'Puget Sound Energy',
      territory: 'Eastside',
      experience: '12 years'
    },
    {
      id: 'pse-pm-3',
      name: 'Jennifer Martinez',
      email: 'jennifer.martinez@pse.com',
      phone: '(253) 555-0789',
      company: 'Puget Sound Energy',
      territory: 'South Sound',
      experience: '6 years'
    }
  ];

  // Simple assignment logic - in real implementation this would be more sophisticated
  if (serviceAddress.toLowerCase().includes('seattle')) {
    return managers[0];
  } else if (serviceAddress.toLowerCase().includes('bellevue') || serviceAddress.toLowerCase().includes('redmond')) {
    return managers[1];
  } else if (serviceAddress.toLowerCase().includes('tacoma') || serviceAddress.toLowerCase().includes('kent')) {
    return managers[2];
  }

  // Default assignment
  return managers[0];
};

export const validateServiceRequest = (data: Partial<ServiceRequestData>): string[] => {
  const errors: string[] = [];

  // Basic validation
  if (!data.serviceType) errors.push('Service type is required');
  if (!data.serviceAddress) errors.push('Service address is required');

  // Builder PM validation
  if (!data.builderProjectManager?.name) errors.push('Builder project manager name is required');
  if (!data.builderProjectManager?.email) errors.push('Builder project manager email is required');
  if (!data.builderProjectManager?.phone) errors.push('Builder project manager phone is required');
  if (!data.builderProjectManager?.company) errors.push('Builder project manager company is required');

  // Billing validation
  if (data.billingInformation) {
    const billing = data.billingInformation;
    if (!billing.billingContact?.name) errors.push('Billing contact name is required');
    if (!billing.billingContact?.email) errors.push('Billing contact email is required');
    if (!billing.billingContact?.phone) errors.push('Billing contact phone is required');
    if (!billing.paymentMethod) errors.push('Payment method is required');
    if (!billing.ongoingBillingPreference) errors.push('Billing frequency is required');
    
    if (!billing.billingAddress?.sameAsServiceAddress) {
      if (!billing.billingAddress?.street) errors.push('Billing street address is required');
      if (!billing.billingAddress?.city) errors.push('Billing city is required');
      if (!billing.billingAddress?.state) errors.push('Billing state is required');
      if (!billing.billingAddress?.zipCode) errors.push('Billing ZIP code is required');
    }
  }

  return errors;
};

export const sendNotifications = async (data: ServiceRequestData): Promise<void> => {
  // Simulate sending notifications to all stakeholders
  const notifications = [];

  // Notify builder PM
  if (data.builderProjectManager) {
    notifications.push({
      to: data.builderProjectManager.email,
      subject: `Service Request Confirmation - ${data.requestId}`,
      type: 'builder_pm_confirmation'
    });
  }

  // Notify PSE PM
  if (data.pseProjectManager) {
    notifications.push({
      to: data.pseProjectManager.email,
      subject: `New Service Request Assignment - ${data.requestId}`,
      type: 'pse_pm_assignment'
    });
  }

  // Notify billing contact
  if (data.billingInformation?.billingContact) {
    notifications.push({
      to: data.billingInformation.billingContact.email,
      subject: `Billing Setup Confirmation - ${data.requestId}`,
      type: 'billing_confirmation'
    });
  }

  // Notify additional contacts
  data.contacts.forEach(contact => {
    notifications.push({
      to: contact.email,
      subject: `Project Communication Setup - ${data.requestId}`,
      type: 'contact_notification'
    });
  });

  console.log('Notifications sent:', notifications);
  
  // In real implementation, this would send actual emails/SMS
  return Promise.resolve();
};
