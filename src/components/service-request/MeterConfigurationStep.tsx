
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, Zap, Home, AlertCircle } from 'lucide-react';

interface MeterConfigurationStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const MeterConfigurationStep: React.FC<MeterConfigurationStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [meterConfig, setMeterConfig] = useState({
    serviceSize: formData.meterConfig?.serviceSize || '',
    voltage: formData.meterConfig?.voltage || '',
    phases: formData.meterConfig?.phases || '',
    meterLocation: formData.meterConfig?.meterLocation || '',
    undergroundService: formData.meterConfig?.undergroundService || false,
    specialRequirements: formData.meterConfig?.specialRequirements || []
  });

  const handleConfigChange = (field: string, value: any) => {
    setMeterConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecialRequirementChange = (requirement: string, checked: boolean) => {
    setMeterConfig(prev => ({
      ...prev,
      specialRequirements: checked 
        ? [...prev.specialRequirements, requirement]
        : prev.specialRequirements.filter((req: string) => req !== requirement)
    }));
  };

  const handleContinue = () => {
    updateFormData({ meterConfig });
    onNext();
  };

  const isFormValid = meterConfig.serviceSize && meterConfig.voltage && 
                     meterConfig.phases && meterConfig.meterLocation;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Meter Configuration
          </h2>
          <p className="text-gray-600">
            Specify the electrical service requirements for your project
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Service Specifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2 text-pse-blue" />
                Service Specifications
              </CardTitle>
              <CardDescription>
                Define the electrical service requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Service Size *</Label>
                <RadioGroup 
                  value={meterConfig.serviceSize} 
                  onValueChange={(value) => handleConfigChange('serviceSize', value)}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="100A" id="100A" />
                    <Label htmlFor="100A">100 Amp Service</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="200A" id="200A" />
                    <Label htmlFor="200A">200 Amp Service</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="400A" id="400A" />
                    <Label htmlFor="400A">400 Amp Service</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="voltage">Voltage *</Label>
                <Select value={meterConfig.voltage} onValueChange={(value) => handleConfigChange('voltage', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select voltage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="120/240V">120/240V Single Phase</SelectItem>
                    <SelectItem value="120/208V">120/208V Three Phase</SelectItem>
                    <SelectItem value="277/480V">277/480V Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="phases">Number of Phases *</Label>
                <Select value={meterConfig.phases} onValueChange={(value) => handleConfigChange('phases', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select phases" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Phase</SelectItem>
                    <SelectItem value="three">Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Installation Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Home className="w-5 h-5 mr-2 text-pse-blue" />
                Installation Details
              </CardTitle>
              <CardDescription>
                Specify meter placement and installation preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="meterLocation">Meter Location *</Label>
                <Select value={meterConfig.meterLocation} onValueChange={(value) => handleConfigChange('meterLocation', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select meter location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exterior-front">Exterior - Front of Building</SelectItem>
                    <SelectItem value="exterior-side">Exterior - Side of Building</SelectItem>
                    <SelectItem value="exterior-rear">Exterior - Rear of Building</SelectItem>
                    <SelectItem value="garage">Garage Wall</SelectItem>
                    <SelectItem value="utility-room">Utility Room</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="underground"
                  checked={meterConfig.undergroundService}
                  onCheckedChange={(checked) => handleConfigChange('undergroundService', checked)}
                />
                <Label htmlFor="underground">Underground Service Requested</Label>
              </div>

              <div>
                <Label className="text-base font-medium">Special Requirements</Label>
                <div className="mt-2 space-y-2">
                  {[
                    'Temporary Power During Construction',
                    'CT Cabinet Installation',
                    'Generator Interconnection',
                    'Solar Ready Installation',
                    'EV Charging Ready'
                  ].map((requirement) => (
                    <div key={requirement} className="flex items-center space-x-2">
                      <Checkbox 
                        id={requirement}
                        checked={meterConfig.specialRequirements.includes(requirement)}
                        onCheckedChange={(checked) => handleSpecialRequirementChange(requirement, !!checked)}
                      />
                      <Label htmlFor={requirement} className="text-sm">{requirement}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800 text-sm">Installation Guidelines</h4>
                <ul className="text-blue-700 text-xs mt-1 space-y-1">
                  <li>• Meter must be accessible from grade level without tools or ladders</li>
                  <li>• Minimum 3 feet clearance on all sides of the meter</li>
                  <li>• Underground services require coordination with utility locates</li>
                  <li>• CT cabinets are required for services over 320 amps</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-8">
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
