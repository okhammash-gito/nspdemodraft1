import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, ArrowRight, Battery, Zap, Home, AlertTriangle } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface BatteryStorageStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const batteryBrands = [
  { id: 'tesla-powerwall', name: 'Tesla Powerwall', capacity: '13.5 kWh' },
  { id: 'enphase', name: 'Enphase IQ Battery', capacity: '3.3-10.5 kWh' },
  { id: 'lg-chem', name: 'LG Chem RESU', capacity: '9.8-16 kWh' },
  { id: 'sonnen', name: 'sonnen eco', capacity: '5-20 kWh' },
  { id: 'generac', name: 'Generac PWRcell', capacity: '9-18 kWh' },
  { id: 'franklin', name: 'Franklin WholePower', capacity: '13.6 kWh' },
  { id: 'other', name: 'Other', capacity: '' }
];

const criticalLoads = [
  { id: 'refrigerator', label: 'Refrigerator/Freezer' },
  { id: 'medical', label: 'Medical Equipment' },
  { id: 'sump-pump', label: 'Sump Pump' },
  { id: 'garage-door', label: 'Garage Door' },
  { id: 'lights', label: 'Essential Lighting' },
  { id: 'internet', label: 'Internet/Router' },
  { id: 'hvac', label: 'HVAC System' },
  { id: 'well-pump', label: 'Well Pump' },
  { id: 'security', label: 'Security System' },
  { id: 'ev-charger', label: 'EV Charger' }
];

