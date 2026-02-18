import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ArrowRight, CreditCard, FileText, Upload, DollarSign } from 'lucide-react';
import { BillingInformation, Contact } from '@/types/contact';

interface BillingStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const BillingStep: React.FC<BillingStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const billingInformation = formData.billing || {};
  const serviceAddress = formData.projectDetails?.serviceAddress || '';

  const onBillingInfoChange = (billingInfo: BillingInformation) => {
    updateFormData({ billing: billingInfo });
  };

  const updateBillingInfo = (field: string, value: any) => {
    const updated = {
      ...billingInformation,
      [field]: value
    } as BillingInformation;
    onBillingInfoChange(updated);
  };

  const updateBillingContact = (field: keyof Contact, value: string) => {
    const updatedContact = {
      ...billingInformation?.billingContact,
      id: billingInformation?.billingContact?.id || `billing-contact-${Date.now()}`,
      [field]: value
    } as Contact;
    
    updateBillingInfo('billingContact', updatedContact);
  };

  const updateBillingAddress = (field: string, value: any) => {
    const updatedAddress = {
      ...billingInformation?.billingAddress,
      [field]: value
    };
    updateBillingInfo('billingAddress', updatedAddress);
  };

  const handleSameAsServiceAddress = (checked: boolean) => {
    if (checked && serviceAddress) {
      const addressParts = serviceAddress.split(',');
      updateBillingAddress('sameAsServiceAddress', true);
      updateBillingAddress('street', addressParts[0]?.trim() || '');
      updateBillingAddress('city', addressParts[1]?.trim() || '');
      updateBillingAddress('state', addressParts[2]?.trim().split(' ')[0] || '');
      updateBillingAddress('zipCode', addressParts[2]?.trim().split(' ')[1] || '');
    } else {
      updateBillingAddress('sameAsServiceAddress', false);
    }
  };

  const handleContinue = () => {
    onNext();
  };

  const isFormValid = billingInformation?.billingContact?.name && 
                     billingInformation?.billingContact?.email && 
                     billingInformation?.paymentMethod;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Billing Information</h2>
            <p className="text-gray-600">
              Configure billing contacts, payment preferences, and related details
            </p>
          </div>

          {/* Billing Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Billing Contact
              </CardTitle>
              <CardDescription>
                Primary contact for billing and payment related communications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billing-contact-name">Contact Name *</Label>
                  <Input
                    id="billing-contact-name"
                    value={billingInformation?.billingContact?.name || ''}
                    onChange={(e) => updateBillingContact('name', e.target.value)}
                    placeholder="Enter billing contact name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing-contact-company">Company *</Label>
                  <Input
                    id="billing-contact-company"
                    value={billingInformation?.billingContact?.company || ''}
                    onChange={(e) => updateBillingContact('company', e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing-contact-email">Email Address *</Label>
                  <Input
                    id="billing-contact-email"
                    type="email"
                    value={billingInformation?.billingContact?.email || ''}
                    onChange={(e) => updateBillingContact('email', e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing-contact-phone">Phone Number *</Label>
                  <Input
                    id="billing-contact-phone"
                    type="tel"
                    value={billingInformation?.billingContact?.phone || ''}
                    onChange={(e) => updateBillingContact('phone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Billing Address */}
          <Card>
            <CardHeader>
              <CardTitle>Billing Address</CardTitle>
              <CardDescription>
                Address where billing statements should be sent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="same-as-service"
                  checked={billingInformation?.billingAddress?.sameAsServiceAddress || false}
                  onCheckedChange={handleSameAsServiceAddress}
                />
                <Label htmlFor="same-as-service">Same as service address</Label>
              </div>
              
              {!billingInformation?.billingAddress?.sameAsServiceAddress && (
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="billing-street">Street Address *</Label>
                    <Input
                      id="billing-street"
                      value={billingInformation?.billingAddress?.street || ''}
                      onChange={(e) => updateBillingAddress('street', e.target.value)}
                      placeholder="Enter street address"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="billing-city">City *</Label>
                      <Input
                        id="billing-city"
                        value={billingInformation?.billingAddress?.city || ''}
                        onChange={(e) => updateBillingAddress('city', e.target.value)}
                        placeholder="Enter city"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billing-state">State *</Label>
                      <Input
                        id="billing-state"
                        value={billingInformation?.billingAddress?.state || ''}
                        onChange={(e) => updateBillingAddress('state', e.target.value)}
                        placeholder="Enter state"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billing-zip">ZIP Code *</Label>
                      <Input
                        id="billing-zip"
                        value={billingInformation?.billingAddress?.zipCode || ''}
                        onChange={(e) => updateBillingAddress('zipCode', e.target.value)}
                        placeholder="Enter ZIP code"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Preferences
              </CardTitle>
              <CardDescription>
                Configure payment methods and billing preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="payment-method">Preferred Payment Method *</Label>
                  <Select 
                    value={billingInformation?.paymentMethod || ''} 
                    onValueChange={(value) => updateBillingInfo('paymentMethod', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invoice">Invoice/Net Terms</SelectItem>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="ach">ACH/Bank Transfer</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing-frequency">Billing Frequency *</Label>
                  <Select 
                    value={billingInformation?.ongoingBillingPreference || ''} 
                    onValueChange={(value) => updateBillingInfo('ongoingBillingPreference', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select billing frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="annually">Annually</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Construction Billing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Construction Billing
              </CardTitle>
              <CardDescription>
                Special billing contact for construction-related charges
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="construction-billing-name">Construction Billing Contact</Label>
                  <Input
                    id="construction-billing-name"
                    value={billingInformation?.constructionBillingContact?.name || ''}
                    onChange={(e) => {
                      const updatedContact = {
                        ...billingInformation?.constructionBillingContact,
                        id: billingInformation?.constructionBillingContact?.id || `construction-billing-${Date.now()}`,
                        name: e.target.value,
                        role: 'Construction Billing'
                      } as Contact;
                      updateBillingInfo('constructionBillingContact', updatedContact);
                    }}
                    placeholder="Enter construction billing contact name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="construction-billing-email">Email Address</Label>
                  <Input
                    id="construction-billing-email"
                    type="email"
                    value={billingInformation?.constructionBillingContact?.email || ''}
                    onChange={(e) => {
                      const updatedContact = {
                        ...billingInformation?.constructionBillingContact,
                        id: billingInformation?.constructionBillingContact?.id || `construction-billing-${Date.now()}`,
                        email: e.target.value,
                        role: 'Construction Billing'
                      } as Contact;
                      updateBillingInfo('constructionBillingContact', updatedContact);
                    }}
                    placeholder="Enter email address"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between mt-8 sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!isFormValid}
            className="bg-pse-teal hover:bg-pse-tealDark text-white px-6"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BillingStep;
