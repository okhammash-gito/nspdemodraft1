import { supabase } from '@/integrations/supabase/client';

// Demo user emails (all @nspdemo.com)
const DEMO_USERS = {
  PROJECT_OWNER: 'project.owner@nspdemo.com',
  PROJECT_CONTRIBUTOR: 'project.contributor@nspdemo.com', 
  PROJECT_MANAGER: 'project.manager@nspdemo.com',
  ACCOUNT_MANAGER: 'account.manager@nspdemo.com',
  PROJECT_MEMBER: 'project.member@nspdemo.com',
  VIEWER: 'viewer@nspdemo.com',
  SYSADMIN: 'sysadmin@nspdemo.com'
};

// Nova Scotia place names and realistic project data
const NS_PROJECTS = [
  // LCD Projects in different phases
  {
    id: 'proj-lcd-1',
    name: 'Dartmouth Crossing Mixed-Use Development',
    project_type: 'lcd' as const,
    phase: 'initiation' as const,
    status: 'active' as const,
    building_developer_name: 'Maritime Development Group Inc.',
    start_date: '2026-03-01',
    target_completion_date: '2027-09-30',
    metadata: {
      address: '100 Dartmouth Crossing, Dartmouth, NS',
      totalUnits: 450,
      commercialSpace: '50,000 sq ft',
      estimatedLoad: '8.5 MW'
    }
  },
  {
    id: 'proj-lcd-2',
    name: 'Halifax Waterfront Residences Phase 2',
    project_type: 'lcd' as const,
    phase: 'construction' as const,
    status: 'active' as const,
    building_developer_name: 'Waterfront Properties Ltd.',
    start_date: '2025-06-15',
    target_completion_date: '2026-12-31',
    metadata: {
      address: '1750 Lower Water Street, Halifax, NS',
      totalUnits: 320,
      estimatedLoad: '6.2 MW',
      contractorName: 'EllisDon Corporation'
    }
  },
  {
    id: 'proj-lcd-3',
    name: 'Bedford West Community Center',
    project_type: 'lcd' as const,
    phase: 'final_billing' as const,
    status: 'active' as const,
    building_developer_name: 'Bedford Community Builders',
    start_date: '2024-09-01',
    target_completion_date: '2026-03-15',
    metadata: {
      address: '955 Larry Uteck Blvd, Bedford, NS',
      facilityType: 'Community Recreation',
      estimatedLoad: '2.8 MW'
    }
  },
  // Other phase projects for variety
  {
    id: 'proj-com-1',
    name: 'Burnside Industrial Park Expansion',
    project_type: 'commercial' as const,
    phase: 'service_plan' as const,
    status: 'active' as const,
    building_developer_name: 'Halifax Regional Municipality',
    start_date: '2026-02-01',
    target_completion_date: '2027-06-30',
    metadata: {
      address: 'Burnside Drive Extension, Dartmouth, NS',
      estimatedLoad: '12 MW',
      industrialTenants: 8
    }
  },
  {
    id: 'proj-res-1',
    name: 'Clayton Park Townhomes',
    project_type: 'residential' as const,
    phase: 'design_scoping' as const,
    status: 'active' as const,
    building_developer_name: 'Armco Capital Inc.',
    start_date: '2026-01-15',
    target_completion_date: '2026-11-30',
    metadata: {
      address: '250 Lacewood Drive, Halifax, NS',
      units: 48,
      estimatedLoad: '1.2 MW'
    }
  },
  {
    id: 'proj-com-2',
    name: 'Bayers Lake Business Centre',
    project_type: 'commercial' as const,
    phase: 'prep_construction' as const,
    status: 'active' as const,
    building_developer_name: 'Crombie REIT',
    start_date: '2025-11-01',
    target_completion_date: '2026-08-15',
    metadata: {
      address: '200 Chain Lake Drive, Halifax, NS',
      retailSpace: '85,000 sq ft',
      estimatedLoad: '3.5 MW'
    }
  }
];

