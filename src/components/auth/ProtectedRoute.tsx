import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireInternal?: boolean;
  requireRoles?: string[];
  requireSystemAdmin?: boolean;
}

export function ProtectedRoute({
  children,
  requireInternal = false,
  requireRoles = [],
  requireSystemAdmin = false,
}: ProtectedRouteProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      console.log('🔐 ProtectedRoute: Starting auth check...');
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.log('❌ ProtectedRoute: No session found');
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      console.log('✅ ProtectedRoute: Session found, checking profile...');
      // Fetch user profile to check user type and roles
      const { data: profile, error } = await supabase
        .from("nsp_user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      console.log('📊 ProtectedRoute: Profile query result:', { profile, error });

      if (error || !profile) {
        console.log('❌ ProtectedRoute: Profile not found or error:', error);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      setUserProfile(profile);
      
      // Check if internal user is required
      if (requireInternal && profile.user_type !== "internal") {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      // Check system admin requirement
      if (requireSystemAdmin) {
        const { data: adminRole } = await supabase
          .from("project_roles")
          .select("*")
          .eq("user_id", session.user.id)
          .eq("role", "system_admin")
          .single();
        
        if (!adminRole) {
          setIsAuthenticated(false);
          setIsLoading(false);
          return;
        }
      }

      console.log('✅ ProtectedRoute: Auth check passed, setting authenticated');
      setIsAuthenticated(true);
      setIsLoading(false);
    } catch (error) {
      console.error('💥 ProtectedRoute: Auth check failed:', error);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}