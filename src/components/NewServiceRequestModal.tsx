import React, { useState } from 'react';
import { X, Check, AlertTriangle, Upload, Home, Zap, FileText, Flame, Building, Plus, Trash2 } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ServiceType = 'electric' | 'gas' | 'electric-and-gas' | null;
type ServiceSubType = string | null;

const electricSubTypes = [
  { id: "100e", label: "Single-family residential (100E)" },
  { id: "400e", label: "Multi-family residential (400E)" },
  { id: "plate", label: "Plat application" },
  { id: "201e", label: "Non-residential (201E)" }
];

const gasSubTypes = [
  { id: "100g", label: "Single-family residential (100G)" },
  { id: "400g", label: "Multi-family residential (400G)" },
  { id: "platg", label: "Plat application" },
  { id: "201g", label: "Non-residential (201G)" }
];

const combinedSubTypes = [
  { id: "100eg", label: "Single-family residential" },
  { id: "plateg", label: "Plat application" }
];

// Panel size options
const panelSizeOptions = [
  { value: "200A", label: "200A (Default)" },
  { value: "320A", label: "320A" },
  { value: "400A", label: "400A (CT)" }
];

// Meter location options
const meterLocationOptions = [
  { value: "front", label: "Front" },
  { value: "left", label: "Left Side" },
  { value: "right", label: "Right Side" },
  { value: "back", label: "Back (Not Recommended)" }
];

// EV Charger levels
const evLevels = [
  { value: "level1", label: "Level 1 (120V)" },
  { value: "level2", label: "Level 2 (240V)" },
  { value: "level3", label: "Level 3 (DC Fast Charging)" }
];

// Large electrical loads
const largeLoads = [
  { id: "heat", label: "Electric Heat" },
  { id: "heatpump", label: "Heat Pump/AC" },
  { id: "waterheater", label: "On-Demand Water Heater" },
  { id: "ev", label: "Electric Vehicle Charger" },
  { id: "hottub", label: "Hot Tub / Sauna" },
  { id: "other", label: "Other Large Load" }
];

// New interfaces for 400G workflow
interface Building {
  id: string;
  number: string;
  unitCount: string;
  avgSqFt: string;
  gasMeters: string;
  serviceAddress: string;
  meterLocation: string;
  manifoldPiping: boolean;
  manifoldDetails: string;
}

interface UnitAppliances {
  buildingId: string;
  unitNumber: string;
  clothesDryer: { selected: boolean; btu: string };
  decorativeFireplace: { selected: boolean; btu: string };
  heatFireplace: { selected: boolean; btu: string };
  spaceHeating: { selected: boolean; btu: string };
  waterHeating: { selected: boolean; btu: string };
  onDemandWaterHeating: { selected: boolean; btu: string };
  cooking: { selected: boolean; btu: string };
  other: { selected: boolean; btu: string; description: string };
}

const gasApplianceTypes = [
  { id: "clothesDryer", label: "Clothes Dryer", defaultBtu: "25000" },
  { id: "decorativeFireplace", label: "Decorative Fireplace", defaultBtu: "30000" },
  { id: "heatFireplace", label: "Heat-rated Fireplace", defaultBtu: "45000" },
  { id: "spaceHeating", label: "Space Heating", defaultBtu: "80000" },
  { id: "waterHeating", label: "Water Heating", defaultBtu: "40000" },
  { id: "onDemandWaterHeating", label: "On-Demand Water Heating", defaultBtu: "180000" },
  { id: "cooking", label: "Cooking", defaultBtu: "65000" },
  { id: "other", label: "Other", defaultBtu: "0" }
];

interface NewServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewServiceRequestModal({ isOpen, onClose }: NewServiceRequestModalProps) {
  const [serviceType, setServiceType] = useState<ServiceType>(null);
  const [serviceSubType, setServiceSubType] = useState<ServiceSubType>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [wizardStarted, setWizardStarted] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  
  // Form states for the wizard
  const [projectDetails, setProjectDetails] = useState({
    address: "",
    parcelId: "",
    zipCode: "",
    hasOutbuildings: false,
    outbuildingSize: ""
  });
  
  const [meterDetails, setMeterDetails] = useState({
    panelSize: "200A",
    meterLocation: "front",
    meterHeight: "5",
    selectedLoads: [] as string[],
    evChargerLevel: "",
    estimatedLoad: "",
    otherLoadDescription: ""
  });
  
  const [tempPower, setTempPower] = useState({
    needed: false,
    type: "underground",
    duration: "3",
    proximityInfo: ""
  });
  
  // New state for 400G workflow
  const [gasProjectDetails, setGasProjectDetails] = useState({
    siteAddress: "",
    parcelId: "",
    buildingCount: "1",
    hasNonResidential: false,
    nonResDescription: ""
  });
  
  const [buildings, setBuildings] = useState<Building[]>([{
    id: "building-1",
    number: "1",
    unitCount: "",
    avgSqFt: "",
    gasMeters: "",
    serviceAddress: "",
    meterLocation: "front",
    manifoldPiping: false,
    manifoldDetails: ""
  }]);
  