// Work orders for the construction phase project
const WORK_ORDERS = [
  {
    id: 'wo-001',
    project_id: 'proj-lcd-2',
    maximo_wo_id: 'WO-2026-0234',
    description: 'Install primary distribution transformer - 5000 kVA',
    status: 'in_progress' as const,
    assigned_team: 'Distribution Operations - Metro',
    estimated_cost: 125000,
    actual_cost: null,
    is_visible_to_external: true,
    metadata: { priority: 'high', scheduledDate: '2026-02-20' }
  },
  {
    id: 'wo-002',
    project_id: 'proj-lcd-2',
    maximo_wo_id: 'WO-2026-0235',
    description: 'Underground cable installation - 15kV feeders',
    status: 'completed' as const,
    assigned_team: 'Underground Construction',
    estimated_cost: 85000,
    actual_cost: 82500,
    is_visible_to_external: true,
    metadata: { completedDate: '2026-02-10' }
  },
  {
    id: 'wo-003',
    project_id: 'proj-lcd-2',
    maximo_wo_id: 'WO-2026-0236',
    description: 'Switchgear installation and commissioning',
    status: 'approved' as const,
    assigned_team: 'Substation Services',
    estimated_cost: 95000,
    actual_cost: null,
    is_visible_to_external: false,
    metadata: { internalNotes: 'Requires specialized equipment rental' }
  },
  {
    id: 'wo-004',
    project_id: 'proj-lcd-2',
    maximo_wo_id: 'WO-2026-0237',
    description: 'Metering infrastructure setup',
    status: 'submitted' as const,
    assigned_team: 'Metering Services',
    estimated_cost: 45000,
    actual_cost: null,
    is_visible_to_external: true,
    metadata: { meterCount: 320 }
  },
  {
    id: 'wo-005',
    project_id: 'proj-lcd-2',
    maximo_wo_id: 'WO-2026-0238',
    description: 'Emergency power system integration',
    status: 'draft' as const,
    assigned_team: 'Technical Services',
    estimated_cost: 35000,
    actual_cost: null,
    is_visible_to_external: false,
    metadata: { generatorCapacity: '500 kW' }
  }
];

// Tasks spread across active projects
const TASKS = [
  // Halifax Waterfront (construction phase)
  {
    id: 'task-001',
    project_id: 'proj-lcd-2',
    title: 'Complete electrical room inspection',
    description: 'Inspect main electrical room for compliance with NSP standards',
    status: 'complete' as const,
    trigger_type: 'manual' as const,
    due_date: '2026-02-15'
  },
  {
    id: 'task-002',
    project_id: 'proj-lcd-2',
    title: 'Submit transformer specifications',
    description: 'Provide detailed transformer specs for approval',
    status: 'in_progress' as const,
    trigger_type: 'doc_upload' as const,
    due_date: '2026-02-25'
  },
  // Dartmouth Crossing (initiation)
  {
    id: 'task-003',
    project_id: 'proj-lcd-1',
    title: 'Initial site assessment',
    description: 'Conduct preliminary site assessment for electrical service requirements',
    status: 'pending' as const,
    trigger_type: 'manual' as const,
    due_date: '2026-03-15'
  },
  {
    id: 'task-004',
    project_id: 'proj-lcd-1',
    title: 'Load calculation review',
    description: 'Review and approve preliminary load calculations',
    status: 'pending' as const,
    trigger_type: 'status_change' as const,
    due_date: '2026-03-20',
    blocked_by_task_id: 'task-003'
  },
  // Bedford West (final billing)
  {
    id: 'task-005',
    project_id: 'proj-lcd-3',
    title: 'Final inspection sign-off',
    description: 'Complete final electrical inspection and obtain sign-off',
    status: 'complete' as const,
    trigger_type: 'manual' as const,
    due_date: '2026-02-01'
  },
  {
    id: 'task-006',
    project_id: 'proj-lcd-3',
    title: 'Process final billing adjustments',
    description: 'Calculate and process any billing adjustments',
    status: 'in_progress' as const,
    trigger_type: 'status_change' as const,
    due_date: '2026-02-28'
  },
  // Burnside Industrial
  {
    id: 'task-007',
    project_id: 'proj-com-1',
    title: 'Review service plan documentation',
    description: 'Review submitted service plan for industrial expansion',
    status: 'in_progress' as const,
    trigger_type: 'doc_upload' as const,
    due_date: '2026-02-22'
  },
  // Clayton Park
  {
    id: 'task-008',
    project_id: 'proj-res-1',
    title: 'Approve electrical design drawings',
    description: 'Review and approve electrical design for townhome development',
    status: 'pending' as const,
    trigger_type: 'doc_upload' as const,
    due_date: '2026-03-01'
  }
];

