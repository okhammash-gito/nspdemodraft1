import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { BuilderHeader } from '@/components/BuilderHeader';
import { BuilderSidebar } from '@/components/BuilderSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ProjectsKanbanBoard } from '@/components/projects/ProjectsKanbanBoard';
import { ProjectsTable } from '@/components/projects/ProjectsTable';
import { ProjectsAnalytics } from '@/components/projects/ProjectsAnalytics';
import { ServiceRequestWizard } from '@/components/service-request/ServiceRequestWizard';
import { BuilderProjectTeam } from '@/components/project-team/BuilderProjectTeam';
import { MessageCenter } from '@/components/messaging/MessageCenter';
import { BuilderDocuments } from '@/components/documents/BuilderDocuments';
import { BuilderScheduleDashboard } from '@/components/schedule/BuilderScheduleDashboard';
import { Plus } from 'lucide-react';
import { BuilderDashboard } from '@/components/dashboard/BuilderDashboard';

// Sample projects data
const projects = [
  {
    id: "PRJ-2025-001",
    name: "Westlake Residences",
    type: "100E",
    status: "Action Needed",
    progress: 35,
    lastUpdated: "May 18, 2025",
    nextAction: "Upload missing site plan document"
  },
  {
    id: "PRJ-2025-002",
    name: "Oakridge Community Center",
    type: "400E",
    status: "In Review",
    progress: 60,
    lastUpdated: "May 17, 2025",
    nextAction: "Awaiting design approval"
  },
  {
    id: "PRJ-2025-003",
    name: "Evergreen Condos",
    type: "100E+100G",
    status: "On Track",
    progress: 75,
    lastUpdated: "May 16, 2025",
    nextAction: "Inspection scheduled for May 25"
  },
  {
    id: "PRJ-2025-004",
    name: "Madison Heights Townhomes",
    type: "400G",
    status: "In Review",
    progress: 45,
    lastUpdated: "May 15, 2025",
    nextAction: "Reviewing engineering plans"
  },
  {
    id: "PRJ-2025-005",
    name: "Lakeview Heights",
    type: "100E",
    status: "On Track",
    progress: 90,
    lastUpdated: "May 14, 2025",
    nextAction: "Final inspection"
  },
  {
    id: "PRJ-2025-006",
    name: "Riverfront Development",
    type: "400E",
    status: "In Review",
    progress: 25,
    lastUpdated: "May 13, 2025",
    nextAction: "Awaiting permit approval"
  },
  {
    id: "PRJ-2025-007",
    name: "Sunset Apartments",
    type: "100E+100G",
    status: "Delayed",
    progress: 30,
    lastUpdated: "May 12, 2025",
    nextAction: "Resolve site access issues"
  },
  {
    id: "PRJ-2025-008",
    name: "Urban Square Apartments",
    type: "100E",
    status: "Action Needed",
    progress: 50,
    lastUpdated: "May 11, 2025",
    nextAction: "Submit revised load calculations"
  }
];

const BuilderPortal: React.FC = () => {
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const openNewRequest = () => {
    // Check if there's saved progress
    const saved = localStorage.getItem('serviceRequestProgress');
    if (saved) {
      try {
        const progressData = JSON.parse(saved);
        const projectDetailsStepCompleted = progressData.completedSteps?.includes(3); // Assuming project details is step 3
        
        if (!projectDetailsStepCompleted) {
          // Clear session if not past project details
          localStorage.removeItem('serviceRequestProgress');
        }
      } catch (error) {
        console.error('Error checking saved progress:', error);
        localStorage.removeItem('serviceRequestProgress');
      }
    }
    
    setIsNewRequestOpen(true);
  };

  const closeNewRequest = () => setIsNewRequestOpen(false);

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <BuilderDashboard />;
      case "projects":
        return (
          <Tabs defaultValue="kanban" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="kanban">Kanban</TabsTrigger>
              <TabsTrigger value="list">List View</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>
            <TabsContent value="kanban">
              <ProjectsKanbanBoard projects={projects} />
            </TabsContent>
            <TabsContent value="list">
              <ProjectsTable projects={projects} />
            </TabsContent>
            <TabsContent value="analytics">
              <ProjectsAnalytics projects={projects} />
            </TabsContent>
          </Tabs>
        );
      case "project-team":
        return <BuilderProjectTeam />;
      case "messages":
        return <MessageCenter />;
      case "documents":
        return <BuilderDocuments />;
      case "schedule":
        return <BuilderScheduleDashboard />;
      default:
        return <BuilderDashboard />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "Dashboard";
      case "projects":
        return "Projects";
      case "project-team":
        return "Project Team";
      case "messages":
        return "Messages";
      case "documents":
        return "Documents";
      case "schedule":
        return "Schedule";
      default:
        return "Dashboard";
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <BuilderSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <BuilderHeader />
          
           <main className="flex-1 overflow-auto bg-background p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="text-2xl font-bold text-foreground">
                  {getPageTitle()}
                </h1>
                {activeTab !== "messages" && (
                  <Button className="mt-4 sm:mt-0 bg-pse-teal hover:bg-pse-tealDark text-white" onClick={openNewRequest}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Service Request
                  </Button>
                )}
              </div>
              
              {renderContent()}
            </div>
          </main>
          
          <ServiceRequestWizard isOpen={isNewRequestOpen} onClose={closeNewRequest} />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default BuilderPortal;
