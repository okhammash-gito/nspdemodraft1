
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Building2, Waves, Store, Utensils } from 'lucide-react';

interface NonResidentialSpacesStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

interface SpaceType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  gasRequired: boolean;
}

export const NonResidentialSpacesStep: React.FC<NonResidentialSpacesStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const serviceType = formData.serviceType;
  
  const [nonResidentialSpaces, setNonResidentialSpaces] = useState(() => {
    const saved = formData.nonResidentialSpaces || {};
    return {
      hasNonResidentialSpaces: saved.hasNonResidentialSpaces || false,
      selectedSpaces: Array.isArray(saved.selectedSpaces) ? saved.selectedSpaces : Object.values(saved.selectedSpaces || {}),
      spaceDetails: saved.spaceDetails || {},
      additionalNotes: saved.additionalNotes || '',
    };
  });

  const spaceTypes: SpaceType[] = [
    {
      id: 'recreation-center',
      name: 'Recreation Center',
      description: 'Community center with activities and events',
      icon: Building2,
      gasRequired: true
    },
    {
      id: 'pool-area',
      name: 'Pool/Spa Area',
      description: 'Swimming pool, hot tub, or spa facilities',
      icon: Waves,
      gasRequired: true
    },
    {
      id: 'commercial-space',
      name: 'Commercial Space',
      description: 'Retail, office, or commercial tenant space',
      icon: Store,
      gasRequired: true
    },
    {
      id: 'restaurant',
      name: 'Restaurant/Food Service',
      description: 'Food preparation and dining facilities',
      icon: Utensils,
      gasRequired: true
    }
  ];

  useEffect(() => {
    updateFormData({ nonResidentialSpaces });
  }, [nonResidentialSpaces]);

  const handleSpaceSelection = (spaceId: string, checked: boolean) => {
    setNonResidentialSpaces(prev => ({
      ...prev,
      selectedSpaces: checked 
        ? [...prev.selectedSpaces, spaceId]
        : prev.selectedSpaces.filter(id => id !== spaceId)
    }));
  };

  const handleSpaceDetailChange = (spaceId: string, field: string, value: string) => {
    setNonResidentialSpaces(prev => ({
      ...prev,
      spaceDetails: {
        ...prev.spaceDetails,
        [spaceId]: {
          ...prev.spaceDetails[spaceId],
          [field]: value
        }
      }
    }));
  };

  const canSkipStep = () => {
    // Allow skipping if no non-residential spaces are selected
    return !nonResidentialSpaces.hasNonResidentialSpaces;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Non-Residential Spaces</h2>
        <p className="text-gray-600">
          Identify any non-residential spaces that require gas service in your {serviceType} project.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Non-Residential Space Assessment</CardTitle>
          <CardDescription>
            Does this project include any non-residential spaces that will require gas service?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="hasNonResidentialSpaces"
              checked={nonResidentialSpaces.hasNonResidentialSpaces}
              onCheckedChange={(checked) => 
                setNonResidentialSpaces(prev => ({ 
                  ...prev, 
                  hasNonResidentialSpaces: checked as boolean,
                  selectedSpaces: checked ? prev.selectedSpaces : [],
                  spaceDetails: checked ? prev.spaceDetails : {}
                }))
              }
            />
            <Label htmlFor="hasNonResidentialSpaces">
              Yes, this project includes non-residential spaces requiring gas service
            </Label>
          </div>
        </CardContent>
      </Card>

      {nonResidentialSpaces.hasNonResidentialSpaces && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Space Types</CardTitle>
              <CardDescription>
                Select all non-residential spaces that will be included in this project.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {spaceTypes.map((space) => {
                  const Icon = space.icon;
                  const isSelected = nonResidentialSpaces.selectedSpaces.includes(space.id);
                  
                  return (
                    <div
                      key={space.id}
                      className={`p-4 border rounded-lg transition-colors ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <Checkbox
                          id={space.id}
                          checked={isSelected}
                          onCheckedChange={(checked) => handleSpaceSelection(space.id, checked as boolean)}
                        />
                        <Icon className="w-5 h-5 text-blue-600" />
                        <div className="flex-1">
                          <Label htmlFor={space.id} className="font-medium">
                            {space.name}
                          </Label>
                          {space.gasRequired && (
                            <Badge variant="secondary" className="ml-2 text-xs">
                              Gas Required
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 ml-8">
                        {space.description}
                      </p>
                      
                      {isSelected && (
                        <div className="mt-3 ml-8 space-y-2">
                          <div>
                            <Label htmlFor={`${space.id}-size`} className="text-sm">
                              Square Footage
                            </Label>
                            <Input
                              id={`${space.id}-size`}
                              type="number"
                              placeholder="Enter square feet"
                              value={nonResidentialSpaces.spaceDetails[space.id]?.size || ''}
                              onChange={(e) => handleSpaceDetailChange(space.id, 'size', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor={`${space.id}-btu`} className="text-sm">
                              Estimated BTU Requirements
                            </Label>
                            <Input
                              id={`${space.id}-btu`}
                              type="number"
                              placeholder="Enter BTU/hr"
                              value={nonResidentialSpaces.spaceDetails[space.id]?.btu || ''}
                              onChange={(e) => handleSpaceDetailChange(space.id, 'btu', e.target.value)}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>
                Provide any additional details about the non-residential spaces and their gas requirements.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe any special requirements, operating hours, or additional considerations for the non-residential spaces..."
                value={nonResidentialSpaces.additionalNotes}
                onChange={(e) => setNonResidentialSpaces(prev => ({ 
                  ...prev, 
                  additionalNotes: e.target.value 
                }))}
                rows={4}
              />
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
        <Button variant="outline" onClick={onBack} className="px-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div className="flex space-x-2">
          {canSkipStep() && (
            <Button variant="outline" onClick={onNext} className="text-gray-500">
              Skip Step
            </Button>
          )}
          <Button onClick={onNext} className="bg-pse-teal hover:bg-pse-tealDark text-white px-6">
            Next
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
