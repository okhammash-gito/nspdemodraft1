import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Home, 
  FileText, 
  Zap, 
  HardHat, 
  ClipboardCheck, 
  MapPin,
  CheckCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  Download,
  Search,
  Phone,
  Mail,
  User,
  Calendar,
  Shield,
  Wrench,
  Building,
  Plus,
  Eye
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

// 6-Step Power Connection Process
const POWER_CONNECTION_STEPS = [
  {
    id: 1,
    title: "Municipal Permits",
    description: "Obtain building permits from your municipality",
    icon: FileText,
    status: "complete" as const,
    isExternal: true
  },
  {
    id: 2,
    title: "Contact Nova Scotia Power", 
    description: "Submit service application and requirements",
    icon: Phone,
    status: "in_progress" as const,
    isExternal: false
  },
  {
    id: 3,
    title: "Site Planning & Estimation",
    description: "Engineering review and cost estimation",
    icon: MapPin,
    status: "not_started" as const,
    isExternal: false
  },
  {
    id: 4,
    title: "Right-of-Way Preparation",
    description: "Prepare site access and clear right-of-way",
    icon: HardHat,
    status: "not_started" as const,
    isExternal: true
  },
  {
    id: 5,
    title: "Electrical Work & Inspections",
    description: "Install electrical systems and pass inspections",
    icon: Zap,
    status: "not_started" as const,
    isExternal: false
  },
  {
    id: 6,
    title: "Final Connection",
    description: "NSP connects power to your property",
    icon: CheckCircle,
    status: "not_started" as const,
    isExternal: false
  }
];

// Service Tiles
const SERVICE_TILES = [
  {
    id: "wiring-permit",
    title: "Wiring Permit",
    description: "Submit electrical wiring permit application online",
    icon: Zap,
    estimatedTime: "15-20 minutes",
    ctaText: "Apply Now",
    link: "/services/wiring-permit",
    color: "blue"
  },
  {
    id: "cable-locate",
    title: "Cable Locate",
    description: "Request underground utility marking before digging",
    icon: MapPin,
    estimatedTime: "10-15 minutes", 
    ctaText: "Request Now",
    link: "/services/cable-locate",
    color: "green"
  },
  {
    id: "inspections",
    title: "Electrical Inspections",
    description: "Schedule electrical inspection appointments",
    icon: ClipboardCheck,
    estimatedTime: "5-10 minutes",
    ctaText: "Schedule Now", 
    link: "/services/inspections",
    color: "purple"
  },
  {
    id: "new-project",
    title: "New LCD Project",
    description: "Start a new large customer development project",
    icon: Building,
    estimatedTime: "20-30 minutes",
    ctaText: "Start Project",
    link: "/projects/new",
    color: "orange"
  }
];

// Resource Library Categories
const RESOURCE_CATEGORIES = {
  guides: {
    title: "Guides",
    documents: [
      { name: "Power Connection Process Guide", type: "PDF", size: "2.1 MB" },
      { name: "Service Upgrade Guidelines", type: "PDF", size: "1.8 MB" },
      { name: "Underground Service Installation", type: "PDF", size: "3.4 MB" },
      { name: "Temporary Power Setup Guide", type: "PDF", size: "1.2 MB" },
      { name: "Load Calculation Guidelines", type: "PDF", size: "2.7 MB" }
    ]
  },
  forms: {
    title: "Forms", 
    documents: [
      { name: "Service Application Form", type: "PDF", size: "0.8 MB" },
      { name: "Load Calculation Worksheet", type: "Excel", size: "0.5 MB" },
      { name: "Temporary Power Request Form", type: "PDF", size: "0.6 MB" },
      { name: "Right-of-Way Agreement", type: "PDF", size: "1.1 MB" },
      { name: "Service Upgrade Request", type: "PDF", size: "0.9 MB" }
    ]
  },
  checklists: {
    title: "Checklists",
    documents: [
      { name: "Pre-Inspection Checklist", type: "PDF", size: "0.4 MB" },
      { name: "Service Connection Readiness", type: "PDF", size: "0.3 MB" },
      { name: "Underground Installation Checklist", type: "PDF", size: "0.5 MB" },
      { name: "Safety Requirements Checklist", type: "PDF", size: "0.6 MB" },
      { name: "Final Connection Checklist", type: "PDF", size: "0.4 MB" }
    ]
  },
  technical: {
    title: "Technical Specifications",
    documents: [
      { name: "Electrical Service Standards", type: "PDF", size: "4.2 MB" },
      { name: "Meter Base Specifications", type: "PDF", size: "2.8 MB" },
      { name: "Underground Cable Specifications", type: "PDF", size: "3.1 MB" },
      { name: "Service Equipment Standards", type: "PDF", size: "5.6 MB" },
      { name: "Grounding Requirements", type: "PDF", size: "2.3 MB" }
    ]
  },
  safety: {
    title: "Safety",
    documents: [
      { name: "Electrical Safety Guidelines", type: "PDF", size: "3.8 MB" },
      { name: "Excavation Safety Requirements", type: "PDF", size: "2.9 MB" },
      { name: "Personal Protective Equipment", type: "PDF", size: "1.7 MB" },
      { name: "Emergency Response Procedures", type: "PDF", size: "2.4 MB" },
      { name: "Hazard Identification Guide", type: "PDF", size: "3.2 MB" }
    ]
  }
};

