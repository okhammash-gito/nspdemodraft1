
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Check, AlertTriangle, Clock, UserCircle } from 'lucide-react';

interface ProjectSummaryProps {
  project: any;
}

export const ProjectSummary: React.FC<ProjectSummaryProps> = ({ project }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Project Details Card */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Address</h3>
              <p className="mt-1">{project.address}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Application Type</h3>
              <p className="mt-1">{project.type === '100E' ? 'Single-Family Residential - Electric' : 
                project.type === '400E' ? 'Multi-Family Residential - Electric' :
                'Single-Family Residential - Electric & Gas'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Submission Date</h3>
              <p className="mt-1">{project.submissionDate}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Current Stage</h3>
              <p className="mt-1">{project.currentStage}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Service Type</h3>
              <p className="mt-1">{project.serviceType}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Panel Size</h3>
              <p className="mt-1">{project.panelSize}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Temporary Power</h3>
              <p className="mt-1">{project.tempPowerNeeded}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Last Updated</h3>
              <p className="mt-1">{project.lastUpdated}</p>
            </div>
          </div>
          
          <div className="mt-6">
            <Separator />
            <h3 className="mt-4 font-medium">Project Contacts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mt-4">
              <div className="flex items-center">
                <UserCircle className="h-8 w-8 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium">{project.assignedPM.pse}</p>
                  <p className="text-sm text-gray-500">PSE Project Manager</p>
                </div>
              </div>
              <div className="flex items-center">
                <UserCircle className="h-8 w-8 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium">{project.assignedPM.builder}</p>
                  <p className="text-sm text-gray-500">Builder PM</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Project Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Project Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Overall Progress</h3>
            <div className="flex justify-between items-center text-sm mb-1">
              <span>{project.currentStage}</span>
              <span className="font-medium">{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>
          
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Next Action</h3>
            <p className="text-sm">{project.nextAction}</p>
          </div>
          
          {project.alert && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-md flex items-start mt-4">
              <AlertTriangle className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
              <span className="text-amber-800 text-sm">{project.alertMessage}</span>
            </div>
          )}
          
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Smart Indicators</h3>
            <div className="space-y-2">
              <div className="flex items-center">
                {project.requiredDocuments.some(d => d.status === 'Approved') ? (
                  <Badge className="bg-green-100 text-green-800">
                    <Check className="w-3 h-3 mr-1" /> Requirements Met
                  </Badge>
                ) : (
                  <Badge className="bg-amber-100 text-amber-800">
                    <AlertTriangle className="w-3 h-3 mr-1" /> Requirements Outstanding
                  </Badge>
                )}
              </div>
              
              {project.status === 'Action Needed' ? (
                <Badge className="bg-amber-100 text-amber-800">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Action Required
                </Badge>
              ) : (
                <Badge className="bg-blue-100 text-blue-800">
                  <Clock className="w-3 h-3 mr-1" /> Awaiting PSE Review
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
