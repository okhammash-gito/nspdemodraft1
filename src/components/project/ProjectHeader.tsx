
import { Link } from 'react-router-dom';
import { Badge } from "@/components/ui/badge";
import { Check, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Project } from '@/types/project';

interface ProjectHeaderProps {
  project: Project;
}

export const ProjectHeader: React.FC<ProjectHeaderProps> = ({ project }) => {
  return (
    <div className="mb-6">
      <Link to="/builder-portal" className="inline-flex items-center text-pse-blue hover:underline mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{project.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="font-mono">{project.type}</Badge>
            <span className="text-gray-500">•</span>
            <span className="text-gray-500">{project.id}</span>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0">
          <Badge className={
            project.status === 'On Track' ? 'bg-green-100 text-green-800' :
            project.status === 'Action Needed' ? 'bg-amber-100 text-amber-800' :
            'bg-red-100 text-red-800'
          }>
            {project.status === 'On Track' && <Check className="w-4 h-4 mr-1" />}
            {project.status === 'Action Needed' && <AlertTriangle className="w-4 h-4 mr-1" />}
            {project.status === 'Delayed' && <AlertTriangle className="w-4 h-4 mr-1" />}
            {project.status}
          </Badge>
        </div>
      </div>
    </div>
  );
};
