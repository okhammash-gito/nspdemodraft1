import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  FileText,
  Clipboard,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Download,
  Upload,
  Edit3,
  ChevronRight,
  Building,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  Shield,
  CheckSquare,
  Square,
  Filter,
  X,
  Paperclip,
  History,
  AlertTriangle,
  Activity,
  Zap,
  ArrowDown,
  Settings,
  CreditCard,
  Receipt,
  TrendingUp,
  TrendingDown,
  Calculator,
  Eye,
  EyeOff,
  ChevronUp,
  AlertCircle,
  Info,
  FileDown,
} from 'lucide-react';
import {
  NspCard,
  NspButton,
  NspBadge,
  NspStatusPill,
  ProjectPhase,
  PHASE_CONFIG,
} from '@/components/ui/nsp-components';
import { AppShell } from '@/components/layout/AppShell';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ReportExporter } from '@/lib/reportExporter';
import { cn } from '@/lib/utils';

interface ProjectDetails {
  id: string;
  project_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  building_developer_name: string;
  municipality: string;
  start_date: string;
  target_completion_date: string;
  estimated_value: number;
  estimated_load: number;
  description: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  civic_address: string;
  pm_id: string | null;
  pm_name: string | null;
  kam_id: string | null;
  kam_name: string | null;
}

interface Task {
  id: string;
  title: string;
  description: string;
  assigned_to: string | null;
  assignee_name: string | null;
  status: 'pending' | 'in_progress' | 'complete' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'critical';
  due_date: string;
  trigger_type: 'manual' | 'doc_upload' | 'status_change';
  created_by: string;
  created_at: string;
  completed_at: string | null;
  dependency_task_id: string | null;
}

interface Document {
  id: string;
  file_name: string;
  document_type: 'plans' | 'permits' | 'certificates' | 'quotes' | 'reports' | 'other';
  uploaded_by_id: string;
  uploaded_by_name: string;
  uploaded_at: string;
  version: number;
  is_archived: boolean;
  file_size: number;
  file_url: string;
}

interface WorkOrder {
  id: string;
  wo_number: string;
  description: string;
  status: 'open' | 'in_progress' | 'complete' | 'cancelled';
  assigned_team: string;
  estimated_cost: number;
  actual_cost: number;
  created_at: string;
  completed_at: string | null;
}

interface TeamMember {
  id: string;
  full_name: string;
  email: string;
  role: string;
  real_role_description: string;
  user_type: 'internal' | 'external';
  has_financial_access: boolean;
}

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  created_at: string;
  is_internal: boolean;
}

interface TimelineEvent {
  id: string;
  event_type: string;
  description: string;
  created_at: string;
  created_by_name: string;
}

interface Quote {
  id: string;
  description: string;
  quoted_amount: number;
  status: 'pending' | 'approved' | 'rejected';
  document_name: string;
  submitted_date: string;
  responded_date?: string;
}

interface Invoice {
  id: string;
  invoice_number: string;
  description: string;
  amount: number;
  issued_date: string;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
  paid_date?: string;
}

interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_date: string;
  payment_method: 'credit_card' | 'bank_transfer' | 'cheque';
  reference: string;
}

interface PhaseGateItem {
  id: string;
  description: string;
  required: boolean;
  status: 'complete' | 'incomplete' | 'not_applicable';
  details?: string;
}

interface PhaseGate {
  currentPhase: string;
  nextPhase: string;
  items: PhaseGateItem[];
}

// Phase Gate Configuration
const PHASE_GATES: Record<string, PhaseGate> = {
  initiation: {
    currentPhase: 'initiation',
    nextPhase: 'service_plan',
    items: [
      {
        id: 'intake_form',
        description: 'Intake form reviewed and approved',
        required: true,
        status: 'complete',
        details: 'Project intake form has been submitted and approved by NSP team'
      },
      {
        id: 'project_owner',
        description: 'Project Owner confirmed',
        required: true,
        status: 'complete',
        details: 'Legal project owner has been identified and verified'
      },
      {
        id: 'initial_team',
        description: 'Initial team assigned',
        required: true,
        status: 'complete',
        details: 'Project Manager and Key Account Manager have been assigned'
      },
      {
        id: 'site_address',
        description: 'Site address validated',
        required: true,
        status: 'complete',
        details: 'Physical site location has been confirmed and validated'
      },
      {
        id: 'load_estimate',
        description: 'Power load estimate provided',
        required: true,
        status: 'complete',
        details: 'Initial power load requirements have been estimated and documented'
      }
    ]
  },
  service_plan: {
    currentPhase: 'service_plan',
    nextPhase: 'design_scoping',
    items: [
      {
        id: 'service_plan_complete',
        description: 'Service plan development completed',
        required: true,
        status: 'incomplete',
        details: 'Detailed service plan including connection method and requirements'
      },
      {
        id: 'load_study',
        description: 'Load study completed if required',
        required: false,
        status: 'not_applicable',
        details: 'Engineering load study completed for large installations'
      },
      {
        id: 'customer_approval',
        description: 'Customer approval of service plan',
        required: true,
        status: 'incomplete',
        details: 'Customer has reviewed and approved the proposed service plan'
      },
      {
        id: 'cost_estimate',
        description: 'Cost estimate provided to customer',
        required: true,
        status: 'incomplete',
        details: 'Detailed cost breakdown has been provided and accepted'
      }
    ]
  },
  design_scoping: {
    currentPhase: 'design_scoping',
    nextPhase: 'prep_construction',
    items: [
      {
        id: 'design_complete',
        description: 'Engineering design completed',
        required: true,
        status: 'incomplete',
        details: 'Detailed engineering drawings and specifications completed'
      },
      {
        id: 'permits_obtained',
        description: 'All required permits obtained',
        required: true,
        status: 'incomplete',
        details: 'Municipal permits, ROW permits, and other required approvals'
      },
      {
        id: 'materials_ordered',
        description: 'Materials ordered and delivery scheduled',
        required: true,
        status: 'incomplete',
        details: 'All required materials have been ordered with confirmed delivery dates'
      },
      {
        id: 'contractor_selected',
        description: 'Construction contractor selected',
        required: true,
        status: 'incomplete',
        details: 'Qualified contractor has been selected and contracted'
      }
    ]
  },
  prep_construction: {
    currentPhase: 'prep_construction',
    nextPhase: 'construction',
    items: [
      {
        id: 'site_prepared',
        description: 'Site preparation completed',
        required: true,
        status: 'incomplete',
        details: 'Site has been cleared and prepared for construction activities'
      },
      {
        id: 'materials_delivered',
        description: 'Materials delivered to site',
        required: true,
        status: 'incomplete',
        details: 'All required materials have been delivered and inspected'
      },
      {
        id: 'safety_plan',
        description: 'Safety plan approved',
        required: true,
        status: 'incomplete',
        details: 'Construction safety plan has been reviewed and approved'
      },
      {
        id: 'schedule_confirmed',
        description: 'Construction schedule confirmed',
        required: true,
        status: 'incomplete',
        details: 'Detailed construction schedule has been finalized with all parties'
      }
    ]
  },
  construction: {
    currentPhase: 'construction',
    nextPhase: 'final_billing',
    items: [
      {
        id: 'construction_complete',
        description: 'All construction work completed',
        required: true,
        status: 'incomplete',
        details: 'All physical construction activities have been completed'
      },
      {
        id: 'inspections_passed',
        description: 'All inspections passed',
        required: true,
        status: 'incomplete',
        details: 'Municipal inspections and NSP inspections have all passed'
      },
      {
        id: 'testing_complete',
        description: 'System testing completed',
        required: true,
        status: 'incomplete',
        details: 'All electrical systems have been tested and commissioned'
      },
      {
        id: 'customer_walkthrough',
        description: 'Customer final walkthrough completed',
        required: true,
        status: 'incomplete',
        details: 'Customer has completed final walkthrough and sign-off'
      },
      {
        id: 'as_builts',
        description: 'As-built drawings provided',
        required: true,
        status: 'incomplete',
        details: 'Final as-built drawings have been completed and provided'
      }
    ]
  }
};

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activeTab, setActiveTab] = useState('tasks');
  
  // Modal states
  const [editDateOpen, setEditDateOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [uploadDocOpen, setUploadDocOpen] = useState(false);
  const [docHistoryOpen, setDocHistoryOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  
  // Form states
  const [newStartDate, setNewStartDate] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigned_to: '',
    due_date: '',
    priority: 'medium',
    dependency_task_id: '',
    trigger_type: 'manual',
  });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('other');
  const [newMessage, setNewMessage] = useState('');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    amount: 0
  });
  const [phaseGateModalOpen, setPhaseGateModalOpen] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [isAdvancingPhase, setIsAdvancingPhase] = useState(false);

  // Permissions
  const [isPM, setIsPM] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [canViewFinancials, setCanViewFinancials] = useState(false);
  const [isViewer, setIsViewer] = useState(false);

  useEffect(() => {
    loadProjectDetails();
  }, [id]);

  const loadProjectDetails = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      // Get user profile and check permissions
      const { data: userProfile } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      setCurrentUser(userProfile);
      
      // Check permissions
      const pm = userProfile?.portal_role === 'project_manager';
      const viewer = userProfile?.portal_role === 'viewer';
      setIsPM(pm);
      setIsViewer(viewer);
      setCanEdit(!viewer);
      
      // Check financial access
      const { data: roleData } = await supabase
        .from('project_roles')
        .select('has_financial_access')
        .eq('project_id', id)
        .eq('user_id', session.user.id)
        .single();
      
      setCanViewFinancials(roleData?.has_financial_access || userProfile?.user_type === 'internal' || pm);

      // Load project details
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select(`
          *,
          project_manager:assigned_pm_id(full_name),
          key_account_manager:assigned_kam_id(full_name)
        `)
        .eq('id', id)
        .single();

      if (projectError) throw projectError;

      const projectDetails: ProjectDetails = {
        ...projectData,
        pm_name: projectData.project_manager?.full_name || null,
        kam_name: projectData.key_account_manager?.full_name || null,
        pm_id: projectData.assigned_pm_id,
        kam_id: projectData.assigned_kam_id,
      };

      setProject(projectDetails);
      setNewStartDate(projectDetails.start_date);

      // Load all related data in parallel
      await Promise.all([
        loadTasks(),
        loadDocuments(),
        loadWorkOrders(),
        loadTeamMembers(),
        loadMessages(),
        loadTimeline(),
        loadFinancialData(),
      ]);
    } catch (error) {
      console.error('Error loading project:', error);
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        assignee:assigned_to(full_name)
      `)
      .eq('project_id', id)
      .order('due_date', { ascending: true });

    if (!error && data) {
      setTasks(data.map(t => ({
        ...t,
        assignee_name: t.assignee?.full_name || null,
      })));
    }
  };

  const loadDocuments = async () => {
    const { data, error } = await supabase
      .from('documents')
      .select(`
        *,
        uploader:uploaded_by(full_name)
      `)
      .eq('project_id', id)
      .order('uploaded_at', { ascending: false });

    if (!error && data) {
      setDocuments(data.map(d => ({
        ...d,
        uploaded_by_name: d.uploader?.full_name || 'Unknown',
      })));
    }
  };

  const loadWorkOrders = async () => {
    // Mock work orders - in real implementation would integrate with Maximo
    const mockWorkOrders: WorkOrder[] = [
      {
        id: '1',
        wo_number: 'WO-2024-001',
        description: 'Install primary transformer',
        status: 'in_progress',
        assigned_team: 'Electrical Team A',
        estimated_cost: 45000,
        actual_cost: 0,
        created_at: new Date().toISOString(),
        completed_at: null,
      },
      {
        id: '2',
        wo_number: 'WO-2024-002',
        description: 'Underground cable installation',
        status: 'open',
        assigned_team: 'Cable Team B',
        estimated_cost: 32000,
        actual_cost: 0,
        created_at: new Date().toISOString(),
        completed_at: null,
      },
    ];
    setWorkOrders(mockWorkOrders);
  };

  const loadTeamMembers = async () => {
    const { data, error } = await supabase
      .from('project_roles')
      .select(`
        *,
        user:user_id(
          id,
          full_name,
          email,
          user_type
        )
      `)
      .eq('project_id', id);

    if (!error && data) {
      setTeamMembers(data.map(member => ({
        id: member.user.id,
        full_name: member.user.full_name,
        email: member.user.email,
        role: member.role,
        real_role_description: member.real_role_description,
        user_type: member.user.user_type,
        has_financial_access: member.has_financial_access,
      })));
    }
  };

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from('project_messages')
      .select(`
        *,
        sender:sender_id(full_name)
      `)
      .eq('project_id', id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && data) {
      setMessages(data.map(m => ({
        ...m,
        sender_name: m.sender?.full_name || 'Unknown',
      })));
    }
  };

  const loadTimeline = async () => {
    const { data, error } = await supabase
      .from('audit_log')
      .select(`
        *,
        user:user_id(full_name)
      `)
      .eq('project_id', id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setTimeline(data.map(event => ({
        id: event.id,
        event_type: event.action,
        description: event.details,
        created_at: event.created_at,
        created_by_name: event.user?.full_name || 'System',
      })));
    }
  };

  const loadFinancialData = async () => {
    // Mock financial data - in real implementation would load from database
    const mockQuotes: Quote[] = [
      {
        id: '1',
        description: 'Primary transformer installation',
        quoted_amount: 45000,
        status: 'approved',
        document_name: 'transformer_quote_2024.pdf',
        submitted_date: '2024-01-15',
        responded_date: '2024-01-18'
      },
      {
        id: '2', 
        description: 'Underground cable installation',
        quoted_amount: 32000,
        status: 'pending',
        document_name: 'cable_quote_2024.pdf',
        submitted_date: '2024-01-20'
      },
      {
        id: '3',
        description: 'Service panel upgrade',
        quoted_amount: 8500,
        status: 'rejected',
        document_name: 'panel_quote_2024.pdf',
        submitted_date: '2024-01-10',
        responded_date: '2024-01-12'
      }
    ];

    const mockInvoices: Invoice[] = [
      {
        id: '1',
        invoice_number: 'INV-2024-001',
        description: 'Site assessment and planning',
        amount: 5000,
        issued_date: '2024-01-01',
        due_date: '2024-01-31',
        status: 'paid',
        paid_date: '2024-01-25'
      },
      {
        id: '2',
        invoice_number: 'INV-2024-002',
        description: 'Material procurement - Phase 1',
        amount: 25000,
        issued_date: '2024-02-01',
        due_date: '2024-03-01',
        status: 'pending'
      },
      {
        id: '3',
        invoice_number: 'INV-2024-003',
        description: 'Installation services',
        amount: 45000,
        issued_date: '2024-02-15',
        due_date: '2024-03-15',
        status: 'overdue'
      }
    ];

    const mockPayments: Payment[] = [
      {
        id: '1',
        invoice_id: '1',
        amount: 5000,
        payment_date: '2024-01-25',
        payment_method: 'bank_transfer',
        reference: 'TXN-20240125-001'
      }
    ];

    setQuotes(mockQuotes);
    setInvoices(mockInvoices);
    setPayments(mockPayments);
  };

  // Export handlers
  const handleExportPDF = async () => {
    if (!project) return;
    
    try {
      setExportLoading(true);
      await ReportExporter.generateProjectReport(project.id);
      toast.success('Project report exported successfully');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export project report');
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportExcel = async () => {
    if (!project) return;
    
    try {
      setExportLoading(true);
      await ReportExporter.exportProjectData(project.id);
      toast.success('Project data exported successfully');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('Failed to export project data');
    } finally {
      setExportLoading(false);
    }
  };

  const handleEditStartDate = async () => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ start_date: newStartDate })
        .eq('id', id);

      if (error) throw error;

      toast.success('Start date updated successfully');
      setEditDateOpen(false);
      loadProjectDetails();
    } catch (error) {
      toast.error('Failed to update start date');
    }
  };

  const handleCreateTask = async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          project_id: id,
          title: newTask.title,
          description: newTask.description,
          assigned_to: newTask.assigned_to || null,
          due_date: newTask.due_date,
          priority: newTask.priority,
          dependency_task_id: newTask.dependency_task_id || null,
          trigger_type: newTask.trigger_type,
          status: 'pending',
          created_by: currentUser?.id,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Task created successfully');
      setCreateTaskOpen(false);
      setNewTask({
        title: '',
        description: '',
        assigned_to: '',
        due_date: '',
        priority: 'medium',
        dependency_task_id: '',
        trigger_type: 'manual',
      });
      loadTasks();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const handleTaskToggle = async (taskId: string, currentStatus: string) => {
    if (isViewer) return;

    // Get the task to check if it's blocked
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Prevent completion of blocked tasks
    if (task.status === 'blocked' && currentStatus !== 'complete') {
      toast.error('This task is blocked and cannot be completed until the blocking task is finished');
      return;
    }

    const newStatus = currentStatus === 'complete' ? 'pending' : 'complete';
    
    try {
      // Update the main task
      const { error } = await supabase
        .from('tasks')
        .update({ 
          status: newStatus,
          completed_at: newStatus === 'complete' ? new Date().toISOString() : null,
        })
        .eq('id', taskId);

      if (error) throw error;

      // If task is being completed, check for dependent tasks to unblock
      if (newStatus === 'complete') {
        // Find tasks that are blocked by this task
        const { data: dependentTasks, error: depsError } = await supabase
          .from('tasks')
          .select('id, title, status')
          .eq('project_id', id)
          .eq('dependency_task_id', taskId)
          .eq('status', 'blocked');

        if (!depsError && dependentTasks && dependentTasks.length > 0) {
          // Update dependent tasks from blocked to in_progress
          const { error: unblockError } = await supabase
            .from('tasks')
            .update({ status: 'in_progress' })
            .eq('dependency_task_id', taskId)
            .eq('status', 'blocked');

          if (unblockError) {
            console.error('Error unblocking dependent tasks:', unblockError);
          } else {
            toast.success(`Task completed! ${dependentTasks.length} dependent task(s) unblocked`);
          }
        } else {
          toast.success(`Task marked as ${newStatus}`);
        }
      } else {
        toast.success(`Task marked as ${newStatus}`);
      }

      loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const handleDocumentUpload = async () => {
    if (!uploadFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      // In a real implementation, upload to storage
      // For now, create a document record
      const { data, error } = await supabase
        .from('documents')
        .insert({
          project_id: id,
          file_name: uploadFile.name,
          document_type: documentType,
          uploaded_by: currentUser?.id,
          file_size: uploadFile.size,
          file_url: '#', // Would be actual URL from storage
          version: 1,
          is_archived: false,
        })
        .select()
        .single();

      if (error) throw error;

      // Check if this upload triggers any tasks
      const triggeredTasks = await checkDocumentTriggers(documentType);
      if (triggeredTasks.length > 0) {
        toast.info(`This upload has triggered ${triggeredTasks.length} task(s)`);
      }

      toast.success('Document uploaded successfully');
      setUploadDocOpen(false);
      setUploadFile(null);
      setDocumentType('other');
      loadDocuments();
    } catch (error) {
      toast.error('Failed to upload document');
    }
  };

  const checkDocumentTriggers = async (docType: string) => {
    // Check for tasks that should be triggered by this document type
    // In real implementation, this would check trigger rules
    return [];
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const { error } = await supabase
        .from('project_messages')
        .insert({
          project_id: id,
          sender_id: currentUser?.id,
          content: newMessage,
          is_internal: currentUser?.user_type === 'internal',
        });

      if (error) throw error;

      setNewMessage('');
      loadMessages();
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handlePayment = async () => {
    try {
      // Mock payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      setPaymentSuccess(true);
      toast.success('Payment processed successfully!');
      
      // Refresh financial data
      loadFinancialData();
      
      setTimeout(() => {
        setPaymentModalOpen(false);
        setPaymentSuccess(false);
        setPaymentForm({
          cardNumber: '',
          expiryDate: '',
          cvv: '',
          cardholderName: '',
          billingAddress: '',
          amount: 0
        });
      }, 2000);
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    }
  };

  const getFinancialSummary = () => {
    const totalEstimated = project?.estimated_value || 0;
    const totalQuoted = quotes.filter(q => q.status === 'approved').reduce((sum, q) => sum + q.quoted_amount, 0);
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const balanceOwing = invoices
      .filter(i => i.status !== 'paid')
      .reduce((sum, i) => sum + i.amount, 0);
    
    return {
      totalEstimated,
      totalQuoted, 
      totalPaid,
      balanceOwing
    };
  };

  const getQuoteStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getInvoiceStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'overdue': return 'destructive';
      default: return 'secondary';
    }
  };

  // Phase Gate Functions
  const getCurrentPhaseGate = (): PhaseGate | null => {
    if (!project?.phase) return null;
    return PHASE_GATES[project.phase] || null;
  };

  const canAdvancePhase = (): boolean => {
    const phaseGate = getCurrentPhaseGate();
    if (!phaseGate) return false;
    
    const requiredItems = phaseGate.items.filter(item => item.required);
    return requiredItems.every(item => item.status === 'complete');
  };

  const getMissingRequiredItems = (): PhaseGateItem[] => {
    const phaseGate = getCurrentPhaseGate();
    if (!phaseGate) return [];
    
    return phaseGate.items.filter(item => 
      item.required && item.status !== 'complete'
    );
  };

  const handleAdvancePhase = async () => {
    if (!project || !canAdvancePhase()) return;
    
    try {
      setIsAdvancingPhase(true);
      const phaseGate = getCurrentPhaseGate();
      if (!phaseGate) return;

      const nextPhase = phaseGate.nextPhase;
      
      // Update project phase
      const { error: updateError } = await supabase
        .from('projects')
        .update({ 
          phase: nextPhase,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Create audit log entry
      const { error: auditError } = await supabase
        .from('audit_log')
        .insert({
          project_id: id,
          user_id: currentUser?.id,
          action: 'phase_advanced',
          details: `Project phase advanced from ${PHASE_CONFIG[project.phase]?.name} to ${PHASE_CONFIG[nextPhase]?.name}`,
          created_at: new Date().toISOString()
        });

      if (auditError) {
        console.error('Error creating audit log:', auditError);
      }

      // Generate auto-tasks for new phase
      await generateAutoTasksForPhase(nextPhase);

      // Send notifications to project team
      await sendPhaseAdvancementNotifications(nextPhase);

      toast.success(`Project advanced to ${PHASE_CONFIG[nextPhase]?.name} phase`);
      setPhaseGateModalOpen(false);
      
      // Reload project data
      await loadProjectDetails();
      
    } catch (error) {
      console.error('Error advancing phase:', error);
      toast.error('Failed to advance project phase');
    } finally {
      setIsAdvancingPhase(false);
    }
  };

  const generateAutoTasksForPhase = async (phase: string) => {
    // Auto-task templates for each phase
    const autoTasks: Record<string, Array<{title: string; description: string; priority: string}>> = {
      service_plan: [
        {
          title: 'Conduct site survey',
          description: 'Perform detailed site survey to determine optimal service connection method',
          priority: 'high'
        },
        {
          title: 'Develop service connection plan',
          description: 'Create detailed plan for electrical service connection including equipment specs',
          priority: 'high'
        },
        {
          title: 'Prepare cost estimate',
          description: 'Develop comprehensive cost estimate for customer review and approval',
          priority: 'medium'
        }
      ],
      design_scoping: [
        {
          title: 'Create engineering drawings',
          description: 'Develop detailed engineering drawings and technical specifications',
          priority: 'high'
        },
        {
          title: 'Apply for permits',
          description: 'Submit applications for all required municipal and regulatory permits',
          priority: 'high'
        },
        {
          title: 'Order materials and equipment',
          description: 'Place orders for all required materials and equipment with confirmed delivery dates',
          priority: 'medium'
        }
      ],
      prep_construction: [
        {
          title: 'Schedule construction crew',
          description: 'Coordinate and schedule qualified construction crew for project execution',
          priority: 'high'
        },
        {
          title: 'Conduct pre-construction meeting',
          description: 'Hold kickoff meeting with all stakeholders to review plans and schedule',
          priority: 'medium'
        },
        {
          title: 'Verify material delivery',
          description: 'Confirm all materials and equipment have been delivered to site',
          priority: 'medium'
        }
      ],
      construction: [
        {
          title: 'Monitor construction progress',
          description: 'Daily monitoring and quality control of construction activities',
          priority: 'high'
        },
        {
          title: 'Coordinate inspections',
          description: 'Schedule and coordinate all required municipal and NSP inspections',
          priority: 'high'
        },
        {
          title: 'Maintain safety compliance',
          description: 'Ensure all safety protocols are followed throughout construction',
          priority: 'critical'
        }
      ],
      final_billing: [
        {
          title: 'Prepare final invoicing',
          description: 'Generate and submit final project invoicing to customer',
          priority: 'high'
        },
        {
          title: 'Complete project documentation',
          description: 'Finalize all project documentation including as-built drawings',
          priority: 'medium'
        },
        {
          title: 'Conduct project review',
          description: 'Internal project review and lessons learned documentation',
          priority: 'low'
        }
      ]
    };

    const tasksForPhase = autoTasks[phase] || [];
    
    for (const taskTemplate of tasksForPhase) {
      try {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14); // 2 weeks from now

        await supabase
          .from('tasks')
          .insert({
            project_id: id,
            title: taskTemplate.title,
            description: taskTemplate.description,
            priority: taskTemplate.priority,
            due_date: dueDate.toISOString().split('T')[0],
            status: 'pending',
            trigger_type: 'status_change',
            created_by: currentUser?.id
          });
      } catch (error) {
        console.error('Error creating auto-task:', error);
      }
    }
  };

  const sendPhaseAdvancementNotifications = async (newPhase: string) => {
    try {
      // In a real implementation, this would send notifications via email/SMS
      // For now, we'll create a project message to notify team members
      
      const phaseName = PHASE_CONFIG[newPhase]?.name || newPhase;
      const message = `Project has been advanced to ${phaseName} phase. New tasks have been automatically generated for this phase.`;
      
      await supabase
        .from('project_messages')
        .insert({
          project_id: id,
          sender_id: currentUser?.id,
          content: message,
          is_internal: true
        });
        
      console.log('Phase advancement notification sent');
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  };

  const getPhaseProgress = () => {
    if (!project) return 0;
    const phases: ProjectPhase[] = ['initiation', 'service_plan', 'design_scoping', 'prep_construction', 'construction', 'final_billing'];
    const currentIndex = phases.indexOf(project.phase);
    return ((currentIndex + 1) / phases.length) * 100;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getBlockingTask = (taskId: string | null) => {
    if (!taskId) return null;
    return tasks.find(t => t.id === taskId);
  };

  const groupTasksByStatus = () => {
    const outstanding = tasks.filter(t => t.status === 'pending' || t.status === 'blocked');
    const inProgress = tasks.filter(t => t.status === 'in_progress');
    const completed = tasks.filter(t => t.status === 'complete');
    return { outstanding, inProgress, completed };
  };

  const groupDocumentsByType = () => {
    const grouped: Record<string, Document[]> = {};
    documents.forEach(doc => {
      if (!grouped[doc.document_type]) {
        grouped[doc.document_type] = [];
      }
      grouped[doc.document_type].push(doc);
    });
    return grouped;
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
        </div>
      </AppShell>
    );
  }

  if (!project) {
    return (
      <AppShell>
        <div className="text-center py-12">
          <p className="text-nsp-gray-medium">Project not found</p>
        </div>
      </AppShell>
    );
  }

  const { outstanding, inProgress, completed } = groupTasksByStatus();
  const groupedDocs = groupDocumentsByType();
  const phases: ProjectPhase[] = ['initiation', 'service_plan', 'design_scoping', 'prep_construction', 'construction', 'final_billing'];

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Bar */}
        <div className="bg-white border-b border-nsp-gray-light pb-4 mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-nsp-gray-dark">{project.project_name}</h1>
              <span className="text-sm text-nsp-gray-medium font-mono">ID: {project.id.slice(0, 8)}</span>
              <NspBadge variant="secondary" className={PHASE_CONFIG[project.phase]?.color}>
                {PHASE_CONFIG[project.phase]?.name}
              </NspBadge>
              <NspStatusPill status={project.status} />
            </div>
            {isPM && (
              <div className="flex gap-2">
                <Dialog open={editDateOpen} onOpenChange={setEditDateOpen}>
                  <DialogTrigger asChild>
                    <NspButton variant="outline" size="sm" icon={Edit3}>
                      Edit Start Date
                    </NspButton>
                  </DialogTrigger>
                </Dialog>
                
                {/* Export Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <NspButton 
                      variant="outline" 
                      size="sm" 
                      icon={FileDown}
                      disabled={exportLoading}
                    >
                      {exportLoading ? 'Exporting...' : 'Export'}
                    </NspButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={handleExportPDF}>
                      <FileDown className="h-4 w-4 mr-2" />
                      Export as PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleExportExcel}>
                      <FileDown className="h-4 w-4 mr-2" />
                      Export as Excel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                {getCurrentPhaseGate() && (
                  <Dialog open={phaseGateModalOpen} onOpenChange={setPhaseGateModalOpen}>
                    <DialogTrigger asChild>
                      <NspButton 
                        size="sm" 
                        icon={ChevronUp}
                        disabled={project?.phase === 'final_billing'}
                      >
                        Advance Phase
                      </NspButton>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <ChevronUp className="h-5 w-5" />
                          Phase Gate Checklist
                        </DialogTitle>
                      </DialogHeader>
                      {(() => {
                        const phaseGate = getCurrentPhaseGate();
                        if (!phaseGate) return null;
                        
                        const missingItems = getMissingRequiredItems();
                        const canAdvance = canAdvancePhase();
                        
                        return (
                          <div className="space-y-6">
                            <div className="p-4 bg-blue-50 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Info className="h-5 w-5 text-blue-600" />
                                <p className="font-semibold text-blue-900">Phase Transition</p>
                              </div>
                              <p className="text-blue-800">
                                Advancing from <span className="font-semibold">{PHASE_CONFIG[phaseGate.currentPhase]?.name}</span> to{' '}
                                <span className="font-semibold">{PHASE_CONFIG[phaseGate.nextPhase]?.name}</span>
                              </p>
                            </div>

                            <div>
                              <h3 className="font-semibold mb-4">Required Items for Phase Advancement</h3>
                              <div className="space-y-3">
                                {phaseGate.items.map(item => (
                                  <div key={item.id} className="flex items-start gap-3 p-3 border rounded-lg">
                                    <div className="flex-shrink-0 mt-1">
                                      {item.status === 'complete' ? (
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                      ) : item.status === 'not_applicable' ? (
                                        <div className="h-5 w-5 rounded-full bg-gray-300 flex items-center justify-center">
                                          <span className="text-xs text-gray-600">N/A</span>
                                        </div>
                                      ) : (
                                        <div className="h-5 w-5 rounded-full border-2 border-gray-400" />
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-start justify-between">
                                        <div>
                                          <p className={`font-medium ${
                                            item.status === 'complete' ? 'text-green-900' : 
                                            item.status === 'not_applicable' ? 'text-gray-600' : 
                                            'text-gray-900'
                                          }`}>
                                            {item.description}
                                            {item.required && (
                                              <span className="text-red-500 ml-1">*</span>
                                            )}
                                          </p>
                                          {item.details && (
                                            <p className="text-sm text-gray-600 mt-1">{item.details}</p>
                                          )}
                                        </div>
                                        <div className="ml-4">
                                          <NspBadge 
                                            variant={
                                              item.status === 'complete' ? 'success' :
                                              item.status === 'not_applicable' ? 'secondary' :
                                              item.required ? 'destructive' : 'warning'
                                            }
                                            size="sm"
                                          >
                                            {item.status === 'complete' ? 'Complete' :
                                             item.status === 'not_applicable' ? 'N/A' :
                                             'Incomplete'}
                                          </NspBadge>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {!canAdvance && missingItems.length > 0 && (
                              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                                <div className="flex items-start gap-2">
                                  <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                                  <div>
                                    <p className="font-semibold text-orange-900 mb-2">
                                      Cannot advance phase
                                    </p>
                                    <p className="text-orange-800 text-sm mb-2">
                                      The following required items must be completed:
                                    </p>
                                    <ul className="text-sm text-orange-800 space-y-1">
                                      {missingItems.map(item => (
                                        <li key={item.id} className="flex items-center gap-2">
                                          <span className="w-1 h-1 bg-orange-600 rounded-full" />
                                          {item.description}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t">
                              <Button variant="outline" onClick={() => setPhaseGateModalOpen(false)}>
                                Cancel
                              </Button>
                              <NspButton
                                onClick={handleAdvancePhase}
                                disabled={!canAdvance || isAdvancingPhase}
                                icon={isAdvancingPhase ? undefined : ChevronUp}
                              >
                                {isAdvancingPhase ? 'Advancing...' : `Advance to ${PHASE_CONFIG[phaseGate.nextPhase]?.name}`}
                              </NspButton>
                            </div>
                          </div>
                        );
                      })()}
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            )}
          </div>

          <Dialog open={editDateOpen} onOpenChange={setEditDateOpen}>
            <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Project Start Date</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="start_date">Start Date</Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={newStartDate}
                        onChange={(e) => setNewStartDate(e.target.value)}
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setEditDateOpen(false)}>
                        Cancel
                      </Button>
                      <NspButton onClick={handleEditStartDate}>
                        Save Changes
                      </NspButton>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Phase Progress Tracker */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-nsp-gray-dark">Project Progress</span>
              <span className="text-sm text-nsp-gray-medium">{Math.round(getPhaseProgress())}% Complete</span>
            </div>
            <div className="flex items-center gap-1">
              {phases.map((phase, index) => {
                const currentIndex = phases.indexOf(project.phase);
                const isCompleted = index < currentIndex;
                const isCurrent = index === currentIndex;
                const isUpcoming = index > currentIndex;
                
                return (
                  <div key={phase} className="flex-1 flex items-center">
                    <div className="flex-1">
                      <div
                        className={cn(
                          'h-2 rounded-full transition-all',
                          isCompleted && 'bg-green-500',
                          isCurrent && 'bg-nsp-blue',
                          isUpcoming && 'bg-nsp-gray-light'
                        )}
                      />
                      <p className={cn(
                        'text-xs mt-1 text-center',
                        isCurrent ? 'font-semibold text-nsp-blue' : 'text-nsp-gray-medium'
                      )}>
                        {PHASE_CONFIG[phase]?.name}
                      </p>
                    </div>
                    {index < phases.length - 1 && (
                      <ChevronRight className={cn(
                        'h-4 w-4 mx-1',
                        isCompleted ? 'text-green-500' : 'text-nsp-gray-light'
                      )} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Layout */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column - Project Info (30%) */}
          <div className="col-span-3 space-y-4">
            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Project Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-nsp-gray-medium">Developer</p>
                  <p className="font-medium">{project.building_developer_name}</p>
                </div>
                <div>
                  <p className="text-nsp-gray-medium">Location</p>
                  <p className="font-medium">{project.civic_address}</p>
                  <p className="font-medium">{project.municipality}</p>
                </div>
                <div>
                  <p className="text-nsp-gray-medium">Start Date</p>
                  <p className="font-medium">{formatDate(project.start_date)}</p>
                </div>
                <div>
                  <p className="text-nsp-gray-medium">Target Completion</p>
                  <p className="font-medium">{formatDate(project.target_completion_date)}</p>
                </div>
                <div>
                  <p className="text-nsp-gray-medium">Estimated Load</p>
                  <p className="font-medium">{project.estimated_load} kW</p>
                </div>
                {canViewFinancials && (
                  <div>
                    <p className="text-nsp-gray-medium">Estimated Value</p>
                    <p className="font-medium">{formatCurrency(project.estimated_value)}</p>
                  </div>
                )}
              </div>
            </NspCard>

            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Team</h3>
              <div className="space-y-3">
                {project.pm_name && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-nsp-blue rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">PM</span>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">{project.pm_name}</p>
                      <p className="text-nsp-gray-medium">Project Manager</p>
                    </div>
                  </div>
                )}
                {project.kam_name && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">KAM</span>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">{project.kam_name}</p>
                      <p className="text-nsp-gray-medium">Key Account Manager</p>
                    </div>
                  </div>
                )}
                {teamMembers.slice(0, 3).map(member => (
                  <div key={member.id} className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">
                        {member.full_name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">{member.full_name}</p>
                      <p className="text-nsp-gray-medium">{member.real_role_description}</p>
                    </div>
                  </div>
                ))}
                {teamMembers.length > 3 && (
                  <p className="text-sm text-nsp-gray-medium">+{teamMembers.length - 3} more</p>
                )}
              </div>
            </NspCard>

            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Contact</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-nsp-gray-medium" />
                  <span>{project.contact_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-nsp-gray-medium" />
                  <a href={`mailto:${project.contact_email}`} className="text-nsp-blue hover:underline">
                    {project.contact_email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-nsp-gray-medium" />
                  <span>{project.contact_phone}</span>
                </div>
              </div>
            </NspCard>
          </div>

          {/* Center Column - Main Content (50%) */}
          <div className="col-span-7">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className={`grid w-full ${canViewFinancials ? 'grid-cols-6' : 'grid-cols-5'}`}>
                <TabsTrigger value="tasks">
                  Tasks {tasks.filter(t => t.status !== 'complete').length > 0 && (
                    <NspBadge variant="warning" size="sm" className="ml-2">
                      {tasks.filter(t => t.status !== 'complete').length}
                    </NspBadge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="workorders">Work Orders</TabsTrigger>
                {canViewFinancials && (
                  <TabsTrigger value="financials">
                    <DollarSign className="h-4 w-4 mr-1" />
                    Financials
                  </TabsTrigger>
                )}
                <TabsTrigger value="messages">Messages</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>

              {/* Tasks Tab */}
              <TabsContent value="tasks" className="space-y-4">
                {isPM && (
                  <div className="flex justify-end gap-2">
                    <NspButton 
                      variant="outline" 
                      size="sm" 
                      onClick={() => navigate(`/projects/${id}/workflow-config`)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Workflow Config
                    </NspButton>
                    <Sheet open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
                      <SheetTrigger asChild>
                        <NspButton icon={Plus} size="sm">
                          Create Task
                        </NspButton>
                      </SheetTrigger>
                      <SheetContent>
                        <SheetHeader>
                          <SheetTitle>Create New Task</SheetTitle>
                        </SheetHeader>
                        <div className="space-y-4 mt-6">
                          <div>
                            <Label htmlFor="task_title">Title *</Label>
                            <Input
                              id="task_title"
                              value={newTask.title}
                              onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="task_description">Description</Label>
                            <Textarea
                              id="task_description"
                              value={newTask.description}
                              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                              rows={3}
                            />
                          </div>
                          <div>
                            <Label htmlFor="task_assignee">Assign To</Label>
                            <Select value={newTask.assigned_to} onValueChange={(value) => setNewTask({...newTask, assigned_to: value})}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select team member" />
                              </SelectTrigger>
                              <SelectContent>
                                {teamMembers.map(member => (
                                  <SelectItem key={member.id} value={member.id}>
                                    {member.full_name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="task_due_date">Due Date *</Label>
                            <Input
                              id="task_due_date"
                              type="date"
                              value={newTask.due_date}
                              onChange={(e) => setNewTask({...newTask, due_date: e.target.value})}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="task_priority">Priority</Label>
                            <Select value={newTask.priority} onValueChange={(value) => setNewTask({...newTask, priority: value})}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="critical">Critical</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="task_dependency">Blocked By (Optional)</Label>
                            <Select value={newTask.dependency_task_id} onValueChange={(value) => setNewTask({...newTask, dependency_task_id: value})}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select dependency" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">None</SelectItem>
                                {tasks.filter(t => t.status !== 'complete').map(task => (
                                  <SelectItem key={task.id} value={task.id}>
                                    {task.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="task_trigger">Trigger Type</Label>
                            <Select value={newTask.trigger_type} onValueChange={(value) => setNewTask({...newTask, trigger_type: value})}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="manual">Manual</SelectItem>
                                <SelectItem value="doc_upload">Document Upload</SelectItem>
                                <SelectItem value="status_change">Status Change</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setCreateTaskOpen(false)}>
                              Cancel
                            </Button>
                            <NspButton onClick={handleCreateTask}>
                              Create Task
                            </NspButton>
                          </div>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                )}

                {/* Outstanding Tasks */}
                <div>
                  <h3 className="text-md font-semibold text-nsp-gray-dark mb-3 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-orange-600" />
                    Outstanding ({outstanding.length})
                  </h3>
                  <div className="space-y-2">
                    {outstanding.map(task => (
                      <NspCard key={task.id} className="p-3">
                        <div className="flex items-start gap-3">
                          {task.assigned_to === currentUser?.id && !isViewer && (
                            <Checkbox
                              checked={false}
                              onCheckedChange={() => handleTaskToggle(task.id, task.status)}
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{task.title}</p>
                              <NspBadge variant="warning" size="sm" className={getPriorityColor(task.priority)}>
                                {task.priority}
                              </NspBadge>
                              {task.status === 'blocked' && (
                                <NspBadge variant="destructive" size="sm">
                                  Blocked
                                </NspBadge>
                              )}
                              {task.dependency_task_id && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                  <ArrowDown className="h-3 w-3" />
                                  <span>
                                    Depends on: {getBlockingTask(task.dependency_task_id)?.title || 'Unknown task'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <p className="text-sm text-nsp-gray-medium mt-1">{task.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-nsp-gray-medium">
                              {task.assignee_name && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {task.assignee_name}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Due: {formatDate(task.due_date)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </NspCard>
                    ))}
                    {outstanding.length === 0 && (
                      <p className="text-sm text-nsp-gray-medium">No outstanding tasks</p>
                    )}
                  </div>
                </div>

                {/* In Progress Tasks */}
                <div>
                  <h3 className="text-md font-semibold text-nsp-gray-dark mb-3 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    In Progress ({inProgress.length})
                  </h3>
                  <div className="space-y-2">
                    {inProgress.map(task => (
                      <NspCard key={task.id} className="p-3">
                        <div className="flex items-start gap-3">
                          {task.assigned_to === currentUser?.id && !isViewer && (
                            <Checkbox
                              checked={false}
                              onCheckedChange={() => handleTaskToggle(task.id, task.status)}
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium">{task.title}</p>
                              {task.dependency_task_id && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                  <ArrowDown className="h-3 w-3" />
                                  <span>
                                    Depends on: {getBlockingTask(task.dependency_task_id)?.title || 'Unknown task'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <p className="text-sm text-nsp-gray-medium mt-1">{task.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-nsp-gray-medium">
                              {task.assignee_name && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {task.assignee_name}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Due: {formatDate(task.due_date)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </NspCard>
                    ))}
                    {inProgress.length === 0 && (
                      <p className="text-sm text-nsp-gray-medium">No tasks in progress</p>
                    )}
                  </div>
                </div>

                {/* Completed Tasks */}
                <div>
                  <h3 className="text-md font-semibold text-nsp-gray-dark mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Completed ({completed.length})
                  </h3>
                  <div className="space-y-2">
                    {completed.map(task => (
                      <NspCard key={task.id} className="p-3 opacity-60">
                        <div className="flex items-start gap-3">
                          {task.assigned_to === currentUser?.id && !isViewer && (
                            <Checkbox
                              checked={true}
                              onCheckedChange={() => handleTaskToggle(task.id, task.status)}
                            />
                          )}
                          <div className="flex-1">
                            <p className="font-medium line-through">{task.title}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-nsp-gray-medium">
                              {task.assignee_name && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {task.assignee_name}
                                </span>
                              )}
                              {task.completed_at && (
                                <span className="flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3" />
                                  Completed: {formatDate(task.completed_at)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </NspCard>
                    ))}
                    {completed.length === 0 && (
                      <p className="text-sm text-nsp-gray-medium">No completed tasks</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent value="documents" className="space-y-4">
                {!isViewer && (
                  <div className="flex justify-end">
                    <Dialog open={uploadDocOpen} onOpenChange={setUploadDocOpen}>
                      <DialogTrigger asChild>
                        <NspButton icon={Upload} size="sm">
                          Upload Document
                        </NspButton>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Upload Document</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="doc_type">Document Type</Label>
                            <Select value={documentType} onValueChange={setDocumentType}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="plans">Plans</SelectItem>
                                <SelectItem value="permits">Permits</SelectItem>
                                <SelectItem value="certificates">Certificates</SelectItem>
                                <SelectItem value="quotes">Quotes</SelectItem>
                                <SelectItem value="reports">Reports</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="file">File</Label>
                            <Input
                              id="file"
                              type="file"
                              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                            />
                          </div>
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setUploadDocOpen(false)}>
                              Cancel
                            </Button>
                            <NspButton onClick={handleDocumentUpload}>
                              Upload
                            </NspButton>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}

                {Object.entries(groupedDocs).map(([type, docs]) => (
                  <div key={type}>
                    <h3 className="text-md font-semibold text-nsp-gray-dark mb-3 capitalize">
                      {type} ({docs.length})
                    </h3>
                    <div className="space-y-2">
                      {docs.map(doc => (
                        <NspCard key={doc.id} className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FileText className="h-5 w-5 text-nsp-gray-medium" />
                              <div>
                                <p className="font-medium">{doc.file_name}</p>
                                <p className="text-xs text-nsp-gray-medium">
                                  Uploaded by {doc.uploaded_by_name} on {formatDate(doc.uploaded_at)} • v{doc.version}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedDocument(doc);
                                  setDocHistoryOpen(true);
                                }}
                              >
                                <History className="h-4 w-4" />
                              </Button>
                              <NspButton variant="outline" size="sm" icon={Download}>
                                Download
                              </NspButton>
                            </div>
                          </div>
                        </NspCard>
                      ))}
                    </div>
                  </div>
                ))}

                {documents.length === 0 && (
                  <p className="text-sm text-nsp-gray-medium text-center py-8">No documents uploaded yet</p>
                )}
              </TabsContent>

              {/* Work Orders Tab */}
              <TabsContent value="workorders" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-md font-semibold text-nsp-gray-dark">Maximo Work Orders</h3>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="complete">Complete</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <NspCard>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">WO ID</th>
                        <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Description</th>
                        <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Status</th>
                        <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Assigned Team</th>
                        {canViewFinancials && (
                          <>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Est. Cost</th>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Actual Cost</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {workOrders.map(wo => (
                        <tr key={wo.id} className="border-b">
                          <td className="py-2 text-sm font-mono">{wo.wo_number}</td>
                          <td className="py-2 text-sm">{wo.description}</td>
                          <td className="py-2 text-sm">
                            <NspBadge variant={wo.status === 'complete' ? 'success' : wo.status === 'in_progress' ? 'default' : 'secondary'}>
                              {wo.status.replace('_', ' ')}
                            </NspBadge>
                          </td>
                          <td className="py-2 text-sm">{wo.assigned_team}</td>
                          {canViewFinancials && (
                            <>
                              <td className="py-2 text-sm">{formatCurrency(wo.estimated_cost)}</td>
                              <td className="py-2 text-sm">{formatCurrency(wo.actual_cost)}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </NspCard>
              </TabsContent>

              {/* Messages Tab */}
              <TabsContent value="messages" className="space-y-4">
                <NspCard className="h-96 flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.map(msg => (
                      <div key={msg.id} className={cn(
                        'flex',
                        msg.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'
                      )}>
                        <div className={cn(
                          'max-w-xs rounded-lg p-3',
                          msg.sender_id === currentUser?.id ? 'bg-nsp-blue text-white' : 'bg-nsp-gray-lightest'
                        )}>
                          <p className="text-xs font-medium mb-1">{msg.sender_name}</p>
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">{formatDate(msg.created_at)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {!isViewer && (
                    <div className="border-t p-4">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Type a message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <NspButton onClick={handleSendMessage}>
                          Send
                        </NspButton>
                      </div>
                    </div>
                  )}
                </NspCard>
              </TabsContent>

              {/* Financials Tab */}
              {canViewFinancials && (
                <TabsContent value="financials" className="space-y-6">
                  {/* Financial Summary Card */}
                  <NspCard>
                    <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4 flex items-center gap-2">
                      <Calculator className="h-5 w-5" />
                      Financial Summary
                    </h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-nsp-gray-medium">Total Estimated</p>
                        <p className="text-xl font-bold text-blue-600">
                          {formatCurrency(getFinancialSummary().totalEstimated)}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-nsp-gray-medium">Total Quoted</p>
                        <p className="text-xl font-bold text-green-600">
                          {formatCurrency(getFinancialSummary().totalQuoted)}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-nsp-gray-medium">Total Paid</p>
                        <p className="text-xl font-bold text-purple-600">
                          {formatCurrency(getFinancialSummary().totalPaid)}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <p className="text-sm text-nsp-gray-medium">Balance Owing</p>
                        <div className="flex items-center justify-center gap-2">
                          <p className="text-xl font-bold text-orange-600">
                            {formatCurrency(getFinancialSummary().balanceOwing)}
                          </p>
                          {getFinancialSummary().balanceOwing > 0 && currentUser?.portal_role === 'project_owner' && (
                            <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
                              <DialogTrigger asChild>
                                <NspButton 
                                  size="sm" 
                                  className="ml-2"
                                  onClick={() => {
                                    setPaymentForm(prev => ({ ...prev, amount: getFinancialSummary().balanceOwing }));
                                    setPaymentModalOpen(true);
                                  }}
                                >
                                  <CreditCard className="h-4 w-4 mr-1" />
                                  Pay Now
                                </NspButton>
                              </DialogTrigger>
                              <DialogContent className="max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Payment Processing</DialogTitle>
                                </DialogHeader>
                                {!paymentSuccess ? (
                                  <div className="space-y-4">
                                    <div className="p-4 bg-blue-50 rounded-lg">
                                      <p className="font-semibold">Amount Due: {formatCurrency(paymentForm.amount)}</p>
                                      <p className="text-sm text-gray-600">Project: {project?.project_name}</p>
                                    </div>
                                    <div className="space-y-3">
                                      <div>
                                        <Label>Cardholder Name</Label>
                                        <Input 
                                          value={paymentForm.cardholderName}
                                          onChange={(e) => setPaymentForm(prev => ({ ...prev, cardholderName: e.target.value }))}
                                          placeholder="John Doe"
                                        />
                                      </div>
                                      <div>
                                        <Label>Card Number</Label>
                                        <Input 
                                          value={paymentForm.cardNumber}
                                          onChange={(e) => setPaymentForm(prev => ({ ...prev, cardNumber: e.target.value }))}
                                          placeholder="1234 5678 9012 3456"
                                          maxLength={19}
                                        />
                                      </div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <Label>Expiry Date</Label>
                                          <Input 
                                            value={paymentForm.expiryDate}
                                            onChange={(e) => setPaymentForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                                            placeholder="MM/YY"
                                            maxLength={5}
                                          />
                                        </div>
                                        <div>
                                          <Label>CVV</Label>
                                          <Input 
                                            value={paymentForm.cvv}
                                            onChange={(e) => setPaymentForm(prev => ({ ...prev, cvv: e.target.value }))}
                                            placeholder="123"
                                            maxLength={4}
                                          />
                                        </div>
                                      </div>
                                      <div>
                                        <Label>Billing Address</Label>
                                        <Input 
                                          value={paymentForm.billingAddress}
                                          onChange={(e) => setPaymentForm(prev => ({ ...prev, billingAddress: e.target.value }))}
                                          placeholder="123 Main St, City, Province"
                                        />
                                      </div>
                                    </div>
                                    <div className="flex justify-end gap-3">
                                      <Button variant="outline" onClick={() => setPaymentModalOpen(false)}>
                                        Cancel
                                      </Button>
                                      <NspButton onClick={handlePayment}>
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        Process Payment
                                      </NspButton>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center py-8">
                                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-green-600 mb-2">Payment Successful!</h3>
                                    <p className="text-sm text-gray-600">Your payment has been processed successfully.</p>
                                    <p className="text-sm text-gray-600">Reference: TXN-{new Date().getTime()}</p>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </div>
                  </NspCard>

                  {/* Overall Project Estimate */}
                  <NspCard>
                    <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Overall Project Estimate</h3>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-2xl font-bold text-blue-600">{formatCurrency(project?.estimated_value || 0)}</p>
                          <p className="text-sm text-gray-600">Total estimated project value</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Estimated Load: {project?.estimated_load || 0} kW</p>
                          <p className="text-sm text-gray-600">Phase: {PHASE_CONFIG[project?.phase || 'initiation']?.name}</p>
                        </div>
                      </div>
                    </div>
                  </NspCard>

                  {/* Work Orders Breakdown */}
                  <NspCard>
                    <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Work Orders Breakdown</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">WO ID</th>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Description</th>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Quoted Amount</th>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Actual Amount</th>
                            <th className="text-left py-2 text-sm font-medium text-nsp-gray-dark">Payment Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {workOrders.map(wo => {
                            const isCompleted = wo.status === 'complete';
                            const actualAmount = isCompleted ? wo.estimated_cost * 1.1 : wo.actual_cost; // Mock 10% variance
                            const paymentStatus = isCompleted ? 'Paid' : wo.status === 'in_progress' ? 'Pending' : 'Not Started';
                            
                            return (
                              <tr key={wo.id} className="border-b">
                                <td className="py-2 text-sm font-mono">{wo.wo_number}</td>
                                <td className="py-2 text-sm">{wo.description}</td>
                                <td className="py-2 text-sm font-semibold">{formatCurrency(wo.estimated_cost)}</td>
                                <td className="py-2 text-sm font-semibold">
                                  {actualAmount > 0 ? formatCurrency(actualAmount) : '—'}
                                </td>
                                <td className="py-2 text-sm">
                                  <NspBadge variant={paymentStatus === 'Paid' ? 'success' : paymentStatus === 'Pending' ? 'warning' : 'secondary'}>
                                    {paymentStatus}
                                  </NspBadge>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </NspCard>

                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Quotes Section */}
                    <NspCard>
                      <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Quotes
                      </h3>
                      <div className="space-y-3">
                        {quotes.map(quote => (
                          <div key={quote.id} className="p-3 border rounded-lg">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{quote.description}</p>
                                <p className="text-xs text-gray-600 mt-1">{quote.document_name}</p>
                                <p className="text-xs text-gray-600">Submitted: {formatDate(quote.submitted_date)}</p>
                                {quote.responded_date && (
                                  <p className="text-xs text-gray-600">Responded: {formatDate(quote.responded_date)}</p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-sm">{formatCurrency(quote.quoted_amount)}</p>
                                <NspBadge variant={getQuoteStatusColor(quote.status)} size="sm">
                                  {quote.status}
                                </NspBadge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </NspCard>

                    {/* Payments Section */}
                    <NspCard>
                      <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4 flex items-center gap-2">
                        <Receipt className="h-5 w-5" />
                        Invoices & Payments
                      </h3>
                      <div className="space-y-3">
                        {invoices.map(invoice => {
                          const payment = payments.find(p => p.invoice_id === invoice.id);
                          
                          return (
                            <div key={invoice.id} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <p className="font-medium text-sm">{invoice.invoice_number}</p>
                                  <p className="text-xs text-gray-600">{invoice.description}</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-sm">{formatCurrency(invoice.amount)}</p>
                                  <NspBadge variant={getInvoiceStatusColor(invoice.status)} size="sm">
                                    {invoice.status}
                                  </NspBadge>
                                </div>
                              </div>
                              <div className="text-xs text-gray-600 space-y-1">
                                <p>Issued: {formatDate(invoice.issued_date)} • Due: {formatDate(invoice.due_date)}</p>
                                {payment && (
                                  <p className="text-green-600">
                                    Paid: {formatDate(payment.payment_date)} ({payment.payment_method.replace('_', ' ')}) - {payment.reference}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </NspCard>
                  </div>
                </TabsContent>
              )}

              {/* Timeline Tab */}
              <TabsContent value="timeline" className="space-y-4">
                <NspCard className="p-4">
                  <div className="space-y-4">
                    {timeline.map(event => (
                      <div key={event.id} className="flex gap-3">
                        <div className="flex-shrink-0">
                          <div className="w-2 h-2 bg-nsp-blue rounded-full mt-2"></div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{event.description}</p>
                          <p className="text-xs text-nsp-gray-medium">
                            by {event.created_by_name} • {formatDate(event.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </NspCard>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Quick Actions & Approvals (20%) */}
          <div className="col-span-2 space-y-4">
            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {isPM && (
                  <>
                    <NspButton variant="outline" size="sm" className="w-full" icon={Plus}>
                      Add Team Member
                    </NspButton>
                    <NspButton variant="outline" size="sm" className="w-full" icon={Zap}>
                      Update Phase
                    </NspButton>
                  </>
                )}
                <NspButton variant="outline" size="sm" className="w-full" icon={FileText}>
                  Generate Report
                </NspButton>
                <NspButton variant="outline" size="sm" className="w-full" icon={Calendar}>
                  Schedule Meeting
                </NspButton>
              </div>
            </NspCard>

            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Approvals Obtained</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Site Plan Approved</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Building Permit</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Electrical Permit</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm">Environmental Assessment</span>
                </div>
                <div className="flex items-center gap-2">
                  <X className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-400">Final Inspection</span>
                </div>
              </div>
            </NspCard>

            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Related Links</h3>
              <div className="space-y-2">
                <a href="#" className="flex items-center gap-2 text-sm text-nsp-blue hover:underline">
                  <Paperclip className="h-4 w-4" />
                  Service Agreement
                </a>
                <a href="#" className="flex items-center gap-2 text-sm text-nsp-blue hover:underline">
                  <FileText className="h-4 w-4" />
                  Technical Specifications
                </a>
                <a href="#" className="flex items-center gap-2 text-sm text-nsp-blue hover:underline">
                  <Shield className="h-4 w-4" />
                  Safety Requirements
                </a>
              </div>
            </NspCard>
          </div>
        </div>

        {/* Document History Modal */}
        <Dialog open={docHistoryOpen} onOpenChange={setDocHistoryOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Document Version History</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-sm text-nsp-gray-medium">
                Viewing history for: {selectedDocument?.file_name}
              </p>
              {/* Would show version history here */}
              <div className="space-y-2">
                <div className="p-3 border rounded">
                  <p className="text-sm font-medium">Version 1 (Current)</p>
                  <p className="text-xs text-nsp-gray-medium">
                    Uploaded {selectedDocument && formatDate(selectedDocument.uploaded_at)}
                  </p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}