
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, Timer, Construction, AlertCircle } from 'lucide-react';

interface TemporaryPowerStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const TemporaryPowerStep: React.FC<TemporaryPowerStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [tempPowerData, setTempPowerData] = useState({
    needsTempPower: formData.temporaryPower?.needsTempPower || '',
    tempPowerType: formData.temporaryPower?.tempPowerType || '',
    constructionDuration: formData.temporaryPower?.constructionDuration || '',
    powerRequirements: formData.temporaryPower?.powerRequirements || [],
    specialNeeds: formData.temporaryPower?.specialNeeds || ''
  });

  const handleDataChange = (field: string, value: any) => {
    setTempPowerData(prev => ({ ...prev, [field]: value }));
  };

  const handleRequirementChange = (requirement: string, checked: boolean) => {
    setTempPowerData(prev => ({
      ...prev,
      powerRequirements: checked 
        ? [...prev.powerRequirements, requirement]
        : prev.powerRequirements.filter((req: string) => req !== requirement)
    }));
  };

  const handleContinue = () => {
    updateFormData({ temporaryPower: tempPowerData });
    onNext();
  };

  const powerRequirementOptions = [
    'General Construction Power (120V outlets)',
    'Heavy Equipment Power (240V)',
    'Site Lighting',
    'Temporary Heating/Cooling',
    'Construction Trailer Power',
    'Tool Charging Stations'
  ];

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Temporary Power Requirements
          </h2>
          <p className="text-gray-600">
            Specify if you need temporary power during construction
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Temporary Power Need */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Timer className="w-5 h-5 mr-2 text-pse-blue" />
                Temporary Power Need
              </CardTitle>
              <CardDescription>
                Do you require temporary electrical service during construction?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Temporary Power Required *</Label>
                <RadioGroup 
                  value={tempPowerData.needsTempPower} 
                  onValueChange={(value) => handleDataChange('needsTempPower', value)}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="temp-yes" />
                    <Label htmlFor="temp-yes">Yes, I need temporary power</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="temp-no" />
                    <Label htmlFor="temp-no">No temporary power needed</Label>
                  </div>
                </RadioGroup>
              </div>

              {tempPowerData.needsTempPower === 'yes' && (
                <>
                  <div>
                    <Label className="text-base font-medium">Temporary Power Type</Label>
                    <RadioGroup 
                      value={tempPowerData.tempPowerType} 
                      onValueChange={(value) => handleDataChange('tempPowerType', value)}
                      className="mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="overhead" id="overhead" />
                        <Label htmlFor="overhead">Overhead Temporary Service</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="underground" id="underground" />
                        <Label htmlFor="underground">Underground Temporary Service</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="generator" id="generator" />
                        <Label htmlFor="generator">Generator Connection</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div>
                    <Label htmlFor="duration">Estimated Construction Duration</Label>
                    <Input
                      id="duration"
                      value={tempPowerData.constructionDuration}
                      onChange={(e) => handleDataChange('constructionDuration', e.target.value)}
                      placeholder="e.g., 6 months"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Power Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Construction className="w-5 h-5 mr-2 text-pse-blue" />
                Construction Power Needs
              </CardTitle>
              <CardDescription>
                What will you need temporary power for?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {tempPowerData.needsTempPower === 'yes' && (
                <>
                  <div>
                    <Label className="text-base font-medium">Power Requirements</Label>
                    <div className="mt-2 space-y-2">
                      {powerRequirementOptions.map((requirement) => (
                        <div key={requirement} className="flex items-center space-x-2">
                          <Checkbox 
                            id={requirement}
                            checked={tempPowerData.powerRequirements.includes(requirement)}
                            onCheckedChange={(checked) => handleRequirementChange(requirement, !!checked)}
                          />
                          <Label htmlFor={requirement} className="text-sm">{requirement}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="specialNeeds">Special Requirements or Notes</Label>
                    <Input
                      id="specialNeeds"
                      value={tempPowerData.specialNeeds}
                      onChange={(e) => handleDataChange('specialNeeds', e.target.value)}
                      placeholder="Any special power needs or installation requirements..."
                    />
                  </div>
                </>
              )}

              {tempPowerData.needsTempPower === 'no' && (
                <div className="text-center py-8 text-gray-500">
                  <Timer className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No temporary power required</p>
                  <p className="text-sm">You can proceed to the next step</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {tempPowerData.needsTempPower === 'yes' && (
          <div className="mt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800 text-sm">Temporary Power Information</h4>
                  <ul className="text-blue-700 text-xs mt-1 space-y-1">
                    <li>• Temporary power requires a separate application and deposit</li>
                    <li>• Installation typically takes 5-10 business days after approval</li>
                    <li>• Temporary service will be disconnected when permanent service is energized</li>
                    <li>• All temporary installations must meet current electrical codes</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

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
            disabled={!tempPowerData.needsTempPower}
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
