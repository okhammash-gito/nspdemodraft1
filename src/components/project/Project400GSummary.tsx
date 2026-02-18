
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Check, Clock, UserCircle, Building, Home } from 'lucide-react';
import { Project } from '@/types/project';

interface Project400GSummaryProps {
  project: Project;
}

export const Project400GSummary: React.FC<Project400GSummaryProps> = ({ project }) => {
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
              <p className="mt-1">
                {project.type === '400G' ? 'Multi-Family Residential - Gas' : ''}
              </p>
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
              <h3 className="text-sm font-medium text-gray-500">Site Owner</h3>
              <p className="mt-1">{project.siteOwner || 'Not specified'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Service Type</h3>
              <p className="mt-1">{project.serviceType}</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <Building className="h-6 w-6 text-gray-400 mb-1" />
                <span className="text-lg font-semibold">{project.numberOfBuildings}</span>
                <span className="text-xs text-gray-500">Buildings</span>
              </div>
              <div className="flex flex-col items-center">
                <Home className="h-6 w-6 text-gray-400 mb-1" />
                <span className="text-lg font-semibold">{project.totalUnits}</span>
                <span className="text-xs text-gray-500">Units</span>
              </div>
              <div className="flex flex-col items-center">
                <svg className="h-6 w-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="8" strokeWidth="2"/>
                  <path d="M12 8v8M8 12h8" strokeWidth="2"/>
                </svg>
                <span className="text-lg font-semibold">{project.totalMeters}</span>
                <span className="text-xs text-gray-500">Meters</span>
              </div>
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
              {/* Status badge */}
              {project.status === 'In Review' && (
                <Badge className="bg-blue-100 text-blue-800">
                  <Clock className="w-3 h-3 mr-1" /> In Review
                </Badge>
              )}
              {project.status === 'Ready' && (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" /> Ready
                </Badge>
              )}
              {project.status === 'Incomplete' && (
                <Badge className="bg-amber-100 text-amber-800">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Incomplete
                </Badge>
              )}
              
              {/* Documents status */}
              {project.requiredDocuments.some(d => d.status === 'Missing' || d.status === 'Needs Update') ? (
                <Badge className="bg-amber-100 text-amber-800">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Documents Required
                </Badge>
              ) : (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" /> All Documents Submitted
                </Badge>
              )}
              
              {/* Trenching status */}
              {project.trenchingDetails?.mapUploaded ? (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="w-3 h-3 mr-1" /> Trenching Map Provided
                </Badge>
              ) : (
                <Badge className="bg-amber-100 text-amber-800">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Trenching Map Required
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
