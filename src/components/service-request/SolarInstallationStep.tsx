import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, ArrowRight, Sun, Zap, FileText } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface SolarInstallationStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const inverterTypes = [
  { id: 'string', name: 'String Inverter', description: 'Single central inverter' },
  { id: 'microinverters', name: 'Microinverters', description: 'Individual inverters per panel' },
  { id: 'hybrid', name: 'Hybrid Inverter', description: 'Combined solar + battery inverter' },
  { id: 'unknown', name: 'Not Sure Yet', description: 'Installer will recommend' }
];

export const SolarInstallationStep: React.FC<SolarInstallationStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const solarData = formData.solarDetails || {};

  const handleChange = (field: string, value: any) => {
    updateFormData({
      solarDetails: {
        ...solarData,
        [field]: value
      }
    });
  };

  const canProceed = solarData.estimatedSystemSize && solarData.roofType;

  return (
    <div className="space-y-6">
      {/* Net Metering Information */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sun className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-800">PSE Net Metering Program</h4>
              <p className="text-sm text-amber-700 mt-1">
                Receive credits on your bill for excess solar energy you send back to the grid
              </p>
              <p className="text-xs text-amber-600 mt-1">
                Systems up to 100kW qualify for residential net metering
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Specifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="w-5 h-5" />
            Solar System Specifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Estimated System Size (kW) *</Label>
              <Input
                type="number"
                placeholder="e.g., 8.5"
                value={solarData.estimatedSystemSize || ''}
                onChange={(e) => handleChange('estimatedSystemSize', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Average home: 6-10 kW | Max for net metering: 100 kW
              </p>
            </div>

            <div className="space-y-2">
              <Label>Estimated Number of Panels</Label>
              <Input
                type="number"
                placeholder="e.g., 20"
                value={solarData.numberOfPanels || ''}
                onChange={(e) => handleChange('numberOfPanels', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Inverter Type</Label>
            <RadioGroup
              value={solarData.inverterType || ''}
              onValueChange={(value) => handleChange('inverterType', value)}
              className="grid md:grid-cols-2 gap-3"
            >
              {inverterTypes.map((type) => (
                <div key={type.id} className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value={type.id} id={type.id} />
                  <Label htmlFor={type.id} className="flex-1 cursor-pointer">
                    <div className="font-medium">{type.name}</div>
                    <div className="text-xs text-muted-foreground">{type.description}</div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      {/* Roof Information */}
      <Card>
        <CardHeader>
          <CardTitle>Roof Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Roof Type *</Label>
              <Select
                value={solarData.roofType || ''}
                onValueChange={(value) => handleChange('roofType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select roof type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asphalt-shingle">Asphalt Shingle</SelectItem>
                  <SelectItem value="metal">Metal</SelectItem>
                  <SelectItem value="tile">Tile (Clay/Concrete)</SelectItem>
                  <SelectItem value="flat">Flat/Low Slope</SelectItem>
                  <SelectItem value="wood-shake">Wood Shake</SelectItem>
                  <SelectItem value="slate">Slate</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Roof Age (years)</Label>
              <Select
                value={solarData.roofAge || ''}
                onValueChange={(value) => handleChange('roofAge', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select age range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0-5">0-5 years</SelectItem>
                  <SelectItem value="6-10">6-10 years</SelectItem>
                  <SelectItem value="11-15">11-15 years</SelectItem>
                  <SelectItem value="16-20">16-20 years</SelectItem>
                  <SelectItem value="20+">20+ years</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Shading Conditions</Label>
            <RadioGroup
              value={solarData.shadingConditions || ''}
              onValueChange={(value) => handleChange('shadingConditions', value)}
              className="flex flex-wrap gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="full-sun" id="full-sun" />
                <Label htmlFor="full-sun">Full Sun (No shading)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="partial" id="partial" />
                <Label htmlFor="partial">Partial Shade</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="significant" id="significant" />
                <Label htmlFor="significant">Significant Shade</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Primary Roof Orientation</Label>
              <Select
                value={solarData.roofOrientation || ''}
                onValueChange={(value) => handleChange('roofOrientation', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select orientation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="south">South (Ideal)</SelectItem>
                  <SelectItem value="southwest">Southwest</SelectItem>
                  <SelectItem value="southeast">Southeast</SelectItem>
                  <SelectItem value="west">West</SelectItem>
                  <SelectItem value="east">East</SelectItem>
                  <SelectItem value="north">North</SelectItem>
                  <SelectItem value="flat">Flat Roof</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grid Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Grid Connection & Metering
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id="net-metering"
                checked={solarData.enrollNetMetering !== false}
                onCheckedChange={(checked) => handleChange('enrollNetMetering', checked)}
              />
              <div>
                <Label htmlFor="net-metering" className="font-medium cursor-pointer">
                  Enroll in Net Metering
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Required to receive credits for excess energy production
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id="battery-pairing"
                checked={solarData.batteryPairing || false}
                onCheckedChange={(checked) => handleChange('batteryPairing', checked)}
              />
              <div>
                <Label htmlFor="battery-pairing" className="font-medium cursor-pointer">
                  Adding Battery Storage
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Store excess solar for use during outages or peak hours
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Interconnection Application Status</Label>
            <Select
              value={solarData.interconnectionStatus || ''}
              onValueChange={(value) => handleChange('interconnectionStatus', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not-started">Not Started</SelectItem>
                <SelectItem value="application-submitted">Application Submitted</SelectItem>
                <SelectItem value="under-review">Under PSE Review</SelectItem>
                <SelectItem value="approved">Approval to Construct Received</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Installer Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Installer Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Have you selected an installer?</Label>
            <RadioGroup
              value={solarData.hasInstaller || ''}
              onValueChange={(value) => handleChange('hasInstaller', value)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="installer-yes" />
                <Label htmlFor="installer-yes">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="installer-no" />
                <Label htmlFor="installer-no">Not yet</Label>
              </div>
            </RadioGroup>
          </div>

          {solarData.hasInstaller === 'yes' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Installer Company Name</Label>
                <Input
                  placeholder="Company name"
                  value={solarData.installerName || ''}
                  onChange={(e) => handleChange('installerName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Installer Contact</Label>
                <Input
                  placeholder="Phone or email"
                  value={solarData.installerContact || ''}
                  onChange={(e) => handleChange('installerContact', e.target.value)}
                />
              </div>
            </div>
          )}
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
              placeholder="Any additional details about your solar installation..."
              value={solarData.notes || ''}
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