// Documents spread across projects
const DOCUMENTS = [
  {
    id: 'doc-001',
    project_id: 'proj-lcd-2',
    file_name: 'Electrical_SLD_Halifax_Waterfront.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/sld-waterfront.pdf',
    file_size: 2458000,
    document_type: 'plan' as const,
    version_number: 3
  },
  {
    id: 'doc-002',
    project_id: 'proj-lcd-2',
    file_name: 'Building_Permit_2026-0145.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/permit-waterfront.pdf',
    file_size: 845000,
    document_type: 'permit' as const,
    version_number: 1
  },
  {
    id: 'doc-003',
    project_id: 'proj-lcd-1',
    file_name: 'Load_Calculation_Dartmouth_Crossing.xlsx',
    file_type: 'application/vnd.ms-excel',
    file_url: '/documents/load-calc-dartmouth.xlsx',
    file_size: 125000,
    document_type: 'report' as const,
    version_number: 2
  },
  {
    id: 'doc-004',
    project_id: 'proj-lcd-1',
    file_name: 'Site_Plan_Rev2.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/site-plan-dartmouth.pdf',
    file_size: 5670000,
    document_type: 'plan' as const,
    version_number: 2
  },
  {
    id: 'doc-005',
    project_id: 'proj-lcd-3',
    file_name: 'Final_Inspection_Certificate.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/inspection-bedford.pdf',
    file_size: 450000,
    document_type: 'certificate' as const,
    version_number: 1
  },
  {
    id: 'doc-006',
    project_id: 'proj-lcd-3',
    file_name: 'Cost_Summary_Bedford_West.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/cost-summary-bedford.pdf',
    file_size: 230000,
    document_type: 'quote' as const,
    version_number: 1
  },
  {
    id: 'doc-007',
    project_id: 'proj-com-1',
    file_name: 'Environmental_Assessment.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/env-assessment-burnside.pdf',
    file_size: 3450000,
    document_type: 'report' as const,
    version_number: 1
  },
  {
    id: 'doc-008',
    project_id: 'proj-res-1',
    file_name: 'Preliminary_Design_Clayton_Park.dwg',
    file_type: 'application/dwg',
    file_url: '/documents/design-clayton.dwg',
    file_size: 8900000,
    document_type: 'plan' as const,
    version_number: 1
  },
  {
    id: 'doc-009',
    project_id: 'proj-com-2',
    file_name: 'Service_Agreement_Draft.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/agreement-bayers.pdf',
    file_size: 560000,
    document_type: 'other' as const,
    version_number: 1
  },
  {
    id: 'doc-010',
    project_id: 'proj-lcd-2',
    file_name: 'Transformer_Specifications.pdf',
    file_type: 'application/pdf',
    file_url: '/documents/transformer-specs.pdf',
    file_size: 780000,
    document_type: 'report' as const,
    version_number: 1
  }
];

