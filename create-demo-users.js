// Script to create demo users in Supabase
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

const demoUsers = [
  {
    email: 'admin@nsp.ca',
    password: 'demo123',
    userData: {
      full_name: 'System Administrator',
      user_type: 'internal',
      portal_role: 'system_admin',
      company_name: 'Nova Scotia Power',
      is_active: true
    }
  },
  {
    email: 'pm@nsp.ca',
    password: 'demo123',
    userData: {
      full_name: 'Project Manager',
      user_type: 'internal',
      portal_role: 'project_manager',
      company_name: 'Nova Scotia Power',
      is_active: true
    }
  },
  {
    email: 'kam@nsp.ca',
    password: 'demo123',
    userData: {
      full_name: 'Key Account Manager',
      user_type: 'internal',
      portal_role: 'account_manager',
      company_name: 'Nova Scotia Power',
      is_active: true
    }
  },
  {
    email: 'builder@acmeconstruction.com',
    password: 'demo123',
    userData: {
      full_name: 'Project Owner',
      user_type: 'external',
      portal_role: 'project_owner',
      company_name: 'Acme Construction Ltd',
      is_active: true
    }
  },
  {
    email: 'contractor@example.com',
    password: 'demo123',
    userData: {
      full_name: 'Project Contributor',
      user_type: 'external',
      portal_role: 'project_contributor',
      company_name: 'Example Contractors Inc',
      is_active: true
    }
  }
];

async function createDemoUsers() {
  console.log('Creating demo users...');
  
  for (const user of demoUsers) {
    try {
      console.log(`Creating user: ${user.email}`);
      
      // Sign up the user (this creates them in auth.users)
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true
      });
      
      if (error) {
        console.log(`User ${user.email} might already exist: ${error.message}`);
      } else {
        console.log(`✅ Created user: ${user.email}`);
      }
      
      // Create/update user profile
      const { error: profileError } = await supabase
        .from('nsp_user_profiles')
        .upsert({
          id: data?.user?.id,
          email: user.email,
          ...user.userData
        });
        
      if (profileError) {
        console.log(`Profile error for ${user.email}:`, profileError.message);
      } else {
        console.log(`✅ Updated profile for: ${user.email}`);
      }
      
    } catch (err) {
      console.log(`Error with ${user.email}:`, err.message);
    }
  }
  
  console.log('Demo user creation complete!');
}

createDemoUsers();