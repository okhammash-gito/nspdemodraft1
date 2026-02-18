import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Link, CheckCircle, Clock, FileText, AlertCircle } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface InterconnectionStatusStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const interconnectionSteps = [
  { id: 1, key: 'application', title: 'Application Submitted', description: 'Submit interconnection application to PSE' },
  { id: 2, key: 'review', title: 'PSE Review', description: 'PSE reviews application and system design' },
  { id: 3, key: 'approval-construct', title: 'Approval to Construct', description: 'Receive approval to proceed with installation' },
  { id: 4, key: 'installation', title: 'Installation Complete', description: 'Solar/battery system installation finished' },
  { id: 5, key: 'notice-completion', title: 'Notice of Completion', description: 'Submit completion notice to PSE' },
  { id: 6, key: 'testing', title: 'PSE Testing', description: 'PSE performs interconnection testing' },
  { id: 7, key: 'approval-energize', title: 'Approval to Energize', description: 'Final approval to connect to grid' }
];

export const InterconnectionStatusStep: React.FC<InterconnectionStatusStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const interconnectionData = formData.interconnection || {};

  const handleChange = (field: string, value: any) => {
    updateFormData({
      interconnection: {
        ...interconnectionData,
        [field]: value
      }
    });
  };

  const currentStepIndex = interconnectionSteps.findIndex(
    step => step.key === interconnectionData.currentStep
  );

  const getStepStatus = (stepIndex: number) => {
    if (currentStepIndex === -1) return 'pending';
    if (stepIndex < currentStepIndex) return 'completed';
    if (stepIndex === currentStepIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6">
      {/* Information Banner */}
      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Link className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-purple-800">PSE Interconnection Process</h4>
              <p className="text-sm text-purple-700 mt-1">
                All solar and battery systems connected to the grid require PSE interconnection approval
              </p>
              <p className="text-xs text-purple-600 mt-1">
                Typical processing time: 2-4 weeks for residential systems under 25kW
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Status Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Current Interconnection Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Where are you in the process?</Label>
            <Select
              value={interconnectionData.currentStep || ''}
              onValueChange={(value) => handleChange('currentStep', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select current step" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not-started">Not Started</SelectItem>
                {interconnectionSteps.map((step) => (
                  <SelectItem key={step.key} value={step.key}>
                    {step.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {interconnectionData.currentStep && interconnectionData.currentStep !== 'not-started' && (
            <div className="space-y-2">
              <Label>PSE Application/Reference Number</Label>
              <Input
                placeholder="e.g., INT-2024-12345"
                value={interconnectionData.applicationNumber || ''}
                onChange={(e) => handleChange('applicationNumber', e.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Interconnection Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {interconnectionSteps.map((step, index) => {
              const status = getStepStatus(index);
              return (
                <div key={step.id} className="flex items-start mb-6 last:mb-0">
                  {/* Timeline line */}
                  {index < interconnectionSteps.length - 1 && (
                    <div 
                      className={`absolute left-4 w-0.5 h-12 mt-8 ${
                        status === 'completed' ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                      style={{ top: `${index * 72 + 32}px` }}
                    />
                  )}
                  
                  {/* Step indicator */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-4 ${
                    status === 'completed' 
                      ? 'bg-green-500 text-white' 
                      : status === 'current'
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {status === 'completed' ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="text-sm font-medium">{step.id}</span>
                    )}
                  </div>
                  
                  {/* Step content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-medium ${
                        status === 'completed' ? 'text-green-700' :
                        status === 'current' ? 'text-purple-700' : 'text-gray-500'
                      }`}>
                        {step.title}
                      </h4>
                      {status === 'current' && (
                        <Badge className="bg-purple-100 text-purple-700 text-xs">Current</Badge>
                      )}
                      {status === 'completed' && (
                        <Badge className="bg-green-100 text-green-700 text-xs">Complete</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Application Details */}
      {interconnectionData.currentStep && interconnectionData.currentStep !== 'not-started' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Application Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Application Submission Date</Label>
                <Input
                  type="date"
                  value={interconnectionData.submissionDate || ''}
                  onChange={(e) => handleChange('submissionDate', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Expected Completion Date</Label>
                <Input
                  type="date"
                  value={interconnectionData.expectedCompletion || ''}
                  onChange={(e) => handleChange('expectedCompletion', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>System Type</Label>
              <Select
                value={interconnectionData.systemType || ''}
                onValueChange={(value) => handleChange('systemType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select system type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="solar-only">Solar Only</SelectItem>
                  <SelectItem value="solar-battery">Solar + Battery</SelectItem>
                  <SelectItem value="battery-only">Battery Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total System Size (kW)</Label>
                <Input
                  type="number"
                  placeholder="e.g., 10"
                  value={interconnectionData.systemSize || ''}
                  onChange={(e) => handleChange('systemSize', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Inverter Manufacturer</Label>
                <Input
                  placeholder="e.g., Enphase, SolarEdge"
                  value={interconnectionData.inverterManufacturer || ''}
                  onChange={(e) => handleChange('inverterManufacturer', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Required Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Documents needed for PSE interconnection approval:
          </p>
          <div className="space-y-3">
            {[
              { id: 'application-form', label: 'Interconnection Application Form', required: true },
              { id: 'site-plan', label: 'Site Plan / Single Line Diagram', required: true },
              { id: 'equipment-specs', label: 'Equipment Specifications', required: true },
              { id: 'installer-info', label: 'Installer Information', required: true },
              { id: 'permit', label: 'Building/Electrical Permit', required: false },
              { id: 'utility-agreement', label: 'Net Metering Agreement (if applicable)', required: false }
            ].map((doc) => (
              <div key={doc.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                <Checkbox
                  id={doc.id}
                  checked={(interconnectionData.documentsReady || []).includes(doc.id)}
                  onCheckedChange={(checked) => {
                    const current = interconnectionData.documentsReady || [];
                    const updated = checked
                      ? [...current, doc.id]
                      : current.filter((id: string) => id !== doc.id);
                    handleChange('documentsReady', updated);
                  }}
                />
                <Label htmlFor={doc.id} className="flex-1 cursor-pointer">
                  {doc.label}
                  {doc.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Notes or Questions for PSE</Label>
            <Textarea
              placeholder="Any questions or special circumstances regarding your interconnection..."
              value={interconnectionData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-800">Need Help?</h4>
              <p className="text-sm text-blue-700 mt-1">
                PSE's interconnection team can assist with questions about the process
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Email: solarconnect@pse.com | Phone: 1-888-225-5773
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
        <Button variant="outline" onClick={onBack} className="px-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={onNext} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
