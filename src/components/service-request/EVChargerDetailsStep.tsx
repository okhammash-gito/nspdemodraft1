import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, ArrowRight, Car, Zap, DollarSign } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface EVChargerDetailsStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const chargerBrands = [
  { id: 'chargepoint', name: 'ChargePoint' },
  { id: 'tesla', name: 'Tesla Wall Connector' },
  { id: 'juicebox', name: 'JuiceBox' },
  { id: 'clipper-creek', name: 'ClipperCreek' },
  { id: 'grizzl-e', name: 'Grizzl-E' },
  { id: 'wallbox', name: 'Wallbox' },
  { id: 'emporia', name: 'Emporia' },
  { id: 'other', name: 'Other' }
];

const vehicleMakes = [
  'Tesla', 'Ford', 'Chevrolet', 'BMW', 'Audi', 'Mercedes-Benz', 
  'Volkswagen', 'Hyundai', 'Kia', 'Rivian', 'Lucid', 'Nissan', 
  'Toyota', 'Honda', 'Porsche', 'Other'
];

export const EVChargerDetailsStep: React.FC<EVChargerDetailsStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const evData = formData.evChargerDetails || {};

  const handleChange = (field: string, value: any) => {
    updateFormData({
      evChargerDetails: {
        ...evData,
        [field]: value
      }
    });
  };

  const canProceed = evData.chargerLevel && evData.installationLocation && evData.existingPanelCapacity;

  return (
    <div className="space-y-6">
      {/* Rebate Information Banner */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-green-800">PSE EV Charger Rebates Available</h4>
              <p className="text-sm text-green-700 mt-1">
                Standard rebate: <strong>$300</strong> | Income-qualifying: <strong>up to $1,000</strong>
              </p>
              <p className="text-xs text-green-600 mt-1">
                Enroll in PSE Flex EV program for additional time-of-use rate savings
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charger Specifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Car className="w-5 h-5" />
            Charger Specifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Charger Level *</Label>
              <RadioGroup
                value={evData.chargerLevel || ''}
                onValueChange={(value) => handleChange('chargerLevel', value)}
              >
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="level1" id="level1" />
                  <Label htmlFor="level1" className="flex-1 cursor-pointer">
                    <div className="font-medium">Level 1 (120V)</div>
                    <div className="text-xs text-muted-foreground">Standard outlet, 3-5 miles/hour</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="level2" id="level2" />
                  <Label htmlFor="level2" className="flex-1 cursor-pointer">
                    <div className="font-medium">Level 2 (240V)</div>
                    <div className="text-xs text-muted-foreground">Dedicated circuit, 25-30 miles/hour</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label>Charger Brand/Model</Label>
              <Select
                value={evData.chargerBrand || ''}
                onValueChange={(value) => handleChange('chargerBrand', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {chargerBrands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {evData.chargerLevel === 'level2' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Amperage</Label>
                <Select
                  value={evData.amperage || ''}
                  onValueChange={(value) => handleChange('amperage', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select amperage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="32">32A (common)</SelectItem>
                    <SelectItem value="40">40A</SelectItem>
                    <SelectItem value="48">48A (fastest Level 2)</SelectItem>
                    <SelectItem value="50">50A</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Number of Charging Stations</Label>
                <Select
                  value={evData.numberOfStations || '1'}
                  onValueChange={(value) => handleChange('numberOfStations', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Station</SelectItem>
                    <SelectItem value="2">2 Stations</SelectItem>
                    <SelectItem value="3">3 Stations</SelectItem>
                    <SelectItem value="4">4+ Stations</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Installation Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Installation Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Installation Location *</Label>
              <Select
                value={evData.installationLocation || ''}
                onValueChange={(value) => handleChange('installationLocation', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="garage-attached">Attached Garage</SelectItem>
                  <SelectItem value="garage-detached">Detached Garage</SelectItem>
                  <SelectItem value="carport">Carport</SelectItem>
                  <SelectItem value="driveway">Driveway (Outdoor)</SelectItem>
                  <SelectItem value="parking-structure">Parking Structure</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Existing Electrical Panel Capacity *</Label>
              <Select
                value={evData.existingPanelCapacity || ''}
                onValueChange={(value) => handleChange('existingPanelCapacity', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select capacity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="100">100A</SelectItem>
                  <SelectItem value="150">150A</SelectItem>
                  <SelectItem value="200">200A</SelectItem>
                  <SelectItem value="400">400A+</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Panel Upgrade Required?</Label>
            <RadioGroup
              value={evData.panelUpgradeRequired || ''}
              onValueChange={(value) => handleChange('panelUpgradeRequired', value)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="upgrade-yes" />
                <Label htmlFor="upgrade-yes">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="upgrade-no" />
                <Label htmlFor="upgrade-no">No</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="unsure" id="upgrade-unsure" />
                <Label htmlFor="upgrade-unsure">Not Sure</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Distance from Panel to Charger (ft)</Label>
              <Input
                type="number"
                placeholder="Estimated feet"
                value={evData.distanceFromPanel || ''}
                onChange={(e) => handleChange('distanceFromPanel', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Information */}
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Vehicle Make</Label>
              <Select
                value={evData.vehicleMake || ''}
                onValueChange={(value) => handleChange('vehicleMake', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select make" />
                </SelectTrigger>
                <SelectContent>
                  {vehicleMakes.map((make) => (
                    <SelectItem key={make} value={make.toLowerCase()}>
                      {make}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Vehicle Model</Label>
              <Input
                placeholder="e.g., Model 3, Mach-E, ID.4"
                value={evData.vehicleModel || ''}
                onChange={(e) => handleChange('vehicleModel', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PSE Programs */}
      <Card>
        <CardHeader>
          <CardTitle>PSE Programs & Rebates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id="flex-ev"
                checked={evData.enrollFlexEV || false}
                onCheckedChange={(checked) => handleChange('enrollFlexEV', checked)}
              />
              <div>
                <Label htmlFor="flex-ev" className="font-medium cursor-pointer">
                  Enroll in PSE Flex EV Program
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Get discounted electricity rates for EV charging during off-peak hours (9pm-7am)
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id="income-qualifying"
                checked={evData.incomeQualifying || false}
                onCheckedChange={(checked) => handleChange('incomeQualifying', checked)}
              />
              <div>
                <Label htmlFor="income-qualifying" className="font-medium cursor-pointer">
                  Apply for Income-Qualifying Rebate
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Up to $1,000 rebate for eligible households (income verification required)
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id="standard-rebate"
                checked={evData.applyStandardRebate || false}
                onCheckedChange={(checked) => handleChange('applyStandardRebate', checked)}
              />
              <div>
                <Label htmlFor="standard-rebate" className="font-medium cursor-pointer">
                  Apply for Standard $300 Rebate
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Available to all PSE residential electric customers
                </p>
              </div>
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
            <Label>Special Instructions or Notes</Label>
            <Textarea
              placeholder="Any additional details about your installation requirements..."
              value={evData.notes || ''}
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