export const BatteryStorageStep: React.FC<BatteryStorageStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const batteryData = formData.batteryDetails || {};

  const handleChange = (field: string, value: any) => {
    updateFormData({
      batteryDetails: {
        ...batteryData,
        [field]: value
      }
    });
  };

  const toggleCriticalLoad = (loadId: string) => {
    const currentLoads = batteryData.criticalLoads || [];
    const newLoads = currentLoads.includes(loadId)
      ? currentLoads.filter((id: string) => id !== loadId)
      : [...currentLoads, loadId];
    handleChange('criticalLoads', newLoads);
  };

  const canProceed = batteryData.batteryCapacity && batteryData.installationLocation && batteryData.primaryUseCase;

  return (
    <div className="space-y-6">
      {/* Information Banner */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Battery className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-800">Battery Storage Installation</h4>
              <p className="text-sm text-blue-700 mt-1">
                PSE requires notification for all battery storage installations connected to the grid
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Most residential batteries require a simple notification form rather than full interconnection
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Battery Specifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Battery className="w-5 h-5" />
            Battery Specifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Battery Brand/Model</Label>
              <Select
                value={batteryData.batteryBrand || ''}
                onValueChange={(value) => handleChange('batteryBrand', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select battery" />
                </SelectTrigger>
                <SelectContent>
                  {batteryBrands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name} {brand.capacity && `(${brand.capacity})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Total Capacity (kWh) *</Label>
              <Input
                type="number"
                placeholder="e.g., 13.5"
                value={batteryData.batteryCapacity || ''}
                onChange={(e) => handleChange('batteryCapacity', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Total storage capacity in kilowatt-hours
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Number of Battery Units</Label>
              <Select
                value={batteryData.numberOfUnits || '1'}
                onValueChange={(value) => handleChange('numberOfUnits', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Unit</SelectItem>
                  <SelectItem value="2">2 Units</SelectItem>
                  <SelectItem value="3">3 Units</SelectItem>
                  <SelectItem value="4">4+ Units</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Continuous Power Output (kW)</Label>
              <Input
                type="number"
                placeholder="e.g., 5"
                value={batteryData.powerOutput || ''}
                onChange={(e) => handleChange('powerOutput', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Installation Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            Installation Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Installation Location *</Label>
              <Select
                value={batteryData.installationLocation || ''}
                onValueChange={(value) => handleChange('installationLocation', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="garage-interior">Garage (Interior Wall)</SelectItem>
                  <SelectItem value="garage-exterior">Garage (Exterior Wall)</SelectItem>
                  <SelectItem value="utility-room">Utility Room</SelectItem>
                  <SelectItem value="basement">Basement</SelectItem>
                  <SelectItem value="outdoor-wall">Outdoor Wall Mount</SelectItem>
                  <SelectItem value="outdoor-ground">Outdoor Ground Mount</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Climate Control Required?</Label>
              <RadioGroup
                value={batteryData.climateControl || ''}
                onValueChange={(value) => handleChange('climateControl', value)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="climate-yes" />
                  <Label htmlFor="climate-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="climate-no" />
                  <Label htmlFor="climate-no">No</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="integrated" id="climate-integrated" />
                  <Label htmlFor="climate-integrated">Built-in</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Paired with Solar System? *</Label>
            <RadioGroup
              value={batteryData.pairedWithSolar || ''}
              onValueChange={(value) => handleChange('pairedWithSolar', value)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes-existing" id="solar-existing" />
                <Label htmlFor="solar-existing">Yes - Existing Solar</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes-new" id="solar-new" />
                <Label htmlFor="solar-new">Yes - Installing Together</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="solar-no" />
                <Label htmlFor="solar-no">No - Standalone Battery</Label>
              </div>
            </RadioGroup>
          </div>

          {batteryData.pairedWithSolar === 'yes-existing' && (
            <div className="grid md:grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
              <div className="space-y-2">
                <Label>Existing Solar System Size (kW)</Label>
                <Input
                  type="number"
                  placeholder="e.g., 8.5"
                  value={batteryData.existingSolarSize || ''}
                  onChange={(e) => handleChange('existingSolarSize', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Year Installed</Label>
                <Input
                  type="number"
                  placeholder="e.g., 2022"
                  value={batteryData.solarInstallYear || ''}
                  onChange={(e) => handleChange('solarInstallYear', e.target.value)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Primary Use Case */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Primary Use Case
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>What is the primary purpose of this battery? *</Label>
            <RadioGroup
              value={batteryData.primaryUseCase || ''}
              onValueChange={(value) => handleChange('primaryUseCase', value)}
            >
              <div className="grid md:grid-cols-2 gap-3">
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="backup" id="use-backup" />
                  <Label htmlFor="use-backup" className="flex-1 cursor-pointer">
                    <div className="font-medium">Backup Power</div>
                    <div className="text-xs text-muted-foreground">Power during outages</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="solar-storage" id="use-solar" />
                  <Label htmlFor="use-solar" className="flex-1 cursor-pointer">
                    <div className="font-medium">Solar Storage</div>
                    <div className="text-xs text-muted-foreground">Store excess solar production</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="time-of-use" id="use-tou" />
                  <Label htmlFor="use-tou" className="flex-1 cursor-pointer">
                    <div className="font-medium">Time-of-Use Optimization</div>
                    <div className="text-xs text-muted-foreground">Shift usage to off-peak rates</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="all" id="use-all" />
                  <Label htmlFor="use-all" className="flex-1 cursor-pointer">
                    <div className="font-medium">All of the Above</div>
                    <div className="text-xs text-muted-foreground">Maximum flexibility</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      {/* Critical Loads */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Critical Loads to Back Up
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Select the appliances and systems you want to power during an outage:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {criticalLoads.map((load) => (
              <div
                key={load.id}
                className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                  (batteryData.criticalLoads || []).includes(load.id)
                    ? 'bg-blue-50 border-blue-300'
                    : 'hover:bg-muted'
                }`}
                onClick={() => toggleCriticalLoad(load.id)}
              >
                <Checkbox
                  checked={(batteryData.criticalLoads || []).includes(load.id)}
                  onChange={() => {}}
                />
                <Label className="cursor-pointer text-sm">{load.label}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* PSE Notification */}
      <Card>
        <CardHeader>
          <CardTitle>PSE Requirements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3 p-3 border rounded-lg">
            <Checkbox
              id="pse-notification"
              checked={batteryData.pseNotificationAcknowledged || false}
              onCheckedChange={(checked) => handleChange('pseNotificationAcknowledged', checked)}
            />
            <div>
              <Label htmlFor="pse-notification" className="font-medium cursor-pointer">
                I acknowledge PSE battery notification requirements
              </Label>
              <p className="text-xs text-muted-foreground mt-1">
                PSE requires notification of all grid-connected battery installations for safety coordination
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Special Requirements or Notes</Label>
            <Textarea
              placeholder="Any additional details about your battery installation..."
              value={batteryData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
        <Button variant="outline" onClick={onBack} className="px-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={onNext} disabled={!canProceed} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
