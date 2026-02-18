
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, Calculator, Zap, AlertTriangle } from 'lucide-react';

interface LoadCalculationStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const LoadCalculationStep: React.FC<LoadCalculationStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [loadData, setLoadData] = useState({
    squareFootage: formData.loadCalculation?.squareFootage || '',
    heatingType: formData.loadCalculation?.heatingType || [],
    coolingType: formData.loadCalculation?.coolingType || [],
    appliances: formData.loadCalculation?.appliances || [],
    totalCalculatedLoad: formData.loadCalculation?.totalCalculatedLoad || 0
  });

  const heatingOptions = [
    { id: 'electric-heat', label: 'Electric Heat Pump', watts: 15000 },
    { id: 'electric-furnace', label: 'Electric Furnace', watts: 20000 },
    { id: 'baseboard', label: 'Electric Baseboard', watts: 10000 },
    { id: 'gas-furnace', label: 'Gas Furnace (with electric blower)', watts: 800 }
  ];

  const coolingOptions = [
    { id: 'central-ac', label: 'Central Air Conditioning', watts: 5000 },
    { id: 'heat-pump-cooling', label: 'Heat Pump (cooling mode)', watts: 4000 },
    { id: 'window-units', label: 'Window/Wall Units', watts: 2000 }
  ];

  const applianceOptions = [
    { id: 'electric-range', label: 'Electric Range/Cooktop', watts: 8000 },
    { id: 'electric-oven', label: 'Electric Oven', watts: 4000 },
    { id: 'electric-dryer', label: 'Electric Dryer', watts: 5000 },
    { id: 'electric-water-heater', label: 'Electric Water Heater', watts: 4500 },
    { id: 'garbage-disposal', label: 'Garbage Disposal', watts: 800 },
    { id: 'dishwasher', label: 'Dishwasher', watts: 1800 },
    { id: 'ev-charger', label: 'EV Charger (Level 2)', watts: 7200 },
    { id: 'hot-tub', label: 'Hot Tub/Spa', watts: 6000 }
  ];

  const handleCheckboxChange = (category: string, itemId: string, checked: boolean) => {
    setLoadData(prev => ({
      ...prev,
      [category]: checked 
        ? [...prev[category], itemId]
        : prev[category].filter((id: string) => id !== itemId)
    }));
  };

  const calculateTotalLoad = () => {
    let total = 0;
    
    // Base load for square footage (3 watts per sq ft)
    const sqft = parseInt(loadData.squareFootage) || 0;
    total += sqft * 3;

    // Add heating loads
    loadData.heatingType.forEach((heatingId: string) => {
      const heating = heatingOptions.find(h => h.id === heatingId);
      if (heating) total += heating.watts;
    });

    // Add cooling loads
    loadData.coolingType.forEach((coolingId: string) => {
      const cooling = coolingOptions.find(c => c.id === coolingId);
      if (cooling) total += cooling.watts;
    });

    // Add appliance loads
    loadData.appliances.forEach((applianceId: string) => {
      const appliance = applianceOptions.find(a => a.id === applianceId);
      if (appliance) total += appliance.watts;
    });

    return total;
  };

  React.useEffect(() => {
    const total = calculateTotalLoad();
    setLoadData(prev => ({ ...prev, totalCalculatedLoad: total }));
  }, [loadData.squareFootage, loadData.heatingType, loadData.coolingType, loadData.appliances]);

  const handleContinue = () => {
    updateFormData({ loadCalculation: loadData });
    onNext();
  };

  const isFormValid = loadData.squareFootage && loadData.totalCalculatedLoad > 0;
  const recommendedService = loadData.totalCalculatedLoad > 48000 ? '400A' : 
                           loadData.totalCalculatedLoad > 24000 ? '200A' : '100A';

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Load Calculation
          </h2>
          <p className="text-gray-600">
            Help us calculate your electrical load requirements
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2 text-pse-blue" />
                Basic Load
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="squareFootage">Total Square Footage *</Label>
                <Input
                  id="squareFootage"
                  type="number"
                  value={loadData.squareFootage}
                  onChange={(e) => setLoadData(prev => ({ ...prev, squareFootage: e.target.value }))}
                  placeholder="2000"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Finished living space only
                </p>
              </div>

              <div className="pt-4 border-t">
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span>Base Load (3W/sq ft):</span>
                    <span>{(parseInt(loadData.squareFootage) || 0) * 3}W</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* HVAC Systems */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2 text-pse-blue" />
                HVAC & Appliances
              </CardTitle>
              <CardDescription>
                Select all systems and appliances that will be installed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-base font-medium">Heating Systems</Label>
                  <div className="mt-2 space-y-2">
                    {heatingOptions.map((option) => (
                      <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox 
                          id={option.id}
                          checked={loadData.heatingType.includes(option.id)}
                          onCheckedChange={(checked) => handleCheckboxChange('heatingType', option.id, !!checked)}
                        />
                        <Label htmlFor={option.id} className="text-sm flex-1">
                          {option.label}
                        </Label>
                        <span className="text-xs text-gray-500">{option.watts}W</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Cooling Systems</Label>
                  <div className="mt-2 space-y-2">
                    {coolingOptions.map((option) => (
                      <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox 
                          id={option.id}
                          checked={loadData.coolingType.includes(option.id)}
                          onCheckedChange={(checked) => handleCheckboxChange('coolingType', option.id, !!checked)}
                        />
                        <Label htmlFor={option.id} className="text-sm flex-1">
                          {option.label}
                        </Label>
                        <span className="text-xs text-gray-500">{option.watts}W</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Label className="text-base font-medium">Major Appliances</Label>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {applianceOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={option.id}
                        checked={loadData.appliances.includes(option.id)}
                        onCheckedChange={(checked) => handleCheckboxChange('appliances', option.id, !!checked)}
                      />
                      <Label htmlFor={option.id} className="text-sm flex-1">
                        {option.label}
                      </Label>
                      <span className="text-xs text-gray-500">{option.watts}W</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Load Summary */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Load Calculation Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-lg font-medium">Total Calculated Load:</span>
                <span className="text-2xl font-bold text-pse-blue">
                  {loadData.totalCalculatedLoad.toLocaleString()}W
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Recommended Service Size:</span>
                <span className="font-bold text-green-600">{recommendedService}</span>
              </div>
            </div>

            {loadData.totalCalculatedLoad > 0 && (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-amber-800 text-sm">Load Calculation Note</h4>
                    <p className="text-amber-700 text-xs mt-1">
                      This is an estimated load calculation. Final service size will be determined by PSE engineering review based on actual electrical plans and local code requirements.
                    </p>
                  </div>
                </div>
              </div>
            )}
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