// Messages across projects
const MESSAGES = [
  // Halifax Waterfront conversations
  {
    id: 'msg-001',
    project_id: 'proj-lcd-2',
    message_body: 'The transformer installation is scheduled for next Tuesday. Please ensure site access is available.',
    is_internal_only: false
  },
  {
    id: 'msg-002',
    project_id: 'proj-lcd-2',
    message_body: 'Site access confirmed. Our team will be ready at 8 AM.',
    is_internal_only: false
  },
  {
    id: 'msg-003',
    project_id: 'proj-lcd-2',
    message_body: 'Internal note: Budget variance detected on WO-2026-0235. Need approval for overage.',
    is_internal_only: true
  },
  // Dartmouth Crossing
  {
    id: 'msg-004',
    project_id: 'proj-lcd-1',
    message_body: 'Welcome to the Dartmouth Crossing project. Initial kickoff meeting scheduled for March 5th.',
    is_internal_only: false
  },
  {
    id: 'msg-005',
    project_id: 'proj-lcd-1',
    message_body: 'Could you please provide the updated load calculations by end of week?',
    is_internal_only: false
  },
  {
    id: 'msg-006',
    project_id: 'proj-lcd-1',
    message_body: 'Load calculations have been uploaded to the documents section.',
    is_internal_only: false
  },
  // Bedford West
  {
    id: 'msg-007',
    project_id: 'proj-lcd-3',
    message_body: 'Final inspection completed successfully. Moving to billing phase.',
    is_internal_only: false
  },
  {
    id: 'msg-008',
    project_id: 'proj-lcd-3',
    message_body: 'Please review the final cost summary and confirm acceptance.',
    is_internal_only: false
  },
  // Burnside Industrial
  {
    id: 'msg-009',
    project_id: 'proj-com-1',
    message_body: 'Service plan requires revision to accommodate increased load requirements.',
    is_internal_only: false
  },
  {
    id: 'msg-010',
    project_id: 'proj-com-1',
    message_body: 'Internal: HRM contact mentioned potential for Phase 2 expansion.',
    is_internal_only: true
  },
  // Clayton Park
  {
    id: 'msg-011',
    project_id: 'proj-res-1',
    message_body: 'Design drawings are ready for review. Please check the documents section.',
    is_internal_only: false
  },
  {
    id: 'msg-012',
    project_id: 'proj-res-1',
    message_body: 'Question about underground vs overhead service for this development.',
    is_internal_only: false
  },
  // Bayers Lake
  {
    id: 'msg-013',
    project_id: 'proj-com-2',
    message_body: 'Pre-construction meeting scheduled for March 10th at 2 PM.',
    is_internal_only: false
  },
  {
    id: 'msg-014',
    project_id: 'proj-com-2',
    message_body: 'Please confirm equipment delivery schedule for switchgear.',
    is_internal_only: false
  },
  {
    id: 'msg-015',
    project_id: 'proj-com-2',
    message_body: 'Equipment delivery confirmed for March 25th.',
    is_internal_only: false
  }
];

