
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, ArrowRight, Home, AlertTriangle, CheckCircle } from 'lucide-react';

interface ZeroLotLineStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const ZeroLotLineStep: React.FC<ZeroLotLineStepProps> = ({
  onNext,
  onBack,
  formData,
  updateFormData
}) => {
  const [zeroLotLine, setZeroLotLine] = useState({
    hasZeroLotLine: '',
    affectedSides: '',
    easementDetails: '',
    accessConcerns: '',
    specialRequirements: '',
    ...formData.zeroLotLine
  });

  useEffect(() => {
    updateFormData({ zeroLotLine });
  }, [zeroLotLine]);

  const isFormValid = () => {
    return zeroLotLine.hasZeroLotLine !== '';
  };

  const requiresAdditionalInfo = () => {
    return zeroLotLine.hasZeroLotLine === 'yes';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Zero Lot Line Assessment</h2>
        <p className="text-gray-600">
          Determine if this 400G multi-family project has zero lot line conditions that may affect gas service installation.
        </p>
      </div>

      <Alert>
        <AlertTriangle className="w-4 h-4" />
        <AlertDescription>
          <strong>Zero Lot Line:</strong> A property where the building is constructed at or very close to the property boundary, 
          potentially affecting utility access and installation requirements.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Home className="w-5 h-5 mr-2 text-blue-600" />
            Zero Lot Line Condition
          </CardTitle>
          <CardDescription>
            Does this property have buildings constructed at or near the property line?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={zeroLotLine.hasZeroLotLine}
            onValueChange={(value) => setZeroLotLine(prev => ({ 
              ...prev, 
              hasZeroLotLine: value,
              // Clear additional fields if changing to 'no'
              ...(value === 'no' ? {
                affectedSides: '',
                easementDetails: '',
                accessConcerns: '',
                specialRequirements: ''
              } : {})
            }))}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="yes" />
              <Label htmlFor="yes">Yes, this property has zero lot line conditions</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="no" />
              <Label htmlFor="no">No, there are no zero lot line conditions</Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {requiresAdditionalInfo() && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Affected Property Sides</CardTitle>
              <CardDescription>
                Which sides of the property are affected by zero lot line conditions?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={zeroLotLine.affectedSides}
                onValueChange={(value) => setZeroLotLine(prev => ({ ...prev, affectedSides: value }))}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="front" id="front-side" />
                  <Label htmlFor="front-side">Front property line</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="side" id="side-line" />
                  <Label htmlFor="side-line">Side property line(s)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="rear" id="rear-side" />
                  <Label htmlFor="rear-side">Rear property line</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="multiple" id="multiple-sides" />
                  <Label htmlFor="multiple-sides">Multiple sides affected</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Easement and Access Details</CardTitle>
              <CardDescription>
                Describe any existing easements or access limitations due to zero lot line conditions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe existing utility easements, access restrictions, or shared property agreements..."
                value={zeroLotLine.easementDetails}
                onChange={(e) => setZeroLotLine(prev => ({ ...prev, easementDetails: e.target.value }))}
                rows={3}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Access Concerns</CardTitle>
              <CardDescription>
                Identify any specific concerns about utility access for gas service installation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe potential challenges for gas line installation, meter placement, or maintenance access..."
                value={zeroLotLine.accessConcerns}
                onChange={(e) => setZeroLotLine(prev => ({ ...prev, accessConcerns: e.target.value }))}
                rows={3}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Special Requirements</CardTitle>
              <CardDescription>
                Note any special requirements or considerations for gas service due to zero lot line conditions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe any special installation requirements, neighbor agreements, or alternative routing needs..."
                value={zeroLotLine.specialRequirements}
                onChange={(e) => setZeroLotLine(prev => ({ ...prev, specialRequirements: e.target.value }))}
                rows={3}
              />
            </CardContent>
          </Card>
        </>
      )}

      {zeroLotLine.hasZeroLotLine === 'no' && (
        <Alert>
          <CheckCircle className="w-4 h-4" />
          <AlertDescription>
            No zero lot line conditions identified. Standard gas service installation procedures will apply.
          </AlertDescription>
        </Alert>
      )}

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
