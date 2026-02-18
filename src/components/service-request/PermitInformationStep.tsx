
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, FileCheck, Building, Calendar } from 'lucide-react';

interface PermitInformationStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const PermitInformationStep: React.FC<PermitInformationStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [permitData, setPermitData] = useState({
    buildingPermitNumber: formData.permitInfo?.buildingPermitNumber || '',
    permitIssueDate: formData.permitInfo?.permitIssueDate || '',
    permitExpirationDate: formData.permitInfo?.permitExpirationDate || '',
    permitJurisdiction: formData.permitInfo?.permitJurisdiction || '',
    contractorLicense: formData.permitInfo?.contractorLicense || '',
    contractorCompany: formData.permitInfo?.contractorCompany || '',
    hasElectricalPermit: formData.permitInfo?.hasElectricalPermit || false,
    electricalPermitNumber: formData.permitInfo?.electricalPermitNumber || '',
    inspectionRequired: formData.permitInfo?.inspectionRequired || true,
    preferredInspectionDate: formData.permitInfo?.preferredInspectionDate || '',
    additionalRequirements: formData.permitInfo?.additionalRequirements || []
  });

  const jurisdictions = [
    'City of Seattle',
    'King County',
    'City of Bellevue',
    'City of Redmond',
    'City of Kirkland',
    'City of Renton',
    'City of Kent',
    'City of Federal Way',
    'City of Auburn',
    'City of Bothell',
    'Other'
  ];

  const additionalRequirements = [
    { id: 'trench-permit', label: 'Trench/Excavation Permit Required' },
    { id: 'traffic-control', label: 'Traffic Control Plan Required' },
    { id: 'environmental', label: 'Environmental Review Required' },
    { id: 'historic-district', label: 'Historic District Approval' },
    { id: 'easement', label: 'Easement Documentation Required' }
  ];

  const handleRequirementChange = (requirementId: string, checked: boolean) => {
    setPermitData(prev => ({
      ...prev,
      additionalRequirements: checked 
        ? [...prev.additionalRequirements, requirementId]
        : prev.additionalRequirements.filter(id => id !== requirementId)
    }));
  };

  const handleContinue = () => {
    updateFormData({ permitInfo: permitData });
    onNext();
  };

  const isFormValid = permitData.buildingPermitNumber && permitData.permitJurisdiction;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Permit Information
          </h2>
          <p className="text-gray-600">
            Provide details about building permits and regulatory requirements
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Building Permit Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building className="w-5 h-5 mr-2 text-pse-blue" />
                Building Permit
              </CardTitle>
              <CardDescription>
                Primary building permit information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="building-permit">Building Permit Number *</Label>
                <Input
                  id="building-permit"
                  value={permitData.buildingPermitNumber}
                  onChange={(e) => setPermitData(prev => ({ ...prev, buildingPermitNumber: e.target.value }))}
                  placeholder="Enter permit number"
                />
              </div>

              <div>
                <Label htmlFor="jurisdiction">Permit Jurisdiction *</Label>
                <Select value={permitData.permitJurisdiction} onValueChange={(value) => setPermitData(prev => ({ ...prev, permitJurisdiction: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select jurisdiction" />
                  </SelectTrigger>
                  <SelectContent>
                    {jurisdictions.map((jurisdiction) => (
                      <SelectItem key={jurisdiction} value={jurisdiction}>
                        {jurisdiction}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="issue-date">Issue Date</Label>
                  <Input
                    id="issue-date"
                    type="date"
                    value={permitData.permitIssueDate}
                    onChange={(e) => setPermitData(prev => ({ ...prev, permitIssueDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="expiration-date">Expiration Date</Label>
                  <Input
                    id="expiration-date"
                    type="date"
                    value={permitData.permitExpirationDate}
                    onChange={(e) => setPermitData(prev => ({ ...prev, permitExpirationDate: e.target.value }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contractor Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileCheck className="w-5 h-5 mr-2 text-pse-blue" />
                Contractor Details
              </CardTitle>
              <CardDescription>
                Licensed contractor information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="contractor-company">Contractor Company</Label>
                <Input
                  id="contractor-company"
                  value={permitData.contractorCompany}
                  onChange={(e) => setPermitData(prev => ({ ...prev, contractorCompany: e.target.value }))}
                  placeholder="Enter contractor company name"
                />
              </div>

              <div>
                <Label htmlFor="contractor-license">Contractor License Number</Label>
                <Input
                  id="contractor-license"
                  value={permitData.contractorLicense}
                  onChange={(e) => setPermitData(prev => ({ ...prev, contractorLicense: e.target.value }))}
                  placeholder="Enter license number"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="electrical-permit"
                    checked={permitData.hasElectricalPermit}
                    onCheckedChange={(checked) => setPermitData(prev => ({ ...prev, hasElectricalPermit: !!checked }))}
                  />
                  <Label htmlFor="electrical-permit">Separate electrical permit obtained</Label>
                </div>

                {permitData.hasElectricalPermit && (
                  <div>
                    <Label htmlFor="electrical-permit-number">Electrical Permit Number</Label>
                    <Input
                      id="electrical-permit-number"
                      value={permitData.electricalPermitNumber}
                      onChange={(e) => setPermitData(prev => ({ ...prev, electricalPermitNumber: e.target.value }))}
                      placeholder="Enter electrical permit number"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Inspection Requirements */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-pse-blue" />
              Inspection Requirements
            </CardTitle>
            <CardDescription>
              Schedule and additional requirements
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="inspection-required"
                checked={permitData.inspectionRequired}
                onCheckedChange={(checked) => setPermitData(prev => ({ ...prev, inspectionRequired: !!checked }))}
              />
              <Label htmlFor="inspection-required">PSE inspection required</Label>
            </div>

            {permitData.inspectionRequired && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preferred-inspection-date">Preferred Inspection Date</Label>
                  <Input
                    id="preferred-inspection-date"
                    type="date"
                    value={permitData.preferredInspectionDate}
                    onChange={(e) => setPermitData(prev => ({ ...prev, preferredInspectionDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            )}

            <div>
              <Label className="text-base font-medium">Additional Requirements</Label>
              <div className="mt-2 space-y-2">
                {additionalRequirements.map((requirement) => (
                  <div key={requirement.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={requirement.id}
                      checked={permitData.additionalRequirements.includes(requirement.id)}
                      onCheckedChange={(checked) => handleRequirementChange(requirement.id, !!checked)}
                    />
                    <Label htmlFor={requirement.id} className="text-sm">
                      {requirement.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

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