// Audit log entries
const AUDIT_LOGS = [
  {
    id: 'audit-001',
    action_type: 'create' as const,
    entity_type: 'project',
    entity_id: 'proj-lcd-1',
    new_value: { name: 'Dartmouth Crossing Mixed-Use Development' },
    created_at: '2026-02-01T09:00:00Z'
  },
  {
    id: 'audit-002',
    action_type: 'update' as const,
    entity_type: 'project',
    entity_id: 'proj-lcd-2',
    old_value: { phase: 'prep_construction' },
    new_value: { phase: 'construction' },
    created_at: '2026-02-05T14:30:00Z'
  },
  {
    id: 'audit-003',
    action_type: 'upload' as const,
    entity_type: 'document',
    entity_id: 'doc-001',
    new_value: { file_name: 'Electrical_SLD_Halifax_Waterfront.pdf' },
    created_at: '2026-02-08T10:15:00Z'
  },
  {
    id: 'audit-004',
    action_type: 'assign' as const,
    entity_type: 'task',
    entity_id: 'task-001',
    new_value: { assigned_to: 'project.manager@nspdemo.com' },
    created_at: '2026-02-10T11:00:00Z'
  },
  {
    id: 'audit-005',
    action_type: 'create' as const,
    entity_type: 'work_order',
    entity_id: 'wo-001',
    new_value: { maximo_wo_id: 'WO-2026-0234' },
    created_at: '2026-02-12T09:30:00Z'
  },
  {
    id: 'audit-006',
    action_type: 'update' as const,
    entity_type: 'task',
    entity_id: 'task-001',
    old_value: { status: 'in_progress' },
    new_value: { status: 'complete' },
    created_at: '2026-02-14T16:45:00Z'
  },
  {
    id: 'audit-007',
    action_type: 'login' as const,
    entity_type: 'user',
    entity_id: null,
    new_value: { email: 'project.owner@nspdemo.com' },
    created_at: '2026-02-18T08:00:00Z'
  },
  {
    id: 'audit-008',
    action_type: 'view' as const,
    entity_type: 'document',
    entity_id: 'doc-002',
    new_value: { file_name: 'Building_Permit_2026-0145.pdf' },
    created_at: '2026-02-18T08:30:00Z'
  },
  {
    id: 'audit-009',
    action_type: 'create' as const,
    entity_type: 'message',
    entity_id: 'msg-001',
    new_value: { project_id: 'proj-lcd-2' },
    created_at: '2026-02-18T09:00:00Z'
  },
  {
    id: 'audit-010',
    action_type: 'update' as const,
    entity_type: 'work_order',
    entity_id: 'wo-002',
    old_value: { status: 'in_progress' },
    new_value: { status: 'completed' },
    created_at: '2026-02-10T15:00:00Z'
  },
  {
    id: 'audit-011',
    action_type: 'assign' as const,
    entity_type: 'project_role',
    entity_id: null,
    new_value: { user: 'account.manager@nspdemo.com', role: 'account_manager' },
    created_at: '2026-02-03T10:00:00Z'
  },
  {
    id: 'audit-012',
    action_type: 'upload' as const,
    entity_type: 'document',
    entity_id: 'doc-003',
    new_value: { file_name: 'Load_Calculation_Dartmouth_Crossing.xlsx' },
    created_at: '2026-02-15T11:30:00Z'
  },
  {
    id: 'audit-013',
    action_type: 'create' as const,
    entity_type: 'task',
    entity_id: 'task-002',
    new_value: { title: 'Submit transformer specifications' },
    created_at: '2026-02-16T14:00:00Z'
  },
  {
    id: 'audit-014',
    action_type: 'delete' as const,
    entity_type: 'message',
    entity_id: null,
    old_value: { content: 'Duplicate message removed' },
    created_at: '2026-02-17T10:15:00Z'
  },
  {
    id: 'audit-015',
    action_type: 'update' as const,
    entity_type: 'project',
    entity_id: 'proj-lcd-3',
    old_value: { phase: 'construction' },
    new_value: { phase: 'final_billing' },
    created_at: '2026-02-01T12:00:00Z'
  },
  {
    id: 'audit-016',
    action_type: 'logout' as const,
    entity_type: 'user',
    entity_id: null,
    old_value: { email: 'viewer@nspdemo.com' },
    created_at: '2026-02-18T17:00:00Z'
  },
  {
    id: 'audit-017',
    action_type: 'create' as const,
    entity_type: 'feedback',
    entity_id: null,
    new_value: { rating: 5, comment: 'Excellent service' },
    created_at: '2026-02-17T15:30:00Z'
  },
  {
    id: 'audit-018',
    action_type: 'update' as const,
    entity_type: 'user_profile',
    entity_id: null,
    old_value: { phone: '902-555-0100' },
    new_value: { phone: '902-555-0101' },
    created_at: '2026-02-16T09:45:00Z'
  },
  {
    id: 'audit-019',
    action_type: 'assign' as const,
    entity_type: 'task',
    entity_id: 'task-007',
    new_value: { assigned_to: 'project.contributor@nspdemo.com' },
    created_at: '2026-02-18T11:20:00Z'
  },
  {
    id: 'audit-020',
    action_type: 'view' as const,
    entity_type: 'project',
    entity_id: 'proj-lcd-2',
    new_value: { name: 'Halifax Waterfront Residences Phase 2' },
    created_at: '2026-02-18T12:00:00Z'
  }
];

/**
 * Seeds the database with demo data for Nova Scotia Power LCD Portal
 */
