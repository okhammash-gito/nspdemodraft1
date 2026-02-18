
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, PenTool, Shield, AlertTriangle } from 'lucide-react';

interface DigitalSignatureStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const DigitalSignatureStep: React.FC<DigitalSignatureStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [signatureData, setSignatureData] = useState({
    signerName: formData.signature?.signerName || '',
    signerTitle: formData.signature?.signerTitle || '',
    signerEmail: formData.signature?.signerEmail || '',
    signatureDate: formData.signature?.signatureDate || new Date().toISOString().split('T')[0],
    termsAccepted: formData.signature?.termsAccepted || false,
    accuracyConfirmed: formData.signature?.accuracyConfirmed || false,
    authorityConfirmed: formData.signature?.authorityConfirmed || false,
    digitalSignature: formData.signature?.digitalSignature || ''
  });

  const handleSignature = () => {
    // In a real implementation, this would open a signature pad or integrate with a digital signature service
    const mockSignature = `${signatureData.signerName}_${Date.now()}`;
    setSignatureData(prev => ({ ...prev, digitalSignature: mockSignature }));
  };

  const clearSignature = () => {
    setSignatureData(prev => ({ ...prev, digitalSignature: '' }));
  };

  const handleContinue = () => {
    updateFormData({ signature: signatureData });
    onNext();
  };

  const isFormValid = signatureData.signerName && 
                     signatureData.signerEmail && 
                     signatureData.termsAccepted && 
                     signatureData.accuracyConfirmed && 
                     signatureData.authorityConfirmed && 
                     signatureData.digitalSignature;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Digital Signature & Authorization
          </h2>
          <p className="text-gray-600">
            Provide legal authorization for this service request
          </p>
        </div>

        <div className="space-y-6">
          {/* Signer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2 text-pse-blue" />
                Authorized Signer Information
              </CardTitle>
              <CardDescription>
                Person authorized to sign on behalf of the organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="signer-name">Full Name *</Label>
                  <Input
                    id="signer-name"
                    value={signatureData.signerName}
                    onChange={(e) => setSignatureData(prev => ({ ...prev, signerName: e.target.value }))}
                    placeholder="Enter full legal name"
                  />
                </div>
                <div>
                  <Label htmlFor="signer-title">Title/Position *</Label>
                  <Input
                    id="signer-title"
                    value={signatureData.signerTitle}
                    onChange={(e) => setSignatureData(prev => ({ ...prev, signerTitle: e.target.value }))}
                    placeholder="Enter job title"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="signer-email">Email Address *</Label>
                  <Input
                    id="signer-email"
                    type="email"
                    value={signatureData.signerEmail}
                    onChange={(e) => setSignatureData(prev => ({ ...prev, signerEmail: e.target.value }))}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="signature-date">Date</Label>
                  <Input
                    id="signature-date"
                    type="date"
                    value={signatureData.signatureDate}
                    onChange={(e) => setSignatureData(prev => ({ ...prev, signatureDate: e.target.value }))}
                    readOnly
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Legal Agreements */}
          <Card>
            <CardHeader>
              <CardTitle>Legal Agreements & Confirmations</CardTitle>
              <CardDescription>
                Please review and confirm the following statements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="terms-accepted"
                    checked={signatureData.termsAccepted}
                    onCheckedChange={(checked) => setSignatureData(prev => ({ ...prev, termsAccepted: !!checked }))}
                    className="mt-1"
                  />
                  <Label htmlFor="terms-accepted" className="text-sm leading-relaxed">
                    I acknowledge that I have read, understood, and agree to PSE's Terms and Conditions for Electric Service, including all applicable tariffs, rules, and regulations. I understand that this agreement is legally binding.
                  </Label>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="accuracy-confirmed"
                    checked={signatureData.accuracyConfirmed}
                    onCheckedChange={(checked) => setSignatureData(prev => ({ ...prev, accuracyConfirmed: !!checked }))}
                    className="mt-1"
                  />
                  <Label htmlFor="accuracy-confirmed" className="text-sm leading-relaxed">
                    I certify that all information provided in this application is true, accurate, and complete to the best of my knowledge. I understand that any false or misleading information may result in delays or rejection of this application.
                  </Label>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="authority-confirmed"
                    checked={signatureData.authorityConfirmed}
                    onCheckedChange={(checked) => setSignatureData(prev => ({ ...prev, authorityConfirmed: !!checked }))}
                    className="mt-1"
                  />
                  <Label htmlFor="authority-confirmed" className="text-sm leading-relaxed">
                    I confirm that I have the legal authority to enter into this agreement on behalf of the organization/property owner listed in this application. I accept responsibility for all charges and obligations associated with this service request.
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Digital Signature */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PenTool className="w-5 h-5 mr-2 text-pse-blue" />
                Digital Signature
              </CardTitle>
              <CardDescription>
                Apply your digital signature to authorize this request
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {signatureData.digitalSignature ? (
                  <div className="p-4 border-2 border-green-200 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-800">Signature Applied</p>
                        <p className="text-sm text-green-600">
                          Signed by {signatureData.signerName} on {new Date(signatureData.signatureDate).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearSignature}
                        className="text-red-600 hover:text-red-700"
                      >
                        Clear Signature
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <PenTool className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Click to apply your digital signature</p>
                    <Button
                      onClick={handleSignature}
                      disabled={!signatureData.termsAccepted || !signatureData.accuracyConfirmed || !signatureData.authorityConfirmed}
                      className="bg-pse-teal hover:bg-pse-tealDark text-white"
                    >
                      <PenTool className="w-4 h-4 mr-2" />
                      Apply Digital Signature
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Legal Notice */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <div className="flex items-start">
                <AlertTriangle className="w-5 h-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-amber-800 text-sm">Legal Notice</h4>
                  <p className="text-amber-700 text-xs mt-1">
                    By applying your digital signature, you are entering into a legally binding agreement with Puget Sound Energy. 
                    This signature has the same legal effect as a handwritten signature. Please ensure all information is correct 
                    before proceeding.
                  </p>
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
            Continue to Review
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
