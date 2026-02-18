
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Flame, Calculator, Home, Building } from 'lucide-react';
import { CollapsibleFormSection } from './CollapsibleFormSection';
import { ResponsiveFormGrid } from './ResponsiveFormGrid';
import { FloatingActionBar } from './FloatingActionBar';

interface GasApplianceLoadStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

interface Appliance {
  id: string;
  name: string;
  btu: number;
  checked: boolean;
}

export const GasApplianceLoadStep: React.FC<GasApplianceLoadStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const serviceType = formData.serviceType;
  
  const [applianceLoad, setApplianceLoad] = useState({
    appliances: [],
    totalBtu: 0,
    unitsCalculated: 0,
    customAppliances: [],
    ...formData.applianceLoad
  });

  const residentialAppliances = [
    { id: 'range', name: 'Gas Range/Cooktop', btu: 65000, checked: false },
    { id: 'oven', name: 'Gas Oven', btu: 35000, checked: false },
    { id: 'water-heater', name: 'Water Heater', btu: 40000, checked: false },
    { id: 'furnace', name: 'Furnace/Heating System', btu: 100000, checked: false },
    { id: 'dryer', name: 'Gas Dryer', btu: 35000, checked: false },
    { id: 'fireplace', name: 'Gas Fireplace', btu: 30000, checked: false },
    { id: 'bbq', name: 'Outdoor BBQ/Grill', btu: 60000, checked: false }
  ];

  const commercialAppliances = [
    { id: 'commercial-range', name: 'Commercial Range', btu: 150000, checked: false },
    { id: 'commercial-oven', name: 'Commercial Oven', btu: 80000, checked: false },
    { id: 'boiler', name: 'Boiler System', btu: 300000, checked: false },
    { id: 'water-heater-commercial', name: 'Commercial Water Heater', btu: 100000, checked: false },
    { id: 'space-heater', name: 'Space Heater', btu: 50000, checked: false }
  ];

  const [appliances, setAppliances] = useState(
    serviceType === '201G' ? commercialAppliances : residentialAppliances
  );

  useEffect(() => {
    const totalBtu = appliances
      .filter(app => app.checked)
      .reduce((sum, app) => sum + app.btu, 0);
    
    setApplianceLoad(prev => ({ ...prev, appliances, totalBtu }));
  }, [appliances]);

  useEffect(() => {
    updateFormData({ applianceLoad });
  }, [applianceLoad]);

  const handleApplianceChange = (applianceId: string, checked: boolean) => {
    setAppliances(prev => prev.map(app => 
      app.id === applianceId ? { ...app, checked } : app
    ));
  };

  const calculateTotalLoad = () => {
    if (serviceType === '400G') {
      return applianceLoad.totalBtu * (applianceLoad.unitsCalculated || 1);
    }
    return applianceLoad.totalBtu;
  };

  const isFormValid = () => {
    if (serviceType === '400G') {
      return applianceLoad.totalBtu > 0 && applianceLoad.unitsCalculated > 0;
    }
    return applianceLoad.totalBtu > 0;
  };

  return (
    <div className="pb-24"> {/* Add padding bottom for floating action bar */}
      <div className="space-y-4">
        {serviceType === '400G' && (
          <CollapsibleFormSection
            title="Multi-Family Calculation"
            description="Calculate load per unit, then multiply by total units"
            icon={Building}
            required
          >
            <div className="max-w-md">
              <Label htmlFor="unitsCalculated">Number of Units for Calculation</Label>
              <Input
                id="unitsCalculated"
                type="number"
                min="1"
                value={applianceLoad.unitsCalculated}
                onChange={(e) => setApplianceLoad(prev => ({ ...prev, unitsCalculated: parseInt(e.target.value) || 0 }))}
                placeholder="Enter number of units"
                className="mt-1"
              />
            </div>
          </CollapsibleFormSection>
        )}

        <CollapsibleFormSection
          title={serviceType === '201G' ? 'Commercial Equipment' : 'Gas Appliances'}
          description="Select all applicable gas appliances/equipment for this project"
          icon={Flame}
          required
        >
          <ResponsiveFormGrid columns={2}>
            {appliances.map((appliance) => (
              <div key={appliance.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <Checkbox
                  id={appliance.id}
                  checked={appliance.checked}
                  onCheckedChange={(checked) => handleApplianceChange(appliance.id, checked as boolean)}
                  className="mt-1"
                />
                <div className="flex-1 min-w-0">
                  <Label htmlFor={appliance.id} className="font-medium cursor-pointer">
                    {appliance.name}
                  </Label>
                  <div className="text-sm text-gray-500 mt-1">
                    {appliance.btu.toLocaleString()} BTU/hr
                  </div>
                </div>
              </div>
            ))}
          </ResponsiveFormGrid>
        </CollapsibleFormSection>

        <CollapsibleFormSection
          title="Load Calculation Summary"
          description="Review your total BTU requirements"
          icon={Calculator}
          defaultExpanded={false}
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <span className="font-medium">
                {serviceType === '400G' ? 'BTU per Unit:' : 'Total BTU Load:'}
              </span>
              <Badge variant="outline" className="text-base px-3 py-1">
                {applianceLoad.totalBtu.toLocaleString()} BTU/hr
              </Badge>
            </div>
            
            {serviceType === '400G' && applianceLoad.unitsCalculated > 0 && (
              <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                <span className="font-medium text-orange-800">Total Project BTU:</span>
                <Badge className="text-base bg-orange-100 text-orange-800 px-3 py-1">
                  {calculateTotalLoad().toLocaleString()} BTU/hr
                </Badge>
              </div>
            )}
            
            <div className="text-sm text-gray-600 p-3 bg-blue-50 rounded-lg">
              <strong>Selected appliances:</strong> {appliances.filter(app => app.checked).length}
              {appliances.filter(app => app.checked).length > 0 && (
                <div className="mt-2 text-xs">
                  {appliances.filter(app => app.checked).map(app => app.name).join(', ')}
                </div>
              )}
            </div>
          </div>
        </CollapsibleFormSection>
      </div>

      <FloatingActionBar
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isFormValid()}
      />
    </div>
  );
};