  const [unitAppliances, setUnitAppliances] = useState<UnitAppliances[]>([]);
  const [currentBuildingForAppliances, setCurrentBuildingForAppliances] = useState<string>("");
  const [currentUnitForAppliances, setCurrentUnitForAppliances] = useState<string>("1");
  
  const [gasTrenching, setGasTrenching] = useState({
    preference: "pse",
    needsRelocation: false,
    relocationDetails: ""
  });
  
  const form = useForm();
  
  const getSubTypeOptions = () => {
    switch (serviceType) {
      case 'electric':
        return electricSubTypes;
      case 'gas':
        return gasSubTypes;
      case 'electric-and-gas':
        return combinedSubTypes;
      default:
        return [];
    }
  };
  
  const handleServiceTypeSelect = (type: ServiceType) => {
    setServiceType(type);
    setServiceSubType(null);
    setCurrentStep(2);
  };
  
  const handleServiceSubTypeSelect = (subType: string) => {
    setServiceSubType(subType);
    
    // If it's 100E (single-family electric), prepare to start the wizard
    if (subType === "100e") {
      setWizardStarted(true);
      setWizardStep(1);
    } else if (subType === "400g") {
      // Start wizard for 400G (multi-family gas)
      setWizardStarted(true);
      setWizardStep(1);
    }
  };
  
  // New functions for 400G workflow
  const addBuilding = () => {
    const newBuilding: Building = {
      id: `building-${buildings.length + 1}`,
      number: (buildings.length + 1).toString(),
      unitCount: "",
      avgSqFt: "",
      gasMeters: "",
      serviceAddress: "",
      meterLocation: "front",
      manifoldPiping: false,
      manifoldDetails: ""
    };
    setBuildings([...buildings, newBuilding]);
  };
  
  const removeBuilding = (buildingId: string) => {
    if (buildings.length > 1) {
      setBuildings(buildings.filter(b => b.id !== buildingId));
      setUnitAppliances(unitAppliances.filter(ua => ua.buildingId !== buildingId));
    }
  };
  
  const updateBuilding = (buildingId: string, field: keyof Building, value: string | boolean) => {
    setBuildings(buildings.map(b => 
      b.id === buildingId ? { ...b, [field]: value } : b
    ));
  };
  
  const calculateTotalBTU = (buildingId: string, unitNumber: string) => {
    const unit = unitAppliances.find(ua => ua.buildingId === buildingId && ua.unitNumber === unitNumber);
    if (!unit) return 0;
    
    let total = 0;
    gasApplianceTypes.forEach(appliance => {
      const appData = unit[appliance.id as keyof UnitAppliances] as any;
      if (appData?.selected) {
        total += parseInt(appData.btu || '0');
      }
    });
    
    return total;
  };
  
  const calculateBuildingBTU = (buildingId: string) => {
    const building = buildings.find(b => b.id === buildingId);
    if (!building) return 0;
    
    let total = 0;
    const unitCount = parseInt(building.unitCount || '0');
    
    for (let i = 1; i <= unitCount; i++) {
      total += calculateTotalBTU(buildingId, i.toString());
    }
    
    return total;
  };
  
  const initializeUnitAppliances = (buildingId: string, unitCount: number) => {
    const existingUnits = unitAppliances.filter(ua => ua.buildingId === buildingId);
    const newUnits: UnitAppliances[] = [];
    
    for (let i = 1; i <= unitCount; i++) {
      const unitNumber = i.toString();
      const existing = existingUnits.find(ua => ua.unitNumber === unitNumber);
      
      if (!existing) {
        newUnits.push({
          buildingId,
          unitNumber,
          clothesDryer: { selected: false, btu: '' },
          decorativeFireplace: { selected: false, btu: '' },
          heatFireplace: { selected: false, btu: '' },
          spaceHeating: { selected: false, btu: '' },
          waterHeating: { selected: false, btu: '' },
          onDemandWaterHeating: { selected: false, btu: '' },
          cooking: { selected: false, btu: '' },
          other: { selected: false, btu: '', description: '' }
        });
      }
    }
    
    if (newUnits.length > 0) {
      setUnitAppliances([
        ...unitAppliances.filter(ua => ua.buildingId !== buildingId || parseInt(ua.unitNumber) <= unitCount),
        ...newUnits
      ]);
    }
  };
  
  const handleSubmit = () => {
    if (serviceSubType === "100e" && !wizardStarted) {
      // Start wizard for 100e
      setWizardStarted(true);
      return;
    }
    
    // In a real application, this would submit the form or navigate to the next step
    console.log('Submitted service request:', { 
      serviceType, 
      serviceSubType,
      projectDetails,
      meterDetails,
      tempPower
    });
    
    // Reset form and close modal
    resetForm();
    onClose();
  };
  
  const handleBack = () => {
    if (wizardStarted) {
      if (wizardStep > 1) {
        setWizardStep(wizardStep - 1);
      } else {
        setWizardStarted(false);
      }
      return;
    }
    
    setCurrentStep(1);
    setServiceSubType(null);
  };
  
  const handleNext = () => {
    if (wizardStarted && wizardStep < 6) {
      setWizardStep(wizardStep + 1);
    }
  };
  