interface UserProject {
  id: string;
  name: string;
  phase: string;
  pm_name?: string;
  pm_email?: string;
  kam_name?: string;
  kam_email?: string;
}

const getStepStatus = (stepId: number, projectPhase?: string) => {
  // Mock logic to map project phases to connection steps
  if (!projectPhase) return POWER_CONNECTION_STEPS[stepId - 1].status;
  
  switch (projectPhase) {
    case 'planning':
      return stepId <= 2 ? 'complete' : stepId === 3 ? 'in_progress' : 'not_started';
    case 'design':
      return stepId <= 3 ? 'complete' : stepId === 4 ? 'in_progress' : 'not_started';
    case 'construction':
      return stepId <= 4 ? 'complete' : stepId === 5 ? 'in_progress' : 'not_started';
    case 'closeout':
      return stepId <= 5 ? 'complete' : stepId === 6 ? 'in_progress' : 'not_started';
    case 'complete':
      return 'complete';
    default:
      return POWER_CONNECTION_STEPS[stepId - 1].status;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'complete':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'external_dependency':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'not_started':
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'complete':
      return <CheckCircle className="h-4 w-4" />;
    case 'in_progress':
      return <Clock className="h-4 w-4" />;
    case 'external_dependency':
      return <ExternalLink className="h-4 w-4" />;
    case 'not_started':
    default:
      return <div className="h-4 w-4 rounded-full border-2 border-current" />;
  }
};

const getServiceTileColor = (color: string) => {
  switch (color) {
    case 'blue':
      return 'border-blue-200 hover:border-blue-300 hover:bg-blue-50';
    case 'green':
      return 'border-green-200 hover:border-green-300 hover:bg-green-50';
    case 'purple':
      return 'border-purple-200 hover:border-purple-300 hover:bg-purple-50';
    case 'orange':
      return 'border-orange-200 hover:border-orange-300 hover:bg-orange-50';
    default:
      return 'border-gray-200 hover:border-gray-300 hover:bg-gray-50';
  }
};

export default function BuildingHub() {
  const [userProject, setUserProject] = useState<UserProject | null>(null);
  const [resourceSearch, setResourceSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserProject();
  }, []);

  const loadUserProject = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Try to find user's most recent active project
      const { data: projects, error } = await supabase
        .from('projects')
        .select(`
          id,
          name,
          phase,
          project_members!inner (
            user_id,
            role
          ),
          project_managers:nsp_user_profiles!projects_pm_id_fkey (
            first_name,
            last_name,
            email
          ),
          key_account_managers:nsp_user_profiles!projects_kam_id_fkey (
            first_name,
            last_name,
            email
          )
        `)
        .eq('project_members.user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (projects && projects.length > 0) {
        const project = projects[0];
        setUserProject({
          id: project.id,
          name: project.name,
          phase: project.phase,
          pm_name: project.project_managers ? 
            `${project.project_managers.first_name} ${project.project_managers.last_name}` : undefined,
          pm_email: project.project_managers?.email,
          kam_name: project.key_account_managers ? 
            `${project.key_account_managers.first_name} ${project.key_account_managers.last_name}` : undefined,
          kam_email: project.key_account_managers?.email
        });
      }
    } catch (error: any) {
      console.error('Error loading user project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocuments = (category: keyof typeof RESOURCE_CATEGORIES) => {
    if (!resourceSearch) return RESOURCE_CATEGORIES[category].documents;
    
    return RESOURCE_CATEGORIES[category].documents.filter(doc =>
      doc.name.toLowerCase().includes(resourceSearch.toLowerCase())
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>

        {/* Hero Section - 6-Step Power Connection Tracker */}
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-3">
                <Zap className="h-8 w-8 text-blue-600" />
                Power Connection Progress
              </CardTitle>
              <CardDescription className="text-lg">
                Track your journey from building permits to final power connection
                {userProject && (
                  <span className="block text-blue-600 font-medium mt-1">
                    Project: {userProject.name} • Phase: {userProject.phase}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {POWER_CONNECTION_STEPS.map((step, index) => {
                  const status = getStepStatus(step.id, userProject?.phase);
                  const isActive = status === 'in_progress';
                  
                  return (
                    <div key={step.id} className="relative">
                      <Card className={`h-full transition-all ${
                        isActive ? 'ring-2 ring-blue-500 shadow-md' : 'hover:shadow-sm'
                      }`}>
                        <CardContent className="p-4">
                          <div className="flex flex-col items-center text-center space-y-3">
                            <div className={`
                              p-3 rounded-full
                              ${status === 'complete' ? 'bg-green-100' : 
                                status === 'in_progress' ? 'bg-blue-100' : 'bg-gray-100'}
                            `}>
                              <step.icon className={`h-6 w-6 ${
                                status === 'complete' ? 'text-green-600' :
                                status === 'in_progress' ? 'text-blue-600' : 'text-gray-500'
                              }`} />
                            </div>
                            
                            <div>
                              <h3 className="font-semibold text-sm leading-tight">
                                {step.title}
                              </h3>
                              <p className="text-xs text-gray-600 mt-1">
                                {step.description}
                              </p>
                            </div>
                            
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getStatusColor(
                                step.isExternal && status !== 'complete' ? 'external_dependency' : status
                              )}`}
                            >
                              <span className="flex items-center gap-1">
                                {getStatusIcon(
                                  step.isExternal && status !== 'complete' ? 'external_dependency' : status
                                )}
                                {status === 'complete' ? 'Complete' :
                                 status === 'in_progress' ? 'In Progress' :
                                 step.isExternal ? 'External' : 'Not Started'}
                              </span>
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                      
                      {/* Connection Line */}
                      {index < POWER_CONNECTION_STEPS.length - 1 && (
                        <div className="hidden xl:block absolute top-1/2 -right-2 w-4 h-0.5 bg-gray-300 transform -translate-y-1/2 z-10" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Service Tiles */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Quick Access Services</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICE_TILES.map((service) => (
              <Link key={service.id} to={service.link}>
                <Card className={`h-full transition-all cursor-pointer ${getServiceTileColor(service.color)}`}>
                  <CardContent className="p-6">
                    <div className="flex flex-col space-y-4">
                      <div className="flex items-start justify-between">
                        <service.icon className={`h-8 w-8 text-${service.color}-600`} />
                        <Badge variant="secondary" className="text-xs">
                          {service.estimatedTime}
                        </Badge>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-lg mb-2">{service.title}</h3>
                        <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                      </div>
                      
                      <Button 
                        className={`w-full bg-${service.color}-600 hover:bg-${service.color}-700`}
                        size="sm"
                      >
                        {service.ctaText}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Resource Library */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-6 w-6" />
                  Resource Library
                </CardTitle>
                <CardDescription>
                  Access guides, forms, and technical documents
                </CardDescription>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search resources..."
                    value={resourceSearch}
                    onChange={(e) => setResourceSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="guides">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="guides">Guides</TabsTrigger>
                    <TabsTrigger value="forms">Forms</TabsTrigger>
                    <TabsTrigger value="checklists">Lists</TabsTrigger>
                    <TabsTrigger value="technical">Tech</TabsTrigger>
                    <TabsTrigger value="safety">Safety</TabsTrigger>
                  </TabsList>
                  
                  {Object.entries(RESOURCE_CATEGORIES).map(([key, category]) => (
                    <TabsContent key={key} value={key} className="space-y-2">
                      {filteredDocuments(key as keyof typeof RESOURCE_CATEGORIES).map((doc, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded">
                              <FileText className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">{doc.name}</p>
                              <p className="text-xs text-gray-600">{doc.type} • {doc.size}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      
                      {filteredDocuments(key as keyof typeof RESOURCE_CATEGORIES).length === 0 && (
                        <p className="text-center text-gray-500 py-8">
                          No documents found matching your search.
                        </p>
                      )}
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Contact Directory */}
          <div className="space-y-6">
            {/* Assigned Team (if user has project) */}
            {userProject && (userProject.pm_name || userProject.kam_name) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Your Assigned Team
                  </CardTitle>
                  <CardDescription>Project: {userProject.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userProject.pm_name && (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Project Manager</p>
                        <p className="text-sm text-gray-600">{userProject.pm_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {userProject.kam_name && (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Key Account Manager</p>
                        <p className="text-sm text-gray-600">{userProject.kam_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  <Link to={`/projects/${userProject.id}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      View Project Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* General Contacts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact Directory
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <p className="font-medium">NCCO (New Customer Connections)</p>
                    <p className="text-sm text-blue-600 font-mono">1-800-428-6004</p>
                    <p className="text-xs text-gray-600">Mon-Fri 8:00 AM - 5:00 PM</p>
                  </div>
                  
                  <div>
                    <p className="font-medium">Electrical Inspections</p>
                    <p className="text-sm text-blue-600 font-mono">1-800-464-1520</p>
                    <p className="text-xs text-gray-600">Mon-Fri 7:00 AM - 6:00 PM</p>
                  </div>
                  
                  <div>
                    <p className="font-medium">Emergency Services</p>
                    <p className="text-sm text-red-600 font-mono">1-877-428-6004</p>
                    <p className="text-xs text-gray-600">24/7 Emergency Line</p>
                  </div>
                  
                  <div>
                    <p className="font-medium">Cable Locate Emergency</p>
                    <p className="text-sm text-red-600 font-mono">1-877-428-6004</p>
                    <p className="text-xs text-gray-600">Emergency dig requests only</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}