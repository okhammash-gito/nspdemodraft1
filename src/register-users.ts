import { supabase } from './integrations/supabase/client';

const demoUsers = [
  { email: 'admin@nsp.ca', password: 'demo123', name: 'System Administrator', type: 'internal', role: 'system_admin', company: 'Nova Scotia Power' },
  { email: 'pm@nsp.ca', password: 'demo123', name: 'Project Manager', type: 'internal', role: 'project_manager', company: 'Nova Scotia Power' },
  { email: 'kam@nsp.ca', password: 'demo123', name: 'Key Account Manager', type: 'internal', role: 'account_manager', company: 'Nova Scotia Power' },
  { email: 'builder@acmeconstruction.com', password: 'demo123', name: 'Project Owner', type: 'external', role: 'project_owner', company: 'Acme Construction Ltd' },
  { email: 'contractor@example.com', password: 'demo123', name: 'Project Contributor', type: 'external', role: 'project_contributor', company: 'Example Contractors Inc' }
];

export async function registerDemoUsers() {
  console.log('🚀 Starting demo user registration...');
  
  for (const user of demoUsers) {
    try {
      console.log(`📝 Registering ${user.email}...`);
      
      const { data, error } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
      });

      if (error) {
        if (error.message.includes('already registered')) {
          console.log(`✅ User ${user.email} already exists`);
        } else {
          console.error(`❌ ${user.email}: ${error.message}`);
          continue;
        }
      } else {
        console.log(`✅ Registered ${user.email}`);
      }

      // Create/update profile regardless of whether user already existed
      const userId = data.user?.id;
      if (userId) {
        const { error: profileError } = await supabase
          .from('nsp_user_profiles')
          .upsert({
            id: userId,
            email: user.email,
            full_name: user.name,
            user_type: user.type as 'internal' | 'external',
            portal_role: user.role,
            company_name: user.company,
            is_active: true
          });
          
        if (profileError) {
          console.error(`❌ Profile error for ${user.email}:`, profileError.message);
        } else {
          console.log(`✅ Profile created/updated for ${user.email}`);
        }
      }
      
      // Wait between registrations
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (e: any) {
      console.error(`❌ Error with ${user.email}:`, e.message);
    }
  }
  
  console.log('🎉 Demo user registration complete!');
  return true;
}