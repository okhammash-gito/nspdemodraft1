
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import BuilderPortal from "./pages/BuilderPortal";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import PSEAdminPortal from "./pages/PSEAdminPortal";
import PSEEngineeringPortal from "./pages/PSEEngineeringPortal";
import Applications from "./pages/Applications";
import Builders from "./pages/Builders";
import Messages from "./pages/Messages";
import PSEMessages from "./pages/PSEMessages";
import Schedule from "./pages/Schedule";
import NotFound from "./pages/NotFound";
import PSEProjectDetails from "./pages/PSEProjectDetails";
import StyleGuide from "./pages/StyleGuide";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/builder-portal" element={<BuilderPortal />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:projectId" element={<ProjectDetails />} />
          <Route path="/pse-admin-portal" element={<PSEAdminPortal />} />
          <Route path="/pse-engineering-portal" element={<PSEEngineeringPortal />} />
          <Route path="/pse-project/:projectId" element={<PSEProjectDetails />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/builders" element={<Builders />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/pse-messages" element={<PSEMessages />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/style-guide" element={<StyleGuide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
