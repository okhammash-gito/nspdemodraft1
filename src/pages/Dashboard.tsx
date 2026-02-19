import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import PMDashboard from '@/components/dashboard/PMDashboard';
import AccountManagerDashboard from '@/components/dashboard/AccountManagerDashboard';
import ProjectMemberDashboard from '@/components/dashboard/ProjectMemberDashboard';
import ViewerDashboard from '@/components/dashboard/ViewerDashboard';
import ProjectOwnerDashboard from '@/components/dashboard/ProjectOwnerDashboard';
import ContributorDashboard from '@/components/dashboard/ContributorDashboard';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  user_type: 'internal' | 'external';
  portal_role: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      const { data: userProfile, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      // DEBUG: Log the complete user profile data
      console.log('=== DASHBOARD DEBUGGING ===');
      console.log('Full userProfile object:', JSON.stringify(userProfile, null, 2));
      console.log('user_type:', userProfile.user_type);
      console.log('portal_role:', userProfile.portal_role);
      console.log('user_type type:', typeof userProfile.user_type);
      console.log('portal_role type:', typeof userProfile.portal_role);
      console.log('portal_role is empty?', !userProfile.portal_role);
      console.log('Available userProfile keys:', Object.keys(userProfile));
      console.log('========================');

      // Fix missing or empty portal_role for external users
      if (userProfile.user_type === 'external' && (!userProfile.portal_role || userProfile.portal_role.trim() === '')) {
        console.log('🔧 FIXING: External user has empty portal_role, setting to project_owner');
        userProfile.portal_role = 'project_owner';
        
        // Optionally update the database to fix this permanently
        try {
          await supabase
            .from('nsp_user_profiles')
            .update({ portal_role: 'project_owner' })
            .eq('id', session.user.id);
          console.log('✅ Updated database: set portal_role to project_owner');
        } catch (updateError) {
          console.log('⚠️ Could not update database portal_role:', updateError);
        }
      }
      
      // Fix missing or empty portal_role for internal users
      if (userProfile.user_type === 'internal' && (!userProfile.portal_role || userProfile.portal_role.trim() === '')) {
        console.log('🔧 FIXING: Internal user has empty portal_role, setting to project_member');
        userProfile.portal_role = 'project_member';
        
        // Optionally update the database to fix this permanently
        try {
          await supabase
            .from('nsp_user_profiles')
            .update({ portal_role: 'project_member' })
            .eq('id', session.user.id);
          console.log('✅ Updated database: set portal_role to project_member');
        } catch (updateError) {
          console.log('⚠️ Could not update database portal_role:', updateError);
        }
      }

      // Handle system admin redirect
      if (userProfile.user_type === 'internal' && userProfile.portal_role === 'system_admin') {
        console.log('Redirecting system admin to /admin/users');
        navigate('/admin/users');
        return;
      }

      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading user profile:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppShell user={profile}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
        </div>
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell user={null}>
        <div className="text-center py-12">
          <p className="text-gray-600">Unable to load user profile</p>
        </div>
      </AppShell>
    );
  }

  // Conditional rendering based on user type and role
  const renderDashboard = () => {
    console.log('=== RENDER DASHBOARD DEBUGGING ===');
    console.log('About to check conditions with:');
    console.log('profile.user_type:', profile.user_type);
    console.log('profile.portal_role:', profile.portal_role);
    
    if (profile.user_type === 'internal') {
      console.log('✅ User type is INTERNAL, checking portal_role...');
      switch (profile.portal_role) {
        case 'project_manager':
          console.log('✅ Matched: project_manager -> PMDashboard');
          return <PMDashboard user={profile} />;
        case 'account_manager':
          console.log('✅ Matched: account_manager -> AccountManagerDashboard');
          return <AccountManagerDashboard user={profile} />;
        case 'project_member':
          console.log('✅ Matched: project_member -> ProjectMemberDashboard');
          return <ProjectMemberDashboard user={profile} />;
        case 'viewer':
          console.log('✅ Matched: viewer -> ViewerDashboard');
          return <ViewerDashboard user={profile} />;
        default:
          console.log('❌ NO MATCH for internal portal_role:', profile.portal_role);
          console.log('Available internal roles: project_manager, account_manager, project_member, viewer');
          return (
            <div className="text-center py-12">
              <p>Invalid role configuration</p>
              <p className="text-sm text-gray-500 mt-2">
                Internal user with role: "{profile.portal_role}"
              </p>
            </div>
          );
      }
    } else if (profile.user_type === 'external') {
      console.log('✅ User type is EXTERNAL, checking portal_role...');
      switch (profile.portal_role) {
        case 'project_owner':
          console.log('✅ Matched: project_owner -> ProjectOwnerDashboard');
          return <ProjectOwnerDashboard user={profile} />;
        case 'project_contributor':
          console.log('✅ Matched: project_contributor -> ContributorDashboard');
          return <ContributorDashboard user={profile} />;
        default:
          console.log('❌ NO MATCH for external portal_role:', profile.portal_role);
          console.log('Available external roles: project_owner, project_contributor');
          return (
            <div className="text-center py-12">
              <p>Invalid role configuration</p>
              <p className="text-sm text-gray-500 mt-2">
                External user with role: "{profile.portal_role}"
              </p>
            </div>
          );
      }
    }
    
    console.log('❌ NO MATCH for user_type:', profile.user_type);
    console.log('Expected user_type: "internal" or "external"');
    return (
      <div className="text-center py-12">
        <p>Invalid user type</p>
        <p className="text-sm text-gray-500 mt-2">
          User type: "{profile.user_type}"
        </p>
      </div>
    );
  };

  return renderDashboard();
}