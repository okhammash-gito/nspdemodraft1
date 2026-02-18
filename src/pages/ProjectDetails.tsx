
import React from 'react';
import { useParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BuilderHeader } from '@/components/BuilderHeader';
import { BuilderSidebar } from '@/components/BuilderSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

// Import project components
import { ProjectHeader } from '@/components/project/ProjectHeader';
import { ProjectSummary } from '@/components/project/ProjectSummary';
import { Project400GSummary } from '@/components/project/Project400GSummary';
import { ProjectSolarSummary } from '@/components/project/ProjectSolarSummary';
import { ProjectEVChargerSummary } from '@/components/project/ProjectEVChargerSummary';
import { ProjectBatterySummary } from '@/components/project/ProjectBatterySummary';
import { ProjectTasks } from '@/components/project/ProjectTasks';
import { ProjectDocuments } from '@/components/project/ProjectDocuments';
import { ProjectTimeline } from '@/components/project/ProjectTimeline';
import { ProjectCommunication } from '@/components/project/ProjectCommunication';
import { ProjectInspection } from '@/components/project/ProjectInspection';
import { ProjectBilling } from '@/components/project/ProjectBilling';
import { ProjectBuildingMatrix } from '@/components/project/ProjectBuildingMatrix';
import { ProjectTrenching } from '@/components/project/ProjectTrenching';
import { ProjectRelocation } from '@/components/project/ProjectRelocation';
import { ProjectNotFound } from '@/components/project/NotFound';

// Import data service
import { getProjectDetails } from '@/services/projectService';

const ProjectDetails = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const project = getProjectDetails(projectId || '');
  
  const is400GProject = project?.type === '400G';
  const isGreenEnergyProject = ['solar-install', 'EV-charger', 'battery-storage', 'solar-battery'].includes(project?.type || '');

  if (!project) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <BuilderSidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <BuilderHeader />
            <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
              <ProjectNotFound />
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const renderGreenEnergySummary = () => {
    switch (project.type) {
      case 'solar-install':
        return <ProjectSolarSummary project={project} />;
      case 'EV-charger':
        return <ProjectEVChargerSummary project={project} />;
      case 'battery-storage':
        return <ProjectBatterySummary project={project} />;
      case 'solar-battery':
        return <ProjectBatterySummary project={project} includeSolar={true} />;
      default:
        return <ProjectSummary project={project} />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <BuilderSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <BuilderHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <ProjectHeader project={project} />
              
              {/* Main Tabs - Conditionally show different tabs based on project type */}
              <Tabs defaultValue="summary">
                <TabsList className="mb-6">
                  <TabsTrigger value="summary">Project Summary</TabsTrigger>
                  
                  {is400GProject && (
                    <TabsTrigger value="buildings">Building/Unit Matrix</TabsTrigger>
                  )}
                  
                  <TabsTrigger value="tasks">Tasks & Actions</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="communication">Communication</TabsTrigger>
                  
                  {is400GProject ? (
                    <>
                      <TabsTrigger value="trenching">Trenching & Metering</TabsTrigger>
                      <TabsTrigger value="relocation">Relocation Requests</TabsTrigger>
                    </>
                  ) : isGreenEnergyProject ? (
                    <TabsTrigger value="inspection">Permits & Interconnection</TabsTrigger>
                  ) : (
                    <TabsTrigger value="inspection">Permits & Inspection</TabsTrigger>
                  )}
                  
                  <TabsTrigger value="billing">Billing & Signatures</TabsTrigger>
                </TabsList>
                
                {/* Project Summary Tab */}
                <TabsContent value="summary">
                  {is400GProject ? (
                    <Project400GSummary project={project} />
                  ) : isGreenEnergyProject ? (
                    renderGreenEnergySummary()
                  ) : (
                    <ProjectSummary project={project} />
                  )}
                </TabsContent>
                
                {/* Building/Unit Matrix Tab (400G only) */}
                {is400GProject && (
                  <TabsContent value="buildings">
                    {project.buildings && <ProjectBuildingMatrix buildings={project.buildings} />}
                  </TabsContent>
                )}
                
                {/* Tasks & Actions Tab */}
                <TabsContent value="tasks">
                  <ProjectTasks project={project} />
                </TabsContent>
                
                {/* Documents Tab */}
                <TabsContent value="documents">
                  <ProjectDocuments project={project} />
                </TabsContent>
                
                {/* Timeline Tab */}
                <TabsContent value="timeline">
                  <ProjectTimeline project={project} />
                </TabsContent>
                
                {/* Communication Tab */}
                <TabsContent value="communication">
                  <ProjectCommunication project={project} />
                </TabsContent>
                
                {/* Conditional Tabs for 400G vs other project types */}
                {is400GProject ? (
                  <>
                    {/* Trenching & Metering Tab (400G only) */}
                    <TabsContent value="trenching">
                      {project.trenchingDetails && <ProjectTrenching trenchingDetails={project.trenchingDetails} />}
                    </TabsContent>
                    
                    {/* Relocation Requests Tab (400G only) */}
                    <TabsContent value="relocation">
                      {project.relocationRequest && <ProjectRelocation relocationRequest={project.relocationRequest} />}
                    </TabsContent>
                  </>
                ) : (
                  /* Permits & Inspection Tab (non-400G) */
                  <TabsContent value="inspection">
                    <ProjectInspection project={project} />
                  </TabsContent>
                )}
                
                {/* Billing & Signatures Tab */}
                <TabsContent value="billing">
                  <ProjectBilling project={project} />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProjectDetails;
