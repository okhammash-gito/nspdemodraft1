import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sun, Zap, Battery, Leaf, TrendingUp, DollarSign } from 'lucide-react';

interface GreenEnergyProject {
  type: string;
  status: string;
  progress: number;
}

interface GreenEnergySummaryProps {
  projects: GreenEnergyProject[];
}

export const GreenEnergySummary: React.FC<GreenEnergySummaryProps> = ({ projects }) => {
  const greenEnergyTypes = ['solar-install', 'EV-charger', 'battery-storage', 'solar-battery'];
  const greenProjects = projects.filter(p => greenEnergyTypes.includes(p.type));
  
  const solarCount = greenProjects.filter(p => p.type === 'solar-install' || p.type === 'solar-battery').length;
  const evCount = greenProjects.filter(p => p.type === 'EV-charger').length;
  const batteryCount = greenProjects.filter(p => p.type === 'battery-storage' || p.type === 'solar-battery').length;
  
  const totalGreenProjects = greenProjects.length;
  const activeGreen = greenProjects.filter(p => p.status !== 'Completed').length;
  const avgProgress = totalGreenProjects > 0 
    ? Math.round(greenProjects.reduce((acc, p) => acc + p.progress, 0) / totalGreenProjects)
    : 0;

  // Estimated rebates (mock data for demo)
  const estimatedRebates = totalGreenProjects * 2500;
  const estimatedCO2Savings = totalGreenProjects * 4.2; // tons per year

  return (
    <Card className="border-l-4 border-l-green-500">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <CardTitle className="text-lg">Green Energy Projects</CardTitle>
              <CardDescription>Solar, EV & Battery installations</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            {totalGreenProjects} Total
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Project Type Breakdown */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50">
            <Sun className="w-4 h-4 text-amber-500" />
            <div>
              <div className="text-sm font-medium">{solarCount}</div>
              <div className="text-xs text-muted-foreground">Solar</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50">
            <Zap className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-sm font-medium">{evCount}</div>
              <div className="text-xs text-muted-foreground">EV Charger</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50">
            <Battery className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="text-sm font-medium">{batteryCount}</div>
              <div className="text-xs text-muted-foreground">Battery</div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Average Completion</span>
            <span className="font-medium">{avgProgress}%</span>
          </div>
          <Progress value={avgProgress} className="h-2" />
        </div>

        {/* Estimated Benefits */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            <div>
              <div className="text-sm font-medium">${estimatedRebates.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Est. Rebates</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <div>
              <div className="text-sm font-medium">{estimatedCO2Savings.toFixed(1)} tons</div>
              <div className="text-xs text-muted-foreground">CO₂ Savings/yr</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
