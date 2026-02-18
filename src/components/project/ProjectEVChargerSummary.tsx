import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  Car, 
  FileCheck, 
  Calendar, 
  DollarSign, 
  Gauge,
  MapPin,
  Clock
} from 'lucide-react';
import { Project } from '@/types/project';

interface ProjectEVChargerSummaryProps {
  project: Project;
}

export const ProjectEVChargerSummary: React.FC<ProjectEVChargerSummaryProps> = ({ project }) => {
  // Mock EV charger-specific data
  const evData = {
    chargerType: 'Level 2 Commercial',
    chargerCount: 4,
    powerOutput: '19.2 kW per station',
    totalLoad: '76.8 kW',
    connectorType: 'J1772 / CCS',
    networkProvider: 'ChargePoint',
    installationType: 'Commercial Parking',
    panelUpgradeRequired: true,
    existingService: '200A',
    proposedService: '400A',
    estimatedChargesPerDay: 24,
    rebateAmount: 5000,
    rebateStatus: 'Eligible',
    permitStatus: 'Pending Load Study'
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{evData.chargerCount}</div>
                <div className="text-sm text-muted-foreground">Charging Stations</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Gauge className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{evData.totalLoad}</div>
                <div className="text-sm text-muted-foreground">Total Load</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Car className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{evData.estimatedChargesPerDay}</div>
                <div className="text-sm text-muted-foreground">Est. Daily Charges</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">${evData.rebateAmount.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Available Rebate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Charger Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-500" />
              Charger Specifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Charger Type</div>
                <div className="font-medium">{evData.chargerType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Power Output</div>
                <div className="font-medium">{evData.powerOutput}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Connector Type</div>
                <div className="font-medium">{evData.connectorType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Network</div>
                <div className="font-medium">{evData.networkProvider}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Site Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gray-500" />
              Site & Installation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Installation Type</div>
                <div className="font-medium">{evData.installationType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Location</div>
                <div className="font-medium text-sm">{project.address}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Charger Count</div>
                <div className="font-medium">{evData.chargerCount} stations</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Load</div>
                <div className="font-medium">{evData.totalLoad}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Electrical Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Gauge className="w-5 h-5 text-amber-500" />
              Electrical Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Panel Upgrade Required</span>
              <Badge variant={evData.panelUpgradeRequired ? "destructive" : "secondary"}>
                {evData.panelUpgradeRequired ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Existing Service</span>
              <span className="font-medium">{evData.existingService}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Proposed Service</span>
              <span className="font-medium">{evData.proposedService}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Permit Status</span>
              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                {evData.permitStatus}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Rebates & Incentives */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              Rebates & Incentives
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">PSE EV Charger Rebate</span>
              <div className="text-right">
                <div className="font-medium">${evData.rebateAmount.toLocaleString()}</div>
                <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                  {evData.rebateStatus}
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Federal Tax Credit</span>
              <div className="font-medium">30% (up to $30k)</div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Time-of-Use Rate</span>
              <div className="font-medium">Eligible</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            Installation Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Progress</span>
              <span className="font-medium">{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>
          <div className="space-y-4">
            {project.stages.map((stage, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  stage.completed ? 'bg-green-100 text-green-600' : 
                  stage.current ? 'bg-blue-100 text-blue-600' : 
                  'bg-gray-100 text-gray-400'
                }`}>
                  {stage.completed ? (
                    <FileCheck className="w-4 h-4" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <div className={`font-medium ${stage.current ? 'text-blue-600' : ''}`}>
                    {stage.name}
                  </div>
                </div>
                {stage.current && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    Current
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
