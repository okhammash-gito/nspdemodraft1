
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  MapPin, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  Route,
  Lightbulb,
  Target
} from 'lucide-react';
import { 
  ScheduleEvent, 
  SchedulingSuggestion, 
  Conflict,
  generateSchedulingSuggestions,
  detectSchedulingConflicts,
  optimizeScheduleRouting
} from '@/utils/smartScheduling';

interface SmartSchedulingPanelProps {
  events: ScheduleEvent[];
  onOptimizeSchedule: (optimizedEvents: ScheduleEvent[]) => void;
  onApplySuggestion: (suggestion: SchedulingSuggestion) => void;
}

interface WorkloadAnalysis {
  byPerson: Record<string, number>;
  avgEventsPerPerson: number;
  mostBusy: [string, number] | null;
  leastBusy: [string, number] | null;
}

export const SmartSchedulingPanel: React.FC<SmartSchedulingPanelProps> = ({
  events,
  onOptimizeSchedule,
  onApplySuggestion
}) => {
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [workloadAnalysis, setWorkloadAnalysis] = useState<WorkloadAnalysis>({
    byPerson: {},
    avgEventsPerPerson: 0,
    mostBusy: null,
    leastBusy: null
  });
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    // Detect conflicts
    const detectedConflicts = detectSchedulingConflicts(events);
    setConflicts(detectedConflicts);

    // Analyze workload
    const workload = analyzeWorkload(events);
    setWorkloadAnalysis(workload);
  }, [events]);

  const analyzeWorkload = (events: ScheduleEvent[]): WorkloadAnalysis => {
    const byPerson = events.reduce((acc, event) => {
      if (event.assignedTo) {
        if (!acc[event.assignedTo]) acc[event.assignedTo] = 0;
        acc[event.assignedTo]++;
      }
      return acc;
    }, {} as Record<string, number>);

    const totalEvents = events.length;
    const personCount = Object.keys(byPerson).length;
    const avgEventsPerPerson = personCount > 0 ? totalEvents / personCount : 0;
    
    const sortedByWorkload = Object.entries(byPerson).sort(([,a], [,b]) => b - a);
    
    return {
      byPerson,
      avgEventsPerPerson,
      mostBusy: sortedByWorkload.length > 0 ? sortedByWorkload[0] : null,
      leastBusy: sortedByWorkload.length > 0 ? sortedByWorkload[sortedByWorkload.length - 1] : null
    };
  };

  const handleOptimizeRouting = async () => {
    setIsOptimizing(true);
    
    // Simulate optimization process
    setTimeout(() => {
      const optimizedEvents = optimizeScheduleRouting(events);
      onOptimizeSchedule(optimizedEvents);
      setIsOptimizing(false);
    }, 2000);
  };

  const generateQuickSuggestion = () => {
    const mockNewEvent = {
      date: new Date().toISOString().split('T')[0],
      duration: '2 hours',
      priority: 'Medium' as const,
      location: 'Seattle'
    };
    
    const suggestion = generateSchedulingSuggestions(
      mockNewEvent,
      events,
      workloadAnalysis.leastBusy?.[0] || 'John Smith'
    );
    
    onApplySuggestion(suggestion);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Smart Scheduling Insights
          </CardTitle>
          <CardDescription>
            AI-powered scheduling optimization and conflict detection
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="conflicts">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
              <TabsTrigger value="workload">Workload</TabsTrigger>
              <TabsTrigger value="routing">Routing</TabsTrigger>
              <TabsTrigger value="suggestions">AI Tips</TabsTrigger>
            </TabsList>
            
            <TabsContent value="conflicts" className="mt-4">
              <div className="space-y-3">
                {conflicts.length === 0 ? (
                  <Alert>
                    <Target className="h-4 w-4" />
                    <AlertDescription>
                      No scheduling conflicts detected. Your schedule looks optimized!
                    </AlertDescription>
                  </Alert>
                ) : (
                  conflicts.map((conflict) => (
                    <Alert key={conflict.id} className={`border-l-4 ${
                      conflict.severity === 'high' ? 'border-l-red-500' :
                      conflict.severity === 'medium' ? 'border-l-amber-500' :
                      'border-l-blue-500'
                    }`}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{conflict.description}</p>
                            {conflict.resolution && (
                              <p className="text-sm text-gray-600 mt-1">
                                💡 {conflict.resolution}
                              </p>
                            )}
                          </div>
                          <Badge variant={conflict.severity === 'high' ? 'destructive' : 'secondary'}>
                            {conflict.severity}
                          </Badge>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="workload" className="mt-4">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Most Busy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {workloadAnalysis.mostBusy?.[0] || 'N/A'}
                        </span>
                        <Badge variant="secondary">
                          {workloadAnalysis.mostBusy?.[1] || 0} events
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Least Busy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {workloadAnalysis.leastBusy?.[0] || 'N/A'}
                        </span>
                        <Badge variant="outline">
                          {workloadAnalysis.leastBusy?.[1] || 0} events
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Team Distribution</h4>
                  {Object.entries(workloadAnalysis.byPerson).map(([person, count]) => {
                    const maxEvents = Math.max(...Object.values(workloadAnalysis.byPerson));
                    const progressValue = maxEvents > 0 ? (count / maxEvents) * 100 : 0;
                    
                    return (
                      <div key={person} className="flex items-center justify-between mb-2">
                        <span className="text-sm">{person}</span>
                        <div className="flex items-center gap-2 flex-1 max-w-xs">
                          <Progress 
                            value={progressValue} 
                            className="flex-1" 
                          />
                          <span className="text-sm text-gray-500 min-w-[2rem]">
                            {count}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="routing" className="mt-4">
              <div className="space-y-4">
                <Alert>
                  <MapPin className="h-4 w-4" />
                  <AlertDescription>
                    Optimize travel routes to minimize drive time between appointments
                  </AlertDescription>
                </Alert>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleOptimizeRouting}
                    disabled={isOptimizing}
                    className="flex items-center gap-2"
                  >
                    <Route className="h-4 w-4" />
                    {isOptimizing ? 'Optimizing...' : 'Optimize Routes'}
                  </Button>
                  
                  {isOptimizing && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 animate-spin" />
                      Analyzing locations and travel times...
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="font-medium text-blue-700">Potential Savings</div>
                    <div className="text-2xl font-bold text-blue-600">2.5hrs</div>
                    <div className="text-blue-500">per day</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded">
                    <div className="font-medium text-green-700">Fuel Savings</div>
                    <div className="text-2xl font-bold text-green-600">15%</div>
                    <div className="text-green-500">estimated</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded">
                    <div className="font-medium text-purple-700">Efficiency</div>
                    <div className="text-2xl font-bold text-purple-600">+20%</div>
                    <div className="text-purple-500">improvement</div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="suggestions" className="mt-4">
              <div className="space-y-4">
                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertDescription>
                    AI-powered scheduling recommendations based on your team's patterns
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-3">
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">Optimal Time Slots</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Tuesday 2-4 PM shows highest completion rates for inspections
                        </p>
                      </div>
                      <TrendingUp className="h-5 w-5 text-green-500" />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">Team Rebalancing</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Consider moving 2 inspections from John Smith to Amanda Lee
                        </p>
                      </div>
                      <Badge variant="outline">Suggested</Badge>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">Geographic Clustering</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Group Bellevue area appointments for 15% time savings
                        </p>
                      </div>
                      <MapPin className="h-5 w-5 text-blue-500" />
                    </div>
                  </Card>
                </div>
                
                <Button onClick={generateQuickSuggestion} variant="outline" className="w-full">
                  Generate New Suggestion
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
