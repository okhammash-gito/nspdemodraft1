
export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  company?: string;
  isEmergencyContact?: boolean;
}

export interface ProjectManager {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  territory?: string;
  experience?: string;
}

export interface BillingInformation {
  billingContact: Contact;
  billingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    sameAsServiceAddress: boolean;
  };
  paymentMethod: 'invoice' | 'credit_card' | 'ach' | 'check';
  purchaseOrderNumber?: string;
  taxExempt: boolean;
  taxExemptDocumentUrl?: string;
  ongoingBillingPreference: 'monthly' | 'quarterly' | 'annually';
  constructionBillingContact?: Contact;
}
