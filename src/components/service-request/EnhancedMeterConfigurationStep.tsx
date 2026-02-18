
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Zap, MapPin, Ruler, AlertCircle, Info } from 'lucide-react';
import { getServiceTypeConfig } from '@/utils/serviceTypeConfig';

interface EnhancedMeterConfigurationStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const EnhancedMeterConfigurationStep: React.FC<EnhancedMeterConfigurationStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const serviceConfig = getServiceTypeConfig(formData.serviceType);
  const [meterConfig, setMeterConfig] = useState({
    serviceSize: formData.meterConfig?.serviceSize || '',
    voltage: formData.meterConfig?.voltage || '',
    phases: formData.meterConfig?.phases || '',
    installationType: formData.meterConfig?.installationType || '',
    meterLocation: formData.meterConfig?.meterLocation || '',
    meterHeight: formData.meterConfig?.meterHeight || '54',
    meterClearance: formData.meterConfig?.meterClearance || '36',
    accessPath: formData.meterConfig?.accessPath || '',
    undergroundService: formData.meterConfig?.undergroundService || false,
    conduitType: formData.meterConfig?.conduitType || '',
    conduitSize: formData.meterConfig?.conduitSize || '',
    meterSocketType: formData.meterConfig?.meterSocketType || '',
    ctCabinet: formData.meterConfig?.ctCabinet || false,
    specialRequirements: formData.meterConfig?.specialRequirements || [],
    installationNotes: formData.meterConfig?.installationNotes || '',
    wireSize: formData.meterConfig?.wireSize || '',
    groundingType: formData.meterConfig?.groundingType || ''
  });

  // Auto-set recommended values based on service size
  useEffect(() => {
    if (meterConfig.serviceSize) {
      const updates: any = {};
      
      switch (meterConfig.serviceSize) {
        case '100A':
          updates.wireSize = '4 AWG Aluminum';
          updates.conduitSize = '2 inch';
          updates.voltage = '120/240V';
          updates.phases = 'single';
          break;
        case '200A':
          updates.wireSize = '2/0 AWG Aluminum';
          updates.conduitSize = '2.5 inch';
          updates.voltage = '120/240V';
          updates.phases = 'single';
          break;
        case '400A':
          updates.wireSize = '500 MCM Aluminum';
          updates.conduitSize = '3 inch';
          updates.ctCabinet = true;
          break;
      }
      
      setMeterConfig(prev => ({ ...prev, ...updates }));
    }
  }, [meterConfig.serviceSize]);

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
                     meterConfig.phases && meterConfig.meterLocation &&
                     meterConfig.installationType;

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Enhanced Meter Configuration
          </h2>
          <p className="text-gray-600">
            Configure electrical service specifications for {serviceConfig?.name || 'your service'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Primary Service Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2 text-pse-blue" />
                Service Specifications
              </CardTitle>
              <CardDescription>
                Primary electrical service requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-3 block">Service Size *</Label>
                <RadioGroup 
                  value={meterConfig.serviceSize} 
                  onValueChange={(value) => handleConfigChange('serviceSize', value)}
                  className="space-y-3"
                >
                  <div className="border rounded-lg p-3 hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="100A" id="100A" />
                      <div className="flex-1">
                        <Label htmlFor="100A" className="font-medium">100 Amp Service</Label>
                        <p className="text-sm text-gray-500">Standard residential service</p>
                      </div>
                    </div>
                  </div>
                  <div className="border rounded-lg p-3 hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="200A" id="200A" />
                      <div className="flex-1">
                        <Label htmlFor="200A" className="font-medium">200 Amp Service</Label>
                        <p className="text-sm text-gray-500">Enhanced residential service</p>
                      </div>
                    </div>
                  </div>
                  <div className="border rounded-lg p-3 hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="400A" id="400A" />
                      <div className="flex-1">
                        <Label htmlFor="400A" className="font-medium">400 Amp Service</Label>
                        <p className="text-sm text-gray-500">Large home or multi-unit</p>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="voltage" className="text-base font-medium">Voltage Configuration *</Label>
                <Select value={meterConfig.voltage} onValueChange={(value) => handleConfigChange('voltage', value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select voltage configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="120/240V">120/240V Single Phase</SelectItem>
                    <SelectItem value="120/208V">120/208V Three Phase</SelectItem>
                    <SelectItem value="277/480V">277/480V Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="phases" className="text-base font-medium">Phase Configuration *</Label>
                <Select value={meterConfig.phases} onValueChange={(value) => handleConfigChange('phases', value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select phase configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Phase</SelectItem>
                    <SelectItem value="three">Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {meterConfig.wireSize && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start">
                    <Info className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">Recommended Wire Size</p>
                      <p className="text-sm text-blue-700">{meterConfig.wireSize}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Installation Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-pse-blue" />
                Installation Details
              </CardTitle>
              <CardDescription>
                Meter placement and installation specifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-base font-medium mb-3 block">Installation Type *</Label>
                <RadioGroup 
                  value={meterConfig.installationType} 
                  onValueChange={(value) => handleConfigChange('installationType', value)}
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="overhead" id="overhead" />
                    <Label htmlFor="overhead">Overhead Service</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="underground" id="underground" />
                    <Label htmlFor="underground">Underground Service</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="meterLocation" className="text-base font-medium">Meter Location *</Label>
                <Select value={meterConfig.meterLocation} onValueChange={(value) => handleConfigChange('meterLocation', value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select meter location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exterior-front">Exterior - Front of Building</SelectItem>
                    <SelectItem value="exterior-side">Exterior - Side of Building</SelectItem>
                    <SelectItem value="exterior-rear">Exterior - Rear of Building</SelectItem>
                    <SelectItem value="garage-exterior">Garage - Exterior Wall</SelectItem>
                    <SelectItem value="garage-interior">Garage - Interior Wall</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="meterHeight" className="text-sm font-medium">Height (inches) *</Label>
                  <Input
                    id="meterHeight"
                    type="number"
                    placeholder="48-60"
                    value={meterConfig.meterHeight}
                    onChange={(e) => handleConfigChange('meterHeight', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="meterClearance" className="text-sm font-medium">Clearance (inches) *</Label>
                  <Input
                    id="meterClearance"
                    type="number"
                    placeholder="36 min"
                    value={meterConfig.meterClearance}
                    onChange={(e) => handleConfigChange('meterClearance', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              {meterConfig.installationType === 'underground' && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="conduitType" className="text-sm font-medium">Conduit Type</Label>
                    <Select value={meterConfig.conduitType} onValueChange={(value) => handleConfigChange('conduitType', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select conduit type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pvc-schedule-40">PVC Schedule 40</SelectItem>
                        <SelectItem value="pvc-schedule-80">PVC Schedule 80</SelectItem>
                        <SelectItem value="rigid-metal">Rigid Metal Conduit (RMC)</SelectItem>
                        <SelectItem value="galvanized-steel">Galvanized Steel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {meterConfig.conduitSize && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-2">
                      <p className="text-sm text-green-800">
                        <strong>Recommended Conduit Size:</strong> {meterConfig.conduitSize}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Advanced Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Ruler className="w-5 h-5 mr-2 text-pse-blue" />
                Advanced Configuration
              </CardTitle>
              <CardDescription>
                Additional service requirements and specifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="meterSocketType" className="text-sm font-medium">Meter Socket Type</Label>
                <Select value={meterConfig.meterSocketType} onValueChange={(value) => handleConfigChange('meterSocketType', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select socket type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ringless">Ringless Socket</SelectItem>
                    <SelectItem value="ring-type">Ring Type Socket</SelectItem>
                    <SelectItem value="ct-rated">CT Rated Socket</SelectItem>
                    <SelectItem value="bypass">Bypass Socket</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="groundingType" className="text-sm font-medium">Grounding Type</Label>
                <Select value={meterConfig.groundingType} onValueChange={(value) => handleConfigChange('groundingType', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select grounding type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="water-pipe">Water Pipe Ground</SelectItem>
                    <SelectItem value="ground-rod">Ground Rod</SelectItem>
                    <SelectItem value="foundation">Foundation Ground</SelectItem>
                    <SelectItem value="ufer">Ufer Ground</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {meterConfig.serviceSize === '400A' && (
                <div className="flex items-center space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <Checkbox 
                    id="ctCabinet"
                    checked={meterConfig.ctCabinet}
                    onCheckedChange={(checked) => handleConfigChange('ctCabinet', checked)}
                  />
                  <Label htmlFor="ctCabinet" className="text-sm font-medium text-yellow-800">
                    CT Cabinet Required (400A+)
                  </Label>
                </div>
              )}

              <div>
                <Label className="text-sm font-medium mb-2 block">Special Requirements</Label>
                <div className="space-y-2">
                  {[
                    'Generator Interconnection',
                    'Solar Ready Installation', 
                    'EV Charging Ready',
                    'Whole House Surge Protection',
                    'Smart Meter Compatible'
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

              <div>
                <Label htmlFor="installationNotes" className="text-sm font-medium">Installation Notes</Label>
                <Textarea
                  id="installationNotes"
                  placeholder="Additional installation requirements or special considerations..."
                  value={meterConfig.installationNotes}
                  onChange={(e) => handleConfigChange('installationNotes', e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800 text-sm">100E Service Installation Guidelines</h4>
                <ul className="text-blue-700 text-xs mt-1 space-y-1">
                  <li>• Meter must be accessible from grade level without tools or ladders</li>
                  <li>• Minimum 36 inches working clearance required on all sides</li>
                  <li>• Height: 48-60 inches from finished grade to center of meter</li>
                  <li>• Underground services require utility locates before installation</li>
                  <li>• CT cabinets required for services over 320 amps</li>
                  <li>• All installations must comply with current NEC and local codes</li>
                </ul>
              </div>
            </div>
          </div>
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
