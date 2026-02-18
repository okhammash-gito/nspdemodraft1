
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup,
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';

interface BuilderSidebarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export const BuilderSidebar: React.FC<BuilderSidebarProps> = ({ activeTab, setActiveTab }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const isOnBuilderPortal = currentPath === "/builder-portal";

  const handleNavigation = (tab: string, targetPath?: string) => {
    if (isOnBuilderPortal && setActiveTab) {
      setActiveTab(tab);
    } else {
      navigate(targetPath || `/builder-portal?tab=${tab}`);
    }
  };

  return (
    <Sidebar className="border-r border-border bg-white">
      <SidebarHeader className="flex h-16 items-center border-b px-6">
        <div className="flex items-center gap-2">
          <div className="bg-pse-teal text-white p-1.5 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 9V5a2 2 0 0 1 2-2h4"></path>
              <path d="M20 9V5a2 2 0 0 0-2-2h-3"></path>
              <path d="M9 3h6"></path>
              <rect width="20" height="14" x="2" y="9" rx="2"></rect>
              <path d="M12 16v2"></path>
              <path d="M9 21h6"></path>
            </svg>
          </div>
          <span className="font-semibold text-lg">Builder Portal</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="pt-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-pse-tealLight" 
                  isActive={isOnBuilderPortal && activeTab === "dashboard"}
                  onClick={() => handleNavigation("dashboard")}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                      <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
                    <span>Dashboard</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted"
                  isActive={currentPath === "/projects" || (isOnBuilderPortal && activeTab === "projects")}
                  onClick={() => handleNavigation("projects", "/projects")}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="18" x="3" y="3" rx="2"></rect>
                      <path d="M3 9h18"></path>
                      <path d="M9 21V9"></path>
                    </svg>
                    <span>Projects</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted"
                  isActive={isOnBuilderPortal && activeTab === "project-team"}
                  onClick={() => handleNavigation("project-team")}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    <span>Project Team</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted"
                  onClick={() => handleNavigation("documents")}
                  isActive={isOnBuilderPortal && activeTab === "documents"}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                    <span>Documents</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted"
                  onClick={() => handleNavigation("schedule")}
                  isActive={isOnBuilderPortal && activeTab === "schedule"}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <path d="M16 2v4"></path>
                      <path d="M8 2v4"></path>
                      <path d="M3 10h18"></path>
                    </svg>
                    <span>Schedule</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted"
                  isActive={isOnBuilderPortal && activeTab === "messages"}
                  onClick={() => handleNavigation("messages")}
                >
                  <div className="flex items-center gap-3 w-full cursor-pointer">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span>Messages</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 pt-5 text-muted-foreground text-xs uppercase">Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                    <path d="M12 17h.01"></path>
                  </svg>
                  <span>Help & Resources</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton className="w-full flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.93 19.07A10 10 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 .997-.147 1.96-.42 2.873"></path>
                    <path d="M9 17.673a7 7 0 0 1 .335-10.27"></path>
                    <path d="M17.5 12a5.5 5.5 0 0 0-5.5 5.5v4"></path>
                    <path d="M20 18h-6"></path>
                  </svg>
                  <span>Contact PSE</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 py-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Return to portal selector</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/')}>
            Switch Portal
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};
