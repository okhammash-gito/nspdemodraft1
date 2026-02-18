
import React, { useState, useEffect } from 'react';
import { BuilderSidebar } from '@/components/BuilderSidebar';
import { BuilderHeader } from '@/components/BuilderHeader';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { 
  Tabs, TabsContent, TabsList, TabsTrigger 
} from '@/components/ui/tabs';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getActiveProjects } from '@/services/projectService';
import { ProjectsKanbanBoard } from '@/components/projects/ProjectsKanbanBoard';
import { ProjectsTable } from '@/components/projects/ProjectsTable';
import { ProjectsAnalytics } from '@/components/projects/ProjectsAnalytics';
import { ProjectsTemplates } from '@/components/projects/ProjectsTemplates';
import { Filter, Grid, List as ListIcon, SortDesc, Download, Plus, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

// Mapping from URL kebab-case params to actual status values
const statusMapping: Record<string, string> = {
  'action-needed': 'Action Needed',
  'on-track': 'On Track',
  'delayed': 'Delayed',
  'completed': 'Completed',
  'in-review': 'In Review'
};

// Reverse mapping for updating URL from dropdown
const reverseStatusMapping: Record<string, string> = Object.entries(statusMapping).reduce(
  (acc, [key, value]) => ({ ...acc, [value]: key }),
  {} as Record<string, string>
);

const Projects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [filterStatus, setFilterStatus] = useState<string | null>(() => {
    const statusParam = searchParams.get('status');
    return statusParam && statusMapping[statusParam] ? statusMapping[statusParam] : null;
  });
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  useEffect(() => {
    // Load projects data
    const projectsData = getActiveProjects();
    setProjects(projectsData);
  }, []);

  // Sync filter status with URL params
  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam && statusMapping[statusParam]) {
      setFilterStatus(statusMapping[statusParam]);
    }
  }, [searchParams]);

  const handleFilterChange = (status: string | null) => {
    setFilterStatus(status);
    if (status && reverseStatusMapping[status]) {
      setSearchParams({ status: reverseStatusMapping[status] });
    } else {
      setSearchParams({});
    }
  };

  const clearFilter = () => {
    setFilterStatus(null);
    setSearchParams({});
  };

  const filteredProjects = projects.filter((project: any) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         project.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !filterStatus || project.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-gray-50 w-full">
        <BuilderSidebar />
        <SidebarInset className="flex flex-col overflow-hidden">
          <BuilderHeader />
          
          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
                <p className="text-gray-500">Manage and monitor all your PSE projects</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <Link to="/builder-portal">
                    Back to Dashboard
                  </Link>
                </Button>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  New Project
                </Button>
              </div>
            </div>
            
            {/* Controls */}
            <div className="bg-white rounded-lg p-4 shadow mb-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-4">
                <div className="relative flex-1 w-full sm:max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    placeholder="Search projects..." 
                    className="pl-9" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="flex gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem onClick={() => handleFilterChange(null)}>
                        All
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleFilterChange("On Track")}>
                        On Track
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleFilterChange("Delayed")}>
                        Delayed
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleFilterChange("Action Needed")}>
                        Action Needed
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleFilterChange("In Review")}>
                        In Review
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="flex gap-2">
                        <SortDesc className="h-4 w-4" />
                        Sort
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem>
                        Recently Updated
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Project Name (A-Z)
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Progress (High-Low)
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Progress (Low-High)
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <Button variant="outline" onClick={() => setViewMode(viewMode === 'list' ? 'kanban' : 'list')}>
                    {viewMode === 'list' ? 
                      <Grid className="h-4 w-4" /> : 
                      <ListIcon className="h-4 w-4" />
                    }
                  </Button>
                  
                  <Button variant="outline" onClick={() => setIsAnalyticsOpen(!isAnalyticsOpen)}>
                    {isAnalyticsOpen ? 'Hide Analytics' : 'Show Analytics'}
                  </Button>
                  
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              {filterStatus && (
                <div className="flex gap-2 items-center">
                  <span className="text-sm text-gray-500">Filtered by:</span>
                  <Badge variant="outline" className="flex items-center gap-1">
                    {filterStatus}
                    <button 
                      onClick={clearFilter} 
                      className="ml-1 rounded-full hover:bg-gray-200 p-0.5"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6L6 18M6 6l12 12"></path>
                      </svg>
                    </button>
                  </Badge>
                </div>
              )}
            </div>
            
            {/* Analytics Panel */}
            {isAnalyticsOpen && (
              <div className="mb-6">
                <ProjectsAnalytics projects={projects} />
              </div>
            )}
            
            {/* Project Templates Panel */}
            {isTemplatesOpen && (
              <div className="mb-6">
                <ProjectsTemplates onSelectTemplate={() => setIsTemplatesOpen(false)} />
              </div>
            )}
            
            {/* Tabs */}
            <Tabs defaultValue="all" className="mb-6">
              <TabsList>
                <TabsTrigger value="all">All Projects</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="archived">Archived</TabsTrigger>
              </TabsList>
              <TabsContent value="all" className="mt-4">
                {viewMode === 'list' ? (
                  <ProjectsTable projects={filteredProjects} />
                ) : (
                  <ProjectsKanbanBoard projects={filteredProjects} />
                )}
              </TabsContent>
              <TabsContent value="active" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Active Projects</CardTitle>
                    <CardDescription>
                      Projects currently in progress
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ProjectsTable 
                      projects={filteredProjects.filter((p: any) => 
                        p.status === "On Track" || 
                        p.status === "Delayed" || 
                        p.status === "Action Needed" || 
                        p.status === "In Review"
                      )} 
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="completed" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Completed Projects</CardTitle>
                    <CardDescription>
                      Successfully completed projects
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-center py-8 text-gray-500">
                      No completed projects found
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="archived" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Archived Projects</CardTitle>
                    <CardDescription>
                      Projects that have been archived
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-center py-8 text-gray-500">
                      No archived projects found
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            
            {/* Templates Quick Access */}
            {!isTemplatesOpen && (
              <Button 
                variant="outline" 
                className="w-full mb-6"
                onClick={() => setIsTemplatesOpen(true)}
              >
                Browse Project Templates
              </Button>
            )}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Projects;