  const resetForm = () => {
    setServiceType(null);
    setServiceSubType(null);
    setCurrentStep(1);
    setWizardStarted(false);
    setWizardStep(1);
    setProjectDetails({
      address: "",
      parcelId: "",
      zipCode: "",
      hasOutbuildings: false,
      outbuildingSize: ""
    });
    setMeterDetails({
      panelSize: "200A",
      meterLocation: "front",
      meterHeight: "5",
      selectedLoads: [],
      evChargerLevel: "",
      estimatedLoad: "",
      otherLoadDescription: ""
    });
    setTempPower({
      needed: false,
      type: "underground",
      duration: "3",
      proximityInfo: ""
    });
  };
  
  const handleClose = () => {
    onClose();
    // Reset the form state when closing
    setTimeout(resetForm, 300);
  };
  
  const toggleLoadSelection = (loadId: string) => {
    setMeterDetails(prev => {
      const selected = [...prev.selectedLoads];
      if (selected.includes(loadId)) {
        return { ...prev, selectedLoads: selected.filter(id => id !== loadId) };
      } else {
        return { ...prev, selectedLoads: [...selected, loadId] };
      }
    });
  };

  // Conditional render of wizard steps based on current step
  const renderWizardStep = () => {
    // Handle 400G workflow
    if (serviceSubType === "400g") {
      switch (wizardStep) {
        case 1:
          return (
            <div className="space-y-4">
              <div className="bg-orange-50 p-4 rounded-lg flex items-start space-x-3">
                <div className="bg-orange-100 p-1.5 rounded-full">
                  <Flame className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-medium text-orange-800">Gas Service Request</h3>
                  <p className="text-sm text-orange-600">Multi-Family Residential (400G)</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="border rounded-md p-3 bg-orange-50 border-orange-200">
                  <div className="flex items-center justify-center mb-2">
                    <Building className="h-5 w-5 text-orange-600" />
                  </div>
                  <p className="text-xs text-center font-medium text-gray-600">Multi-Family</p>
                </div>
                <div className="border rounded-md p-3 bg-orange-50 border-orange-200">
                  <div className="flex items-center justify-center mb-2">
                    <Flame className="h-5 w-5 text-orange-600" />
                  </div>
                  <p className="text-xs text-center font-medium text-gray-600">Gas</p>
                </div>
                <div className="border rounded-md p-3 bg-orange-50 border-orange-200">
                  <div className="flex items-center justify-center mb-2">
                    <FileText className="h-5 w-5 text-orange-600" />
                  </div>
                  <p className="text-xs text-center font-medium text-gray-600">Code: 400G</p>
                </div>
              </div>
              
              <div className="mt-4">
                <p className="text-gray-600 text-sm">This wizard will guide you through the application process for a Multi-Family Residential Gas service request, including multiple buildings and units.</p>
              </div>
            </div>
          );
        
        case 2:
          return (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Site & Project Information</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="siteAddress">Site-Level Address <span className="text-red-500">*</span></Label>
                  <Input 
                    id="siteAddress" 
                    placeholder="Enter development/site address" 
                    value={gasProjectDetails.siteAddress}
                    onChange={(e) => setGasProjectDetails({...gasProjectDetails, siteAddress: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="parcelId">Parcel ID (APN) <span className="text-red-500">*</span></Label>
                  <Input 
                    id="parcelId" 
                    placeholder="County parcel number" 
                    value={gasProjectDetails.parcelId}
                    onChange={(e) => setGasProjectDetails({...gasProjectDetails, parcelId: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="buildingCount">Number of Residential Structures</Label>
                  <Input 
                    id="buildingCount" 
                    type="number"
                    min="1"
                    placeholder="Number of buildings" 
                    value={gasProjectDetails.buildingCount}
                    onChange={(e) => setGasProjectDetails({...gasProjectDetails, buildingCount: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="hasNonRes" 
                      checked={gasProjectDetails.hasNonResidential}
                      onCheckedChange={(checked) => 
                        setGasProjectDetails({
                          ...gasProjectDetails, 
                          hasNonResidential: checked === true
                        })
                      }
                    />
                    <Label htmlFor="hasNonRes">Is there any non-residential space (e.g., clubhouse, pool, rec center)?</Label>
                  </div>
                  
                  {gasProjectDetails.hasNonResidential && (
                    <div className="pl-6 pt-2 space-y-2">
                      <Label htmlFor="nonResDescription">Non-Residential Space Details</Label>
                      <Input 
                        id="nonResDescription" 
                        placeholder="Describe non-residential facilities and estimated gas load" 
                        value={gasProjectDetails.nonResDescription}
                        onChange={(e) => setGasProjectDetails({...gasProjectDetails, nonResDescription: e.target.value})}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        
        case 3:
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Building-Level Information</h3>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addBuilding}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Building
                </Button>
              </div>
              
              <div className="space-y-6">
                {buildings.map((building, index) => (
                  <div key={building.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium flex items-center">
                        <Building className="h-5 w-5 mr-2 text-orange-600" />
                        Building {building.number}
                      </h4>
                      {buildings.length > 1 && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          onClick={() => removeBuilding(building.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Number of Units</Label>
                        <Input 
                          type="number"
                          min="1"
                          placeholder="Units in building" 
                          value={building.unitCount}
                          onChange={(e) => {
                            updateBuilding(building.id, 'unitCount', e.target.value);
                            if (e.target.value) {
                              initializeUnitAppliances(building.id, parseInt(e.target.value));
                            }
                          }}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Average Sq Ft per Unit</Label>
                        <Input 
                          type="number"
                          placeholder="Square footage" 
                          value={building.avgSqFt}
                          onChange={(e) => updateBuilding(building.id, 'avgSqFt', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Number of Gas Meters</Label>
                        <Input 
                          type="number"
                          min="1"
                          placeholder="Gas meters needed" 
                          value={building.gasMeters}
                          onChange={(e) => updateBuilding(building.id, 'gasMeters', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Meter Placement Location</Label>
                        <Select 
                          value={building.meterLocation}
                          onValueChange={(value) => updateBuilding(building.id, 'meterLocation', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="front">Front</SelectItem>
                            <SelectItem value="left">Left Side</SelectItem>
                            <SelectItem value="right">Right Side</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="col-span-2 space-y-2">
                        <Label>Gas Service Address</Label>
                        <Input 
                          placeholder="Building address" 
                          value={building.serviceAddress}
                          onChange={(e) => updateBuilding(building.id, 'serviceAddress', e.target.value)}
                        />
                      </div>
                      
                      <div className="col-span-2 space-y-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            checked={building.manifoldPiping}
                            onCheckedChange={(checked) => updateBuilding(building.id, 'manifoldPiping', checked === true)}
                          />
                          <Label>Will gas piping be manifolded/shared across meters?</Label>
                        </div>
                        
                        {building.manifoldPiping && (
                          <div className="pl-6">
                            <Input 
                              placeholder="Describe load balancing or routing details" 
                              value={building.manifoldDetails}
                              onChange={(e) => updateBuilding(building.id, 'manifoldDetails', e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        
        case 4:
          return (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Appliance & Load Selection</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Select Building</Label>
                    <Select 
                      value={currentBuildingForAppliances}
                      onValueChange={setCurrentBuildingForAppliances}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose building" />
                      </SelectTrigger>
                      <SelectContent>
                        {buildings.map(building => (
                          <SelectItem key={building.id} value={building.id}>
                            Building {building.number} ({building.unitCount} units)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {currentBuildingForAppliances && (
                    <div className="space-y-2">
                      <Label>Select Unit</Label>
                      <Select 
                        value={currentUnitForAppliances}
                        onValueChange={setCurrentUnitForAppliances}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from(
                            { length: parseInt(buildings.find(b => b.id === currentBuildingForAppliances)?.unitCount || '0') }, 
                            (_, i) => (
                              <SelectItem key={i + 1} value={(i + 1).toString()}>
                                Unit {i + 1}
                              </SelectItem>
                            )
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                
                {currentBuildingForAppliances && currentUnitForAppliances && (
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium mb-4">
                      Appliances for Building {buildings.find(b => b.id === currentBuildingForAppliances)?.number} - Unit {currentUnitForAppliances}
                    </h4>
                    
                    <div className="space-y-3">
                      {gasApplianceTypes.map(appliance => {
                        const currentUnit = unitAppliances.find(
                          ua => ua.buildingId === currentBuildingForAppliances && ua.unitNumber === currentUnitForAppliances
                        );
                        const appData = currentUnit?.[appliance.id as keyof UnitAppliances] as any;
                        
                        return (
                          <div key={appliance.id} className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2 w-48">
                              <Checkbox 
                                checked={appData?.selected || false}
                                onCheckedChange={(checked) => {
                                  const updatedAppliances = unitAppliances.map(ua => 
                                    ua.buildingId === currentBuildingForAppliances && ua.unitNumber === currentUnitForAppliances
                                      ? {
                                          ...ua,
                                          [appliance.id]: {
                                            ...appData,
                                            selected: checked === true,
                                            btu: checked ? appliance.defaultBtu : ''
                                          }
                                        }
                                      : ua
                                  );
                                  setUnitAppliances(updatedAppliances);
                                }}
                              />
                              <Label>{appliance.label}</Label>
                            </div>
                            
                            {appData?.selected && (
                              <div className="flex items-center space-x-2">
                                <Input 
                                  type="number"
                                  placeholder="BTU"
                                  className="w-24"
                                  value={appData.btu || ''}
                                  onChange={(e) => {
                                    const updatedAppliances = unitAppliances.map(ua => 
                                      ua.buildingId === currentBuildingForAppliances && ua.unitNumber === currentUnitForAppliances
                                        ? {
                                            ...ua,
                                            [appliance.id]: {
                                              ...appData,
                                              btu: e.target.value
                                            }
                                          }
                                        : ua
                                    );
                                    setUnitAppliances(updatedAppliances);
                                  }}
                                />
                                <span className="text-sm text-gray-500">BTU</span>
                              </div>
                            )}
                            
                            {appliance.id === 'other' && appData?.selected && (
                              <Input 
                                placeholder="Description"
                                className="w-48"
                                value={appData.description || ''}
                                onChange={(e) => {
                                  const updatedAppliances = unitAppliances.map(ua => 
                                    ua.buildingId === currentBuildingForAppliances && ua.unitNumber === currentUnitForAppliances
                                      ? {
                                          ...ua,
                                          [appliance.id]: {
                                            ...appData,
                                            description: e.target.value
                                          }
                                        }
                                      : ua
                                  );
                                  setUnitAppliances(updatedAppliances);
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <p className="text-sm font-medium text-blue-800">
                        Unit Total BTU: {calculateTotalBTU(currentBuildingForAppliances, currentUnitForAppliances).toLocaleString()}
                      </p>
                      {calculateTotalBTU(currentBuildingForAppliances, currentUnitForAppliances) > 140000 && (
                        <p className="text-sm text-amber-800 mt-1">
                          <AlertTriangle className="h-4 w-4 inline mr-1" />
                          High BTU load - additional equipment worksheet may be required
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                {buildings.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Building Summary</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Building</TableHead>
                          <TableHead>Units</TableHead>
                          <TableHead>Total BTU</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {buildings.map(building => {
                          const buildingBTU = calculateBuildingBTU(building.id);
                          return (
                            <TableRow key={building.id}>
                              <TableCell>Building {building.number}</TableCell>
                              <TableCell>{building.unitCount || '0'}</TableCell>
                              <TableCell>{buildingBTU.toLocaleString()}</TableCell>
                              <TableCell>
                                {buildingBTU > 1400000 ? (
                                  <span className="text-amber-600 text-sm">High Load</span>
                                ) : (
                                  <span className="text-green-600 text-sm">Normal</span>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          );
        
        case 5:
          return (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Additional Project Details</h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label>Trenching Preference</Label>
                  <RadioGroup 
                    value={gasTrenching.preference}
                    onValueChange={(value) => setGasTrenching({...gasTrenching, preference: value})}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pse" id="pse-trench" />
                      <Label htmlFor="pse-trench">PSE to trench</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="customer" id="customer-trench" />
                      <Label htmlFor="customer-trench">Customer to trench</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                <div className="space-y-2 border-t pt-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="needsRelocation" 
                      checked={gasTrenching.needsRelocation}
                      onCheckedChange={(checked) => 
                        setGasTrenching({
                          ...gasTrenching, 
                          needsRelocation: checked === true
                        })
                      }
                    />
                    <Label htmlFor="needsRelocation">Will existing gas facilities need to be relocated?</Label>
                  </div>
                  
                  {gasTrenching.needsRelocation && (
                    <div className="pl-6 pt-2 space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="relocationDetails">Relocation/Removal Details</Label>
                        <Input 
                          id="relocationDetails" 
                          placeholder="Describe what needs to be relocated or removed" 
                          value={gasTrenching.relocationDetails}
                          onChange={(e) => setGasTrenching({...gasTrenching, relocationDetails: e.target.value})}
                        />
                      </div>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                        <Upload className="h-6 w-6 mx-auto text-gray-400" />
                        <p className="mt-2 text-sm font-medium text-gray-600">Upload Marked Site Plan</p>
                        <p className="text-xs text-gray-500 mt-1">Show existing facilities to be relocated</p>
                        <Button variant="outline" className="mt-2" size="sm">
                          Select File
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        
        case 6:
          return (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Site Plan Upload</h3>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-600">Drag and drop your site plan file or click to upload</p>
                  <p className="text-xs text-gray-500 mt-1">PDF, DWG, or JPG formats accepted (max 20MB)</p>
                  <Button variant="outline" className="mt-4">
                    Select File
                  </Button>
                </div>
                
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-md">
                  <p className="text-sm text-amber-800">
                    <span className="font-semibold">Required Elements:</span> Your site plan must include buildings with unit numbers, meter locations, existing utilities, easement boundaries, legend and scale.
                  </p>
                </div>
              </div>
            </div>
          );
        
        case 7:
          return (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Summary & Confirmation</h3>
              
              <div className="bg-gray-50 p-4 rounded-md space-y-3">
                <div>
                  <h4 className="text-sm font-semibold">Project Type</h4>
                  <p className="text-sm">Gas: Multi-Family Residential (400G)</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold">Site Information</h4>
                  <p className="text-sm">{gasProjectDetails.siteAddress || "Not provided"}</p>
                  <p className="text-sm">Parcel: {gasProjectDetails.parcelId || "Not provided"}</p>
                  <p className="text-sm">Buildings: {gasProjectDetails.buildingCount}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold">Buildings & Units</h4>
                  {buildings.map(building => (
                    <div key={building.id} className="text-sm border-l-2 border-orange-200 pl-2 mb-2">
                      <p className="font-medium">Building {building.number}</p>
                      <p>Units: {building.unitCount}, Gas Meters: {building.gasMeters}</p>
                      <p>Total BTU: {calculateBuildingBTU(building.id).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold">Trenching</h4>
                  <p className="text-sm">{gasTrenching.preference === 'pse' ? 'PSE to trench' : 'Customer to trench'}</p>
                </div>
              </div>
              
              {/* Smart Warnings Section */}
              <div className="space-y-2 pt-2">
                {buildings.some(building => calculateBuildingBTU(building.id) > 1400000) && (
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-md flex items-start">
                    <AlertTriangle className="h-4 w-4 mr-2 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-amber-800">One or more buildings exceed typical BTU threshold — additional equipment worksheet may be requested.</p>
                  </div>
                )}
                
                {gasTrenching.preference === "customer" && (
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-md flex items-start">
                    <AlertTriangle className="h-4 w-4 mr-2 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-blue-800">You've selected customer trenching. Ensure PSE trenching standards are met — refer to Gas Handbook.</p>
                  </div>
                )}
                
                <div className="bg-red-50 border border-red-200 p-3 rounded-md flex items-start">
                  <AlertTriangle className="h-4 w-4 mr-2 text-red-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-red-800">Gas meters must not be placed in backyards or enclosed patios.</p>
                </div>
              </div>
            </div>
          );
        
        default:
          return null;
      }
    }
    
    // ... keep existing code (100E workflow cases)
    switch (wizardStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg flex items-start space-x-3">
              <div className="bg-blue-100 p-1.5 rounded-full">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-800">Electric Service Request</h3>
                <p className="text-sm text-blue-600">Single-Family Residential (100E)</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="border rounded-md p-3 bg-blue-50 border-blue-200">
                <div className="flex items-center justify-center mb-2">
                  <Home className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-xs text-center font-medium text-gray-600">Single-Family</p>
              </div>
              <div className="border rounded-md p-3 bg-blue-50 border-blue-200">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-xs text-center font-medium text-gray-600">Electric</p>
              </div>
              <div className="border rounded-md p-3 bg-blue-50 border-blue-200">
                <div className="flex items-center justify-center mb-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-xs text-center font-medium text-gray-600">Code: 100E</p>
              </div>
            </div>
            
            <div className="mt-4">
              <p className="text-gray-600 text-sm">Please confirm this is the correct service type before proceeding. This wizard will guide you through the application process for a Single-Family Residential Electric service request.</p>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Project Details</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Service Address <span className="text-red-500">*</span></Label>
                  <Input 
                    id="address" 
                    placeholder="Enter full street address" 
                    value={projectDetails.address}
                    onChange={(e) => setProjectDetails({...projectDetails, address: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="parcelId">Parcel ID (APN)</Label>
                  <Input 
                    id="parcelId" 
                    placeholder="County parcel number" 
                    value={projectDetails.parcelId}
                    onChange={(e) => setProjectDetails({...projectDetails, parcelId: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="zipCode">ZIP Code <span className="text-red-500">*</span></Label>
                  <Input 
                    id="zipCode" 
                    placeholder="5-digit ZIP code" 
                    value={projectDetails.zipCode}
                    onChange={(e) => setProjectDetails({...projectDetails, zipCode: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="outbuildings" 
                    checked={projectDetails.hasOutbuildings}
                    onCheckedChange={(checked) => 
                      setProjectDetails({
                        ...projectDetails, 
                        hasOutbuildings: checked === true
                      })
                    }
                  />
                  <Label htmlFor="outbuildings">Will there be any outbuildings?</Label>
                </div>
                
                {projectDetails.hasOutbuildings && (
                  <div className="pl-6 pt-2 space-y-2">
                    <Label htmlFor="outbuildingSize">Outbuilding Square Footage</Label>
                    <Input 
                      id="outbuildingSize" 
                      placeholder="Square footage" 
                      value={projectDetails.outbuildingSize}
                      onChange={(e) => setProjectDetails({...projectDetails, outbuildingSize: e.target.value})}
                    />
                    <p className="text-sm text-gray-500">Large outbuildings may require a separate meter.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Metering & Load Information</h3>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="panelSize">Electric Panel Size</Label>
                <Select 
                  value={meterDetails.panelSize}
                  onValueChange={(value) => setMeterDetails({...meterDetails, panelSize: value})}
                >
                  <SelectTrigger id="panelSize">
                    <SelectValue placeholder="Select panel size" />
                  </SelectTrigger>
                  <SelectContent>
                    {panelSizeOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {meterDetails.panelSize === "400A" && (
                  <div className="bg-amber-50 border border-amber-200 p-3 mt-2 rounded-md">
                    <p className="text-sm text-amber-800 flex items-center">
                      <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                      400A services require CT enclosure specifications to be submitted.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="space-y-2 border-t pt-4">
                <Label>Meter Base Location</Label>
                <div className="grid grid-cols-2 gap-2">
                  {meterLocationOptions.map(option => (
                    <div 
                      key={option.value}
                      className={`border p-3 rounded-md cursor-pointer ${
                        meterDetails.meterLocation === option.value 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setMeterDetails({...meterDetails, meterLocation: option.value})}
                    >
                      <div className="flex items-center justify-center">
                        <div className={`w-3 h-3 rounded-full ${
                          meterDetails.meterLocation === option.value 
                            ? 'bg-blue-500' 
                            : 'bg-gray-300'
                        }`} />
                      </div>
                      <p className="text-center text-sm mt-1">{option.label}</p>
                    </div>
                  ))}
                </div>
                
                {meterDetails.meterLocation === "back" && (
                  <div className="bg-red-50 border border-red-200 p-3 mt-2 rounded-md">
                    <p className="text-sm text-red-800 flex items-center">
                      <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                      Meters cannot be located on the rear of the home. Please select a different location.
                    </p>
                  </div>
                )}
                
                <div className="mt-4">
                  <Label htmlFor="meterHeight">Height Above Grade (feet)</Label>
                  <Input 
                    id="meterHeight" 
                    type="number" 
                    value={meterDetails.meterHeight}
                    onChange={(e) => setMeterDetails({...meterDetails, meterHeight: e.target.value})}
                    min="4"
                    max="6"
                  />
                  <p className="text-xs text-gray-500 mt-1">Standard height is 5 feet (60") above grade</p>
                </div>
              </div>
              
              <div className="space-y-3 border-t pt-4">
                <Label>Large Electrical Loads</Label>
                <p className="text-sm text-gray-600">Select all that apply to your project:</p>
                
                <div className="space-y-2">
                  {largeLoads.map(load => (
                    <div key={load.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={load.id} 
                        checked={meterDetails.selectedLoads.includes(load.id)}
                        onCheckedChange={() => toggleLoadSelection(load.id)}
                      />
                      <Label htmlFor={load.id}>{load.label}</Label>
                    </div>
                  ))}
                </div>
                
                {meterDetails.selectedLoads.includes("ev") && (
                  <div className="pl-6 space-y-2">
                    <Label htmlFor="evLevel">EV Charger Level</Label>
                    <Select 
                      value={meterDetails.evChargerLevel}
                      onValueChange={(value) => setMeterDetails({...meterDetails, evChargerLevel: value})}
                    >
                      <SelectTrigger id="evLevel">
                        <SelectValue placeholder="Select charger level" />
                      </SelectTrigger>
                      <SelectContent>
                        {evLevels.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                {meterDetails.selectedLoads.includes("other") && (
                  <div className="pl-6 space-y-2">
                    <Label htmlFor="otherLoad">Description</Label>
                    <Input 
                      id="otherLoad" 
                      placeholder="Describe other large load" 
                      value={meterDetails.otherLoadDescription}
                      onChange={(e) => setMeterDetails({...meterDetails, otherLoadDescription: e.target.value})}
                    />
                  </div>
                )}
                
                {meterDetails.selectedLoads.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <Label htmlFor="estimatedLoad">Estimated Total Load (kW)</Label>
                    <Input 
                      id="estimatedLoad" 
                      placeholder="e.g., 15" 
                      value={meterDetails.estimatedLoad}
                      onChange={(e) => setMeterDetails({...meterDetails, estimatedLoad: e.target.value})}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Temporary Power</h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="tempPowerNeeded" 
                    checked={tempPower.needed}
                    onCheckedChange={(checked) => 
                      setTempPower({
                        ...tempPower, 
                        needed: checked === true
                      })
                    }
                  />
                  <Label htmlFor="tempPowerNeeded">Will you need temporary power during construction?</Label>
                </div>
                
                {tempPower.needed && (
                  <div className="space-y-4 pt-4 pl-0">
                    <div className="space-y-2">
                      <Label>Temporary Power Type</Label>
                      <RadioGroup 
                        value={tempPower.type}
                        onValueChange={(value) => setTempPower({...tempPower, type: value})}
                        className="flex flex-col space-y-1"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="overhead" id="overhead" />
                          <Label htmlFor="overhead">Overhead</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="underground" id="underground" />
                          <Label htmlFor="underground">Underground</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (months)</Label>
                      <Input 
                        id="duration" 
                        type="number" 
                        placeholder="Max 12 months" 
                        value={tempPower.duration}
                        onChange={(e) => setTempPower({...tempPower, duration: e.target.value})}
                        min="1"
                        max="12"
                      />
                      <p className="text-xs text-gray-500">Maximum allowed duration is 12 months</p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="proximityInfo">Proximity to Transformer/Pole</Label>
                      <Input 
                        id="proximityInfo" 
                        placeholder="Describe location" 
                        value={tempPower.proximityInfo}
                        onChange={(e) => setTempPower({...tempPower, proximityInfo: e.target.value})}
                      />
                    </div>
                    
                    <div className="border-t pt-4">
                      <Button variant="outline" className="w-full" type="button">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Temporary Power Layout
                      </Button>
                      <p className="text-xs text-gray-500 mt-1">Upload PDF or photo showing temporary power setup</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      case 5:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Site Plan Upload</h3>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
                <Upload className="h-8 w-8 mx-auto text-gray-400" />
                <p className="mt-2 text-sm font-medium text-gray-600">Drag and drop your site plan file or click to upload</p>
                <p className="text-xs text-gray-500 mt-1">PDF, DWG, or JPG formats accepted (max 20MB)</p>
                <Button variant="outline" className="mt-4">
                  Select File
                </Button>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-md">
                <p className="text-sm text-amber-800">
                  <span className="font-semibold">Required Elements:</span> Your site plan must include meter base location, utility path, and property lines.
                </p>
              </div>
            </div>
          </div>
        );
      
      case 6:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Summary & Confirmation</h3>
            
            <div className="bg-gray-50 p-4 rounded-md space-y-3">
              <div>
                <h4 className="text-sm font-semibold">Project Type</h4>
                <p className="text-sm">Electric: Single-Family Residential (100E)</p>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold">Service Address</h4>
                <p className="text-sm">{projectDetails.address || "Not provided"}</p>
                <p className="text-sm">{projectDetails.zipCode ? `ZIP: ${projectDetails.zipCode}` : ""}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold">Electrical Service</h4>
                <p className="text-sm">Panel Size: {meterDetails.panelSize}</p>
                <p className="text-sm">Meter Location: {meterDetails.meterLocation}</p>
              </div>
              
              {meterDetails.selectedLoads.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold">Selected Loads</h4>
                  <ul className="text-sm list-disc pl-5">
                    {meterDetails.selectedLoads.map(loadId => (
                      <li key={loadId}>
                        {largeLoads.find(l => l.id === loadId)?.label}
                        {loadId === "ev" && meterDetails.evChargerLevel && ` (${evLevels.find(l => l.value === meterDetails.evChargerLevel)?.label})`}
                      </li>
                    ))}
                    {meterDetails.estimatedLoad && <li>Estimated Total: {meterDetails.estimatedLoad} kW</li>}
                  </ul>
                </div>
              )}
              
              {tempPower.needed && (
                <div>
                  <h4 className="text-sm font-semibold">Temporary Power</h4>
                  <p className="text-sm">Type: {tempPower.type}</p>
                  <p className="text-sm">Duration: {tempPower.duration} months</p>
                </div>
              )}
            </div>
            
            {/* Smart Warnings Section */}
            <div className="space-y-2 pt-2">
              {meterDetails.panelSize === "400A" && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-md flex items-start">
                  <AlertTriangle className="h-4 w-4 mr-2 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-amber-800">You selected a 400A CT panel. Please ensure your meter base meets CT service standards.</p>
                </div>
              )}
              
              {tempPower.type === "underground" && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-md flex items-start">
                  <AlertTriangle className="h-4 w-4 mr-2 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">Your service is underground — please ensure conduit and trenching meet depth and clearance codes (refer to Electric Service Handbook).</p>
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold">
              {!wizardStarted ? "New Service Request" : 
               serviceSubType === "100e" ? "Electric: Single-Family Service Request" :
               serviceSubType === "400g" ? "Gas: Multi-Family Service Request" :
               "Service Request"}
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={handleClose} className="-mt-2 -mr-2">
              <X className="h-4 w-4" />
            </Button>
          </div>
          {wizardStarted && (
            <div className="mt-2 flex items-center">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${serviceSubType === "400g" ? "bg-orange-500" : "bg-blue-500"}`}
                  style={{ width: `${(wizardStep / (serviceSubType === "400g" ? 7 : 6)) * 100}%` }}
                />
              </div>
              <span className="ml-2 text-xs font-medium">
                Step {wizardStep}/{serviceSubType === "400g" ? 7 : 6}
              </span>
            </div>
          )}
        </DialogHeader>

        <div className="py-4">
          {!wizardStarted ? (
            currentStep === 1 ? (
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Select service type:</h3>
                <RadioGroup 
                  className="gap-6"
                  value={serviceType || undefined}
                  onValueChange={(value) => handleServiceTypeSelect(value as ServiceType)}
                >
                  <div className="flex items-center space-x-2 border p-4 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="electric" id="electric" />
                    <Label htmlFor="electric" className="cursor-pointer flex-1">Electric</Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-4 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="gas" id="gas" />
                    <Label htmlFor="gas" className="cursor-pointer flex-1">Gas</Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-4 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="electric-and-gas" id="electric-and-gas" />
                    <Label htmlFor="electric-and-gas" className="cursor-pointer flex-1">Electric & Gas</Label>
                  </div>
                </RadioGroup>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleBack}
                    className="text-pse-blue"
                  >
                    Back
                  </Button>
                  <h3 className="text-lg font-medium">
                    Select {serviceType === 'electric-and-gas' ? 'Electric & Gas' : serviceType} service sub-type:
                  </h3>
                </div>

                <RadioGroup 
                  className="gap-6"
                  value={serviceSubType || undefined}
                  onValueChange={handleServiceSubTypeSelect}
                >
                  {getSubTypeOptions().map((option) => (
                    <div 
                      key={option.id}
                      className="flex items-center space-x-2 border p-4 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <RadioGroupItem value={option.id} id={option.id} />
                      <Label htmlFor={option.id} className="cursor-pointer flex-1">{option.label}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )
          ) : (
            renderWizardStep()
          )}
        </div>

        <DialogFooter className="flex justify-end gap-2">
          {wizardStarted ? (
            <>
              <Button variant="outline" onClick={handleBack}>
                {wizardStep > 1 ? "Back" : "Cancel"}
              </Button>
              {wizardStep < (serviceSubType === "400g" ? 7 : 6) ? (
                <Button 
                  onClick={handleNext} 
                  className={serviceSubType === "400g" ? "bg-orange-500 hover:bg-orange-700" : "bg-pse-blue hover:bg-blue-700"}
                >
                  Continue
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  className={serviceSubType === "400g" ? "bg-orange-500 hover:bg-orange-700" : "bg-pse-blue hover:bg-blue-700"}
                >
                  Submit Request
                </Button>
              )}
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              {currentStep === 2 && (
                <Button 
                  onClick={handleSubmit} 
                  className="bg-pse-blue hover:bg-blue-700"
                  disabled={!serviceSubType}
                >
                  Continue
                </Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