export async function seedDemoData() {
  try {
    console.log('🌱 Starting seed process for NSP demo data...');

    // Get user IDs for the demo users
    const userMap: Record<string, string> = {};
    for (const [key, email] of Object.entries(DEMO_USERS)) {
      const { data: user } = await supabase
        .from('nsp_user_profiles')
        .select('id')
        .eq('email', email)
        .single();
      
      if (user) {
        userMap[email] = user.id;
      } else {
        console.warn(`⚠️  User not found: ${email}`);
      }
    }

    // 1. Insert projects with assigned PMs and KAMs
    console.log('📁 Creating projects...');
    for (const project of NS_PROJECTS) {
      const projectData = {
        ...project,
        assigned_pm_id: userMap[DEMO_USERS.PROJECT_MANAGER],
        assigned_kam_id: userMap[DEMO_USERS.ACCOUNT_MANAGER]
      };
      
      const { error } = await supabase
        .from('projects')
        .insert(projectData);
      
      if (error) {
        console.error(`Error inserting project ${project.name}:`, error);
      }
    }

    // 2. Assign users to project roles
    console.log('👥 Assigning project roles...');
    const projectRoles = [
      // Halifax Waterfront - Most users have access
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.PROJECT_OWNER], role: 'project_owner', can_view_financials: true },
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.PROJECT_MANAGER], role: 'project_manager', can_view_financials: true },
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.PROJECT_CONTRIBUTOR], role: 'project_contributor' },
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.PROJECT_MEMBER], role: 'project_member' },
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.VIEWER], role: 'viewer' },
      
      // Dartmouth Crossing
      { project_id: 'proj-lcd-1', user_id: userMap[DEMO_USERS.PROJECT_OWNER], role: 'project_owner', can_view_financials: true },
      { project_id: 'proj-lcd-1', user_id: userMap[DEMO_USERS.ACCOUNT_MANAGER], role: 'account_manager', can_view_financials: true },
      { project_id: 'proj-lcd-1', user_id: userMap[DEMO_USERS.PROJECT_MEMBER], role: 'project_member' },
      
      // Bedford West  
      { project_id: 'proj-lcd-3', user_id: userMap[DEMO_USERS.PROJECT_MANAGER], role: 'project_manager', can_view_financials: true },
      { project_id: 'proj-lcd-3', user_id: userMap[DEMO_USERS.VIEWER], role: 'viewer' },
      
      // System admin has access to all
      { project_id: 'proj-lcd-1', user_id: userMap[DEMO_USERS.SYSADMIN], role: 'system_admin', can_view_financials: true },
      { project_id: 'proj-lcd-2', user_id: userMap[DEMO_USERS.SYSADMIN], role: 'system_admin', can_view_financials: true },
      { project_id: 'proj-lcd-3', user_id: userMap[DEMO_USERS.SYSADMIN], role: 'system_admin', can_view_financials: true }
    ];

    for (const role of projectRoles) {
      const { error } = await supabase
        .from('project_roles')
        .insert(role);
      
      if (error) {
        console.error('Error inserting project role:', error);
      }
    }

    // 3. Insert work orders
    console.log('🔧 Creating work orders...');
    for (const wo of WORK_ORDERS) {
      const { error } = await supabase
        .from('work_orders')
        .insert(wo);
      
      if (error) {
        console.error(`Error inserting work order ${wo.maximo_wo_id}:`, error);
      }
    }

    // 4. Insert tasks with assignments
    console.log('✅ Creating tasks...');
    const tasksWithAssignments = TASKS.map((task, index) => ({
      ...task,
      created_by: userMap[DEMO_USERS.PROJECT_MANAGER],
      assigned_to: index % 2 === 0 
        ? userMap[DEMO_USERS.PROJECT_CONTRIBUTOR]
        : userMap[DEMO_USERS.PROJECT_MEMBER],
      completed_at: task.status === 'complete' ? new Date().toISOString() : null
    }));

    for (const task of tasksWithAssignments) {
      const { error } = await supabase
        .from('tasks')
        .insert(task);
      
      if (error) {
        console.error(`Error inserting task ${task.title}:`, error);
      }
    }

    // 5. Insert documents
    console.log('📄 Uploading documents...');
    const documentsWithUploaders = DOCUMENTS.map((doc, index) => ({
      ...doc,
      uploaded_by: index % 3 === 0 
        ? userMap[DEMO_USERS.PROJECT_CONTRIBUTOR]
        : index % 3 === 1
        ? userMap[DEMO_USERS.PROJECT_MANAGER]
        : userMap[DEMO_USERS.PROJECT_OWNER]
    }));

    for (const doc of documentsWithUploaders) {
      const { error } = await supabase
        .from('documents')
        .insert(doc);
      
      if (error) {
        console.error(`Error inserting document ${doc.file_name}:`, error);
      }
    }

    // 6. Insert messages
    console.log('💬 Creating messages...');
    const messagesWithSenders = MESSAGES.map((msg, index) => ({
      ...msg,
      sender_id: index % 4 === 0
        ? userMap[DEMO_USERS.PROJECT_MANAGER]
        : index % 4 === 1
        ? userMap[DEMO_USERS.PROJECT_OWNER]
        : index % 4 === 2
        ? userMap[DEMO_USERS.PROJECT_CONTRIBUTOR]
        : userMap[DEMO_USERS.ACCOUNT_MANAGER]
    }));

    for (const msg of messagesWithSenders) {
      const { error } = await supabase
        .from('messages')
        .insert(msg);
      
      if (error) {
        console.error('Error inserting message:', error);
      }
    }

    // 7. Insert audit logs
    console.log('📝 Creating audit logs...');
    const auditLogsWithUsers = AUDIT_LOGS.map((log, index) => ({
      ...log,
      user_id: Object.values(userMap)[index % Object.values(userMap).length],
      project_id: log.entity_type === 'project' || Math.random() > 0.5 
        ? NS_PROJECTS[index % NS_PROJECTS.length].id 
        : null,
      ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
      user_agent: 'Mozilla/5.0 NSP Portal/1.0'
    }));

    for (const log of auditLogsWithUsers) {
      const { error } = await supabase
        .from('audit_log')
        .insert(log);
      
      if (error) {
        console.error('Error inserting audit log:', error);
      }
    }

    // 8. Create some sample notifications
    console.log('🔔 Creating notifications...');
    const notifications = [
      {
        user_id: userMap[DEMO_USERS.PROJECT_MANAGER],
        project_id: 'proj-lcd-2',
        type: 'task_assigned' as const,
        title: 'New task assigned',
        body: 'You have been assigned to "Complete electrical room inspection"',
        is_read: true
      },
      {
        user_id: userMap[DEMO_USERS.PROJECT_OWNER],
        project_id: 'proj-lcd-2',
        type: 'phase_changed' as const,
        title: 'Project phase updated',
        body: 'Halifax Waterfront Residences moved to Construction phase',
        is_read: false
      },
      {
        user_id: userMap[DEMO_USERS.PROJECT_CONTRIBUTOR],
        project_id: 'proj-lcd-1',
        type: 'doc_uploaded' as const,
        title: 'New document uploaded',
        body: 'Load_Calculation_Dartmouth_Crossing.xlsx has been uploaded',
        is_read: false
      }
    ];

    for (const notif of notifications) {
      const { error } = await supabase
        .from('notifications')
        .insert(notif);
      
      if (error) {
        console.error('Error inserting notification:', error);
      }
    }

    // 9. Add some feedback entries
    console.log('⭐ Creating feedback...');
    const feedback = [
      {
        project_id: 'proj-lcd-3',
        user_id: userMap[DEMO_USERS.PROJECT_OWNER],
        rating: 5,
        comment: 'Excellent support throughout the project. Very responsive team.',
        category: 'general' as const,
        is_resolved: true,
        resolved_by: userMap[DEMO_USERS.SYSADMIN],
        resolved_at: new Date().toISOString()
      },
      {
        project_id: 'proj-lcd-2',
        user_id: userMap[DEMO_USERS.PROJECT_MEMBER],
        rating: 4,
        comment: 'Document upload process could be streamlined.',
        category: 'document' as const,
        is_resolved: false
      }
    ];

    for (const fb of feedback) {
      const { error } = await supabase
        .from('feedback')
        .insert(fb);
      
      if (error) {
        console.error('Error inserting feedback:', error);
      }
    }

    console.log('✅ Seed data successfully inserted!');
    console.log('📊 Summary:');
    console.log(`   - ${NS_PROJECTS.length} projects`);
    console.log(`   - ${projectRoles.length} project role assignments`);
    console.log(`   - ${WORK_ORDERS.length} work orders`);
    console.log(`   - ${TASKS.length} tasks`);
    console.log(`   - ${DOCUMENTS.length} documents`);
    console.log(`   - ${MESSAGES.length} messages`);
    console.log(`   - ${AUDIT_LOGS.length} audit log entries`);
    console.log(`   - ${notifications.length} notifications`);
    console.log(`   - ${feedback.length} feedback entries`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Export for use in development
export default seedDemoData;