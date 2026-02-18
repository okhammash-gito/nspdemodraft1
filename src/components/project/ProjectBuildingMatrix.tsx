
import { useState } from 'react';
import { Building, Unit, GasLoad } from '@/types/project';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

interface ProjectBuildingMatrixProps {
  buildings: Building[];
}

export const ProjectBuildingMatrix: React.FC<ProjectBuildingMatrixProps> = ({ buildings }) => {
  // Track which buildings are expanded
  const [expandedBuildings, setExpandedBuildings] = useState<Record<string, boolean>>({});

  // Toggle building expansion
  const toggleBuilding = (buildingId: string) => {
    setExpandedBuildings(prev => ({
      ...prev,
      [buildingId]: !prev[buildingId]
    }));
  };

  // Format BTU with commas
  const formatBTU = (btu: number) => {
    return btu.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Check if building requires equipment worksheet (BTU > 1,400,000)
  const requiresWorksheet = (building: Building) => {
    return building.totalBTU > 1400000;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Building & Unit Matrix</CardTitle>
        <CardDescription>Details for all buildings and units in this project</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {buildings.map((building) => (
            <Collapsible 
              key={building.id} 
              open={expandedBuildings[building.id]}
              onOpenChange={() => toggleBuilding(building.id)}
              className="border rounded-lg"
            >
              <CollapsibleTrigger asChild>
                <div className="flex justify-between items-center p-4 cursor-pointer bg-gray-50 hover:bg-gray-100 rounded-t-lg">
                  <div className="flex-1">
                    <h3 className="font-medium">{building.number}</h3>
                    <p className="text-sm text-gray-600">{building.address}</p>
                  </div>
                  
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="font-medium">{building.unitCount}</span> Units
                    </div>
                    <div>
                      <span className="font-medium">{building.meterCount}</span> Meters
                    </div>
                    <div>
                      <span className="font-medium">{formatBTU(building.totalBTU)}</span> BTU
                    </div>
                    <div>
                      <span className="font-medium">{building.deliveryPressure}</span>
                    </div>
                    
                    {requiresWorksheet(building) && (
                      <Badge className="bg-amber-100 text-amber-800">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Equipment Worksheet Required
                      </Badge>
                    )}
                    
                    {expandedBuildings[building.id] ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                </div>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="p-4 border-t">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Unit</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Gas Loads</TableHead>
                      <TableHead>Total BTU</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {building.units.map((unit) => (
                      <TableRow key={unit.id}>
                        <TableCell className="font-medium">{unit.number}</TableCell>
                        <TableCell>{unit.type}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {unit.gasLoads.map((load, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {load.type}: {formatBTU(load.btu)} BTU
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{formatBTU(unit.btu)} BTU</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {requiresWorksheet(building) && (
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md flex items-start">
                    <AlertTriangle className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-amber-800 text-sm">
                        This building exceeds 1,400,000 BTU and requires an Equipment Worksheet.
                      </p>
                      <Button 
                        className="mt-2 bg-pse-blue hover:bg-blue-700"
                        size="sm"
                      >
                        Upload Equipment Worksheet
                      </Button>
                    </div>
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
