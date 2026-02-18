
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Gauge, MapPin, Settings, Ruler } from 'lucide-react';

interface GasMeteringStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const GasMeteringStep: React.FC<GasMeteringStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const serviceType = formData.serviceType;
  
  const [gasMetering, setGasMetering] = useState({
    meterLocation: '',
    meterCount: 1,
    sharedMeterDetails: '',
    panelSize: '',
    runCalculations: '',
    accessRequirements: '',
    ...formData.gasMetering
  });

  useEffect(() => {
    updateFormData({ gasMetering });
  }, [gasMetering]);

  const isFormValid = () => {
    if (!gasMetering.meterLocation) return false;
    
    if (serviceType === '400G') {
      return gasMetering.meterCount > 0 && gasMetering.sharedMeterDetails;
    }
    
    if (serviceType === '201G') {
      return gasMetering.panelSize && gasMetering.runCalculations;
    }
    
    return true;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Gas Metering Configuration</h2>
        <p className="text-gray-600">
          Configure gas meter placement and specifications for your {serviceType} service.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-blue-600" />
            Meter Location
          </CardTitle>
          <CardDescription>
            Select the preferred location for gas meter installation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={gasMetering.meterLocation}
            onValueChange={(value) => setGasMetering(prev => ({ ...prev, meterLocation: value }))}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="front" id="front" />
              <Label htmlFor="front">Front of building</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="side" id="side" />
              <Label htmlFor="side">Side of building</Label>
            </div>
            {serviceType !== '100G' && (
              <>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="rear" id="rear" />
                  <Label htmlFor="rear">Rear of building</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="utility-room" id="utility-room" />
                  <Label htmlFor="utility-room">Utility room</Label>
                </div>
              </>
            )}
          </RadioGroup>
        </CardContent>
      </Card>

      {serviceType === '400G' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Gauge className="w-5 h-5 mr-2 text-orange-600" />
              Multi-Unit Metering
            </CardTitle>
            <CardDescription>
              Configure metering for multiple units in your building.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="meterCount">Number of Gas Meters</Label>
              <Input
                id="meterCount"
                type="number"
                min="1"
                value={gasMetering.meterCount}
                onChange={(e) => setGasMetering(prev => ({ ...prev, meterCount: parseInt(e.target.value) || 1 }))}
                placeholder="Enter number of meters"
              />
            </div>
            <div>
              <Label htmlFor="sharedMeterDetails">Shared Meter Configuration</Label>
              <Select
                value={gasMetering.sharedMeterDetails}
                onValueChange={(value) => setGasMetering(prev => ({ ...prev, sharedMeterDetails: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shared meter setup" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual meters per unit</SelectItem>
                  <SelectItem value="master-sub">Master meter with sub-meters</SelectItem>
                  <SelectItem value="shared-common">Shared meter for common areas</SelectItem>
                  <SelectItem value="mixed">Mixed configuration</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {serviceType === '201G' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2 text-red-600" />
              Commercial Gas Specifications
            </CardTitle>
            <CardDescription>
              Define panel sizing and run calculations for commercial installation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="panelSize">Gas Panel Size</Label>
              <Select
                value={gasMetering.panelSize}
                onValueChange={(value) => setGasMetering(prev => ({ ...prev, panelSize: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select panel size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2-inch">2 inch</SelectItem>
                  <SelectItem value="3-inch">3 inch</SelectItem>
                  <SelectItem value="4-inch">4 inch</SelectItem>
                  <SelectItem value="6-inch">6 inch</SelectItem>
                  <SelectItem value="8-inch">8 inch</SelectItem>
                  <SelectItem value="custom">Custom size</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="runCalculations">Run Length Calculations</Label>
              <Input
                id="runCalculations"
                value={gasMetering.runCalculations}
                onChange={(e) => setGasMetering(prev => ({ ...prev, runCalculations: e.target.value }))}
                placeholder="Enter estimated run length in feet"
              />
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Ruler className="w-5 h-5 mr-2 text-green-600" />
            Access Requirements
          </CardTitle>
          <CardDescription>
            Specify any special access requirements for meter installation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="clearance"
                checked={gasMetering.accessRequirements?.includes('clearance')}
                onCheckedChange={(checked) => {
                  const current = gasMetering.accessRequirements || '';
                  const updated = checked 
                    ? current + (current ? ',' : '') + 'clearance'
                    : current.replace(/,?clearance/g, '');
                  setGasMetering(prev => ({ ...prev, accessRequirements: updated }));
                }}
              />
              <Label htmlFor="clearance">3-foot clearance required</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="fence-access"
                checked={gasMetering.accessRequirements?.includes('fence-access')}
                onCheckedChange={(checked) => {
                  const current = gasMetering.accessRequirements || '';
                  const updated = checked 
                    ? current + (current ? ',' : '') + 'fence-access'
                    : current.replace(/,?fence-access/g, '');
                  setGasMetering(prev => ({ ...prev, accessRequirements: updated }));
                }}
              />
              <Label htmlFor="fence-access">Fence access gate needed</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="landscaping"
                checked={gasMetering.accessRequirements?.includes('landscaping')}
                onCheckedChange={(checked) => {
                  const current = gasMetering.accessRequirements || '';
                  const updated = checked 
                    ? current + (current ? ',' : '') + 'landscaping'
                    : current.replace(/,?landscaping/g, '');
                  setGasMetering(prev => ({ ...prev, accessRequirements: updated }));
                }}
              />
              <Label htmlFor="landscaping">Landscaping considerations</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
        <Button variant="outline" onClick={onBack} className="px-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={onNext} disabled={!isFormValid()} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
          Next
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
