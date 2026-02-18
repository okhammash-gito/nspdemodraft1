
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle, User, Building, Mail, Phone, MapPin, 
  CreditCard, FileText, Users 
} from 'lucide-react';
import { ProjectManager, Contact, BillingInformation } from '@/types/contact';

interface ConfirmationStepProps {
  serviceType: string;
  serviceAddress: string;
  builderProjectManager?: ProjectManager;
  pseProjectManager?: ProjectManager;
  contacts: Contact[];
  billingInformation?: BillingInformation;
  projectDetails: any; // This would contain the technical details from previous steps
}

const ConfirmationStep: React.FC<ConfirmationStepProps> = ({
  serviceType,
  serviceAddress,
  builderProjectManager,
  pseProjectManager,
  contacts,
  billingInformation,
  projectDetails
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
        <h2 className="text-2xl font-bold tracking-tight">Review & Confirm</h2>
        <p className="text-muted-foreground">
          Please review all information before submitting your service request
        </p>
      </div>

      {/* Service Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Service Request Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Service Type</span>
            <Badge variant="outline">{serviceType}</Badge>
          </div>
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium">Service Address</span>
            <span className="text-sm text-right">{serviceAddress}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Request Date</span>
            <span className="text-sm">{new Date().toLocaleDateString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* Project Managers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Project Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* PSE Project Manager */}
          <div>
            <h4 className="font-medium mb-2">PSE Project Manager</h4>
            {pseProjectManager ? (
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="font-medium">{pseProjectManager.name}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {pseProjectManager.email}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {pseProjectManager.phone}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Will be assigned after submission</p>
            )}
          </div>

          <Separator />

          {/* Builder Project Manager */}
          <div>
            <h4 className="font-medium mb-2">Builder Project Manager</h4>
            {builderProjectManager ? (
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="font-medium">{builderProjectManager.name}</p>
                <p className="text-sm text-muted-foreground">{builderProjectManager.company}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {builderProjectManager.email}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {builderProjectManager.phone}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not specified</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Additional Contacts */}
      {contacts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Additional Contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.email}</p>
                    {contact.phone && <p className="text-sm text-muted-foreground">{contact.phone}</p>}
                  </div>
                  <Badge variant="outline">{contact.role}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Information */}
      {billingInformation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Billing Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Billing Contact */}
            <div>
              <h4 className="font-medium mb-2">Billing Contact</h4>
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="font-medium">{billingInformation.billingContact?.name}</p>
                <p className="text-sm text-muted-foreground">{billingInformation.billingContact?.company}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {billingInformation.billingContact?.email}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {billingInformation.billingContact?.phone}
                </p>
              </div>
            </div>

            <Separator />

            {/* Billing Address */}
            <div>
              <h4 className="font-medium mb-2">Billing Address</h4>
              <div className="bg-muted/50 p-3 rounded-lg">
                {billingInformation.billingAddress?.sameAsServiceAddress ? (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Same as service address
                  </p>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {billingInformation.billingAddress?.street}
                    </p>
                    <p className="ml-4">
                      {billingInformation.billingAddress?.city}, {billingInformation.billingAddress?.state} {billingInformation.billingAddress?.zipCode}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="font-medium mb-1">Payment Method</h5>
                <p className="text-sm text-muted-foreground capitalize">
                  {billingInformation.paymentMethod?.replace('_', ' ')}
                </p>
              </div>
              <div>
                <h5 className="font-medium mb-1">Billing Frequency</h5>
                <p className="text-sm text-muted-foreground capitalize">
                  {billingInformation.ongoingBillingPreference}
                </p>
              </div>
              {billingInformation.purchaseOrderNumber && (
                <div>
                  <h5 className="font-medium mb-1">Purchase Order</h5>
                  <p className="text-sm text-muted-foreground">
                    {billingInformation.purchaseOrderNumber}
                  </p>
                </div>
              )}
              {billingInformation.taxExempt && (
                <div>
                  <h5 className="font-medium mb-1">Tax Status</h5>
                  <Badge variant="outline">Tax Exempt</Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Next Steps
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <p className="text-sm">After submission, you can expect:</p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4">
              <li>• Immediate email confirmation to all contacts</li>
              <li>• PSE project manager assignment within 1 business day</li>
              <li>• Initial project review and timeline within 2-3 business days</li>
              <li>• Project kickoff meeting scheduled within 1 week</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfirmationStep;
