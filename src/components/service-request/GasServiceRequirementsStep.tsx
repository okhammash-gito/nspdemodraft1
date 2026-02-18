
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Flame, Wrench, Building2, Gauge } from 'lucide-react';

interface GasServiceRequirementsStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const GasServiceRequirementsStep: React.FC<GasServiceRequirementsStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const [gasRequirements, setGasRequirements] = useState({
    trenchingResponsibility: '',
    buildingCount: '',
    unitCount: '',
    deliveryPressure: '',
    meterCount: '',
    ...formData.gasRequirements
  });

  const serviceType = formData.serviceType;

  useEffect(() => {
    updateFormData({ gasRequirements });
  }, [gasRequirements]);

  const handleNext = () => {
    if (isFormValid()) {
      onNext();
    }
  };

  const isFormValid = () => {
    if (!gasRequirements.trenchingResponsibility) return false;
    
    if (serviceType === '400G') {
      return gasRequirements.buildingCount && gasRequirements.unitCount;
    }
    
    if (serviceType === '201G') {
      return gasRequirements.deliveryPressure;
    }
    
    return true;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Gas Service Requirements</h2>
        <p className="text-gray-600">
          Define specific requirements for your {serviceType} gas service installation.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wrench className="w-5 h-5 mr-2 text-orange-600" />
            Trenching Responsibility
          </CardTitle>
          <CardDescription>
            Who will be responsible for trenching the gas line?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={gasRequirements.trenchingResponsibility}
            onValueChange={(value) => setGasRequirements(prev => ({ ...prev, trenchingResponsibility: value }))}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="pse" id="pse" />
              <Label htmlFor="pse">PSE will perform trenching</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="customer" id="customer" />
              <Label htmlFor="customer">Customer will perform trenching</Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {serviceType === '400G' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-blue-600" />
              Multi-Family Building Details
            </CardTitle>
            <CardDescription>
              Specify the number of buildings and units for this multi-family project.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="buildingCount">Number of Buildings</Label>
                <Input
                  id="buildingCount"
                  type="number"
                  min="1"
                  value={gasRequirements.buildingCount}
                  onChange={(e) => setGasRequirements(prev => ({ ...prev, buildingCount: e.target.value }))}
                  placeholder="Enter building count"
                />
              </div>
              <div>
                <Label htmlFor="unitCount">Total Number of Units</Label>
                <Input
                  id="unitCount"
                  type="number"
                  min="1"
                  value={gasRequirements.unitCount}
                  onChange={(e) => setGasRequirements(prev => ({ ...prev, unitCount: e.target.value }))}
                  placeholder="Enter unit count"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {serviceType === '201G' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Gauge className="w-5 h-5 mr-2 text-red-600" />
              Non-Residential Gas Requirements
            </CardTitle>
            <CardDescription>
              Specify delivery pressure and service requirements for commercial/industrial use.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="deliveryPressure">Delivery Pressure</Label>
              <Select
                value={gasRequirements.deliveryPressure}
                onValueChange={(value) => setGasRequirements(prev => ({ ...prev, deliveryPressure: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select delivery pressure" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0.25-psig">0.25 PSIG (Standard)</SelectItem>
                  <SelectItem value="2-psig">2 PSIG (Medium Pressure)</SelectItem>
                  <SelectItem value="5-psig">5 PSIG (High Pressure)</SelectItem>
                  <SelectItem value="custom">Custom Pressure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
        <Button variant="outline" onClick={onBack} className="px-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={handleNext} disabled={!isFormValid()} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
          Next
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
