import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowRight, Zap, Flame, Settings, Leaf } from 'lucide-react';

interface ServiceTypeSelectionStepProps {
  onNext: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const serviceTypes = [
  {
    id: 'electric',
    title: 'Electric',
    description: 'Electrical service connections and installations',
    icon: Zap,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  {
    id: 'gas',
    title: 'Gas',
    description: 'Natural gas service connections and installations',
    icon: Flame,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200'
  },
  {
    id: 'electric-gas',
    title: 'Electric & Gas',
    description: 'Combined electrical and gas service installations',
    icon: Settings,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  {
    id: 'green-energy',
    title: 'Green Energy',
    description: 'EV chargers, solar panels, and battery storage',
    icon: Leaf,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  }
];

const subSelections = {
  electric: [
    { id: '100E', label: 'Single family residential (100E)' },
    { id: '400E', label: 'Multi-family residential (400E)' },
    { id: 'plat-electric', label: 'Plat application' },
    { id: '201E', label: 'Non residential (201E)' }
  ],
  gas: [
    { id: '100G', label: 'Single family residential (100G)' },
    { id: '400G', label: 'Multi-family residential (400G)' },
    { id: 'plat-gas', label: 'Plat application' },
    { id: '201G', label: 'Non residential (201G)' }
  ],
  'electric-gas': [
    { id: 'combined-residential', label: 'Single family residential' },
    { id: 'plat-combined', label: 'Plat application' }
  ],
  'green-energy': [
    { id: 'EV-charger', label: 'EV Charger Station Installation' },
    { id: 'solar-install', label: 'Solar Panel Installation' },
    { id: 'battery-storage', label: 'Battery Storage Installation' },
    { id: 'solar-battery', label: 'Solar + Battery Combined' }
  ]
};

export const ServiceTypeSelectionStep: React.FC<ServiceTypeSelectionStepProps> = ({ 
  onNext, 
  formData, 
  updateFormData 
}) => {
  const [selectedType, setSelectedType] = useState(formData.primaryServiceType || '');
  const [selectedSubType, setSelectedSubType] = useState(formData.serviceType || '');

  const handleServiceTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    setSelectedSubType(''); // Reset sub-selection when changing main type
    updateFormData({ 
      primaryServiceType: typeId,
      serviceType: ''
    });
  };

  const handleSubTypeSelect = (subTypeId: string) => {
    setSelectedSubType(subTypeId);
    updateFormData({ serviceType: subTypeId });
  };

  const handleContinue = () => {
    if (selectedType && selectedSubType) {
      onNext();
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Select Service Type
          </h2>
          <p className="text-gray-600">
            Choose the type of service you need for your project
          </p>
        </div>

        {/* Main Service Type Selection */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Service Category</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {serviceTypes.map((service) => {
              const Icon = service.icon;
              const isSelected = selectedType === service.id;
              
              return (
                <Card
                  key={service.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isSelected 
                      ? `border-2 ${service.borderColor} ${service.bgColor} shadow-md` 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleServiceTypeSelect(service.id)}
                >
                  <CardHeader className="text-center pb-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                      isSelected ? service.bgColor : 'bg-gray-100'
                    }`}>
                      <Icon className={`w-6 h-6 ${isSelected ? service.color : 'text-gray-600'}`} />
                    </div>
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {service.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Sub-Selection */}
        {selectedType && (
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Service Details</h3>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Select the specific type of {serviceTypes.find(s => s.id === selectedType)?.title.toLowerCase()} service
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={selectedSubType} onValueChange={handleSubTypeSelect}>
                  <div className="space-y-3">
                    {subSelections[selectedType as keyof typeof subSelections]?.map((option) => (
                      <div key={option.id} className="flex items-center space-x-3">
                        <RadioGroupItem value={option.id} id={option.id} />
                        <Label 
                          htmlFor={option.id} 
                          className="text-sm font-medium cursor-pointer flex-1"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Summary */}
        {selectedType && selectedSubType && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-800 mb-2">Selected Service</h4>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary text-primary-foreground">
                {serviceTypes.find(s => s.id === selectedType)?.title}
              </Badge>
              <span className="text-blue-700 text-sm">
                {subSelections[selectedType as keyof typeof subSelections]?.find(s => s.id === selectedSubType)?.label}
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-end sticky bottom-0 bg-background pt-4 pb-2">
          <Button
            onClick={handleContinue}
            disabled={!selectedType || !selectedSubType}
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
