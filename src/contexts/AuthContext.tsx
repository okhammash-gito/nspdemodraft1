import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  company_name?: string;
  phone?: string;
  user_type: 'internal' | 'external';
  portal_role: string;
  real_role_description?: string;
  is_active: boolean;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  // Impersonation functionality
  isImpersonating: boolean;
  impersonatingUser: UserProfile | null;
  originalUser: UserProfile | null;
  startImpersonation: (targetUserId: string) => Promise<void>;
  stopImpersonation: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  // Impersonation state
  const [isImpersonating, setIsImpersonating] = useState(false);
  const [impersonatingUser, setImpersonatingUser] = useState<UserProfile | null>(null);
  const [originalUser, setOriginalUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const startImpersonation = async (targetUserId: string) => {
    try {
      // Only allow system admins to impersonate
      if (!profile || profile.portal_role !== 'system_admin') {
        throw new Error('Only system administrators can impersonate users');
      }

      // Load target user profile
      const { data: targetProfile, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', targetUserId)
        .single();

      if (error) throw error;

      // Store original user and start impersonation
      setOriginalUser(profile);
      setImpersonatingUser(targetProfile);
      setProfile(targetProfile);
      setIsImpersonating(true);

      // Log impersonation start
      await supabase.from('audit_logs').insert({
        action: 'impersonation_started',
        table_name: 'nsp_user_profiles',
        record_id: targetUserId,
        old_values: {},
        new_values: { impersonated_by: profile.id, impersonated_user: targetUserId },
        user_id: profile.id,
        additional_info: `System admin ${profile.full_name} started impersonating user ${targetProfile.full_name}`
      });

    } catch (error) {
      console.error('Error starting impersonation:', error);
      throw error;
    }
  };

  const stopImpersonation = async () => {
    if (!isImpersonating || !originalUser || !impersonatingUser) return;

    try {
      // Log impersonation end
      await supabase.from('audit_logs').insert({
        action: 'impersonation_ended',
        table_name: 'nsp_user_profiles',
        record_id: impersonatingUser.id,
        old_values: {},
        new_values: { impersonated_by: originalUser.id, impersonated_user: impersonatingUser.id },
        user_id: originalUser.id,
        additional_info: `System admin ${originalUser.full_name} stopped impersonating user ${impersonatingUser.full_name}`
      });

      // Restore original user context
      setProfile(originalUser);
      setIsImpersonating(false);
      setImpersonatingUser(null);
      setOriginalUser(null);
      
    } catch (error) {
      console.error('Error stopping impersonation:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      signOut,
      isImpersonating,
      impersonatingUser,
      originalUser,
      startImpersonation,
      stopImpersonation
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}