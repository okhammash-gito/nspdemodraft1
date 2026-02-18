
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Building2, Plus, Trash2, AlertCircle } from 'lucide-react';
import { CollapsibleFormSection } from './CollapsibleFormSection';
import { ResponsiveFormGrid } from './ResponsiveFormGrid';
import { FloatingActionBar } from './FloatingActionBar';

interface AdditionalStructure {
  id: string;
  type: string;
  description: string;
  serviceSize: string;
  voltage: string;
  needsService: boolean;
  distance: string;
  specialRequirements: string;
}

interface AdditionalStructuresStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const AdditionalStructuresStep: React.FC<AdditionalStructuresStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [hasAdditionalStructures, setHasAdditionalStructures] = useState(
    formData.additionalStructures?.hasStructures || false
  );
  const [structures, setStructures] = useState<AdditionalStructure[]>(
    formData.additionalStructures?.structures || []
  );

  const addStructure = () => {
    const newStructure: AdditionalStructure = {
      id: Date.now().toString(),
      type: '',
      description: '',
      serviceSize: '',
      voltage: '',
      needsService: false,
      distance: '',
      specialRequirements: ''
    };
    setStructures([...structures, newStructure]);
  };

  const removeStructure = (id: string) => {
    setStructures(structures.filter(s => s.id !== id));
  };

  const updateStructure = (id: string, field: string, value: any) => {
    setStructures(structures.map(s => 
      s.id === id ? { ...s, [field]: value } : s
    ));
  };

  const handleContinue = () => {
    updateFormData({ 
      additionalStructures: { 
        hasStructures: hasAdditionalStructures,
        structures: structures
      }
    });
    onNext();
  };

  const structureTypes = [
    { value: 'detached-garage', label: 'Detached Garage' },
    { value: 'shop', label: 'Workshop/Shop' },
    { value: 'barn', label: 'Barn' },
    { value: 'shed', label: 'Storage Shed' },
    { value: 'pool-house', label: 'Pool House' },
    { value: 'guest-house', label: 'Guest House/ADU' },
    { value: 'rv-hookup', label: 'RV Hookup' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="pb-24"> {/* Add padding bottom for floating action bar */}
      <div className="space-y-4">
        <CollapsibleFormSection
          title="Outbuildings & Additional Services"
          description="Do you have any outbuildings or additional structures that need electrical service?"
          icon={Building2}
        >
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="hasStructures"
              checked={hasAdditionalStructures}
              onCheckedChange={(checked) => {
                setHasAdditionalStructures(!!checked);
                if (!checked) setStructures([]);
              }}
            />
            <Label htmlFor="hasStructures">
              Yes, I have additional structures that need electrical service
            </Label>
          </div>
        </CollapsibleFormSection>

        {hasAdditionalStructures && (
          <>
            {structures.map((structure, index) => (
              <CollapsibleFormSection
                key={structure.id}
                title={`Structure #${index + 1}`}
                description={structure.type ? structureTypes.find(t => t.value === structure.type)?.label : 'Configure structure details'}
                defaultExpanded={index === structures.length - 1}
              >
                <div className="space-y-4">
                  <ResponsiveFormGrid columns={2}>
                    <div>
                      <Label htmlFor={`type-${structure.id}`}>Structure Type</Label>
                      <Select 
                        value={structure.type} 
                        onValueChange={(value) => updateStructure(structure.id, 'type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select structure type" />
                        </SelectTrigger>
                        <SelectContent>
                          {structureTypes.map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor={`distance-${structure.id}`}>Distance from Main Building (feet)</Label>
                      <Input
                        id={`distance-${structure.id}`}
                        type="number"
                        placeholder="e.g., 50"
                        value={structure.distance}
                        onChange={(e) => updateStructure(structure.id, 'distance', e.target.value)}
                      />
                    </div>
                  </ResponsiveFormGrid>

                  <div>
                    <Label htmlFor={`description-${structure.id}`}>Description</Label>
                    <Textarea
                      id={`description-${structure.id}`}
                      placeholder="Describe the structure and its intended use..."
                      value={structure.description}
                      onChange={(e) => updateStructure(structure.id, 'description', e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id={`needsService-${structure.id}`}
                      checked={structure.needsService}
                      onCheckedChange={(checked) => updateStructure(structure.id, 'needsService', checked)}
                    />
                    <Label htmlFor={`needsService-${structure.id}`}>
                      This structure needs electrical service
                    </Label>
                  </div>

                  {structure.needsService && (
                    <ResponsiveFormGrid columns={2}>
                      <div>
                        <Label htmlFor={`serviceSize-${structure.id}`}>Service Size</Label>
                        <Select 
                          value={structure.serviceSize} 
                          onValueChange={(value) => updateStructure(structure.id, 'serviceSize', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select service size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30A">30 Amp</SelectItem>
                            <SelectItem value="50A">50 Amp</SelectItem>
                            <SelectItem value="60A">60 Amp</SelectItem>
                            <SelectItem value="100A">100 Amp</SelectItem>
                            <SelectItem value="200A">200 Amp</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor={`voltage-${structure.id}`}>Voltage</Label>
                        <Select 
                          value={structure.voltage} 
                          onValueChange={(value) => updateStructure(structure.id, 'voltage', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select voltage" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="120V">120V Single Phase</SelectItem>
                            <SelectItem value="120/240V">120/240V Single Phase</SelectItem>
                            <SelectItem value="120/208V">120/208V Three Phase</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </ResponsiveFormGrid>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeStructure(structure.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove Structure
                    </Button>
                  </div>
                </div>
              </CollapsibleFormSection>
            ))}

            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={addStructure}
                className="border-dashed"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Another Structure
              </Button>
            </div>
          </>
        )}

        {hasAdditionalStructures && structures.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800 text-sm">Additional Structure Guidelines</h4>
                <ul className="text-blue-700 text-xs mt-1 space-y-1">
                  <li>• Separate service applications may be required for each structure</li>
                  <li>• Underground service is recommended for distances over 100 feet</li>
                  <li>• Each structure may require its own grounding system</li>
                  <li>• Local building permits may be required for new electrical installations</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <FloatingActionBar
        onBack={onBack}
        onNext={handleContinue}
      />
    </div>
  );
};
