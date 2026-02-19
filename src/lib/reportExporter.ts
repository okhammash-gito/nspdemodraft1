import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { supabase } from '@/integrations/supabase/client';

// Types for report data
interface ProjectData {
  id: string;
  project_name: string;
  project_number?: string;
  phase: string;
  status: string;
  project_owner?: string;
  account_manager?: string;
  site_address?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

interface TaskData {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority?: string;
  assignee_name?: string;
  due_date?: string;
  completed_at?: string;
}

interface DocumentData {
  id: string;
  document_name: string;
  document_type?: string;
  file_path?: string;
  uploaded_by?: string;
  uploaded_at: string;
  file_size?: number;
}

interface PortfolioStats {
  totalProjects: number;
  projectsByPhase: { [key: string]: number };
  projectsByStatus: { [key: string]: number };
  totalTasks: number;
  completedTasks: number;
  totalDocuments: number;
}

// PDF Export Functions
export class ReportExporter {
  private static addNSPHeader(doc: jsPDF, title: string): number {
    // NSP Header
    doc.setFillColor(0, 84, 166); // NSP Blue
    doc.rect(0, 0, doc.internal.pageSize.width, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Nova Scotia Power', 20, 16);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('PSE Service Portal', doc.internal.pageSize.width - 20, 16, { align: 'right' });
    
    // Report Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 20, 40);
    
    // Date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 50);
    
    return 60; // Return Y position for content start
  }

  private static addFooter(doc: jsPDF) {
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Nova Scotia Power - PSE Service Portal', pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber}`, pageWidth - 20, pageHeight - 10, { align: 'right' });
  }

  static async generateProjectReport(projectId: string): Promise<void> {
    try {
      // Fetch project data
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;

      // Fetch tasks
      const { data: tasks, error: tasksError } = await supabase
        .from('project_tasks')
        .select(`
          id,
          title,
          description,
          status,
          priority,
          due_date,
          completed_at,
          assignee:assignee_id(full_name)
        `)
        .eq('project_id', projectId);

      if (tasksError) throw tasksError;

      // Fetch documents  
      const { data: documents, error: docsError } = await supabase
        .from('project_documents')
        .select(`
          id,
          document_name,
          document_type,
          file_path,
          uploaded_at,
          file_size,
          uploaded_by:uploaded_by_id(full_name)
        `)
        .eq('project_id', projectId);

      if (docsError) throw docsError;

      // Create PDF
      const doc = new jsPDF();
      let yPos = this.addNSPHeader(doc, `Project Report: ${project.project_name}`);

      // Project Summary
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Project Summary', 20, yPos);
      yPos += 15;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      const summaryItems = [
        ['Project Name:', project.project_name],
        ['Project Number:', project.project_number || 'N/A'],
        ['Phase:', project.phase],
        ['Status:', project.status],
        ['Project Owner:', project.project_owner || 'N/A'],
        ['Account Manager:', project.account_manager || 'N/A'],
        ['Site Address:', project.site_address || 'N/A'],
        ['Created:', new Date(project.created_at).toLocaleDateString()],
        ['Last Updated:', new Date(project.updated_at).toLocaleDateString()]
      ];

      summaryItems.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(label, 20, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 80, yPos);
        yPos += 8;
      });

      if (project.description) {
        yPos += 5;
        doc.setFont('helvetica', 'bold');
        doc.text('Description:', 20, yPos);
        yPos += 8;
        doc.setFont('helvetica', 'normal');
        const splitDesc = doc.splitTextToSize(project.description, 150);
        doc.text(splitDesc, 20, yPos);
        yPos += splitDesc.length * 6 + 10;
      }

      // Tasks Section
      yPos += 10;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Tasks', 20, yPos);
      yPos += 15;

      if (tasks && tasks.length > 0) {
        doc.setFontSize(10);
        tasks.forEach((task: any) => {
          if (yPos > 250) {
            doc.addPage();
            yPos = 20;
          }
          
          doc.setFont('helvetica', 'bold');
          doc.text(`• ${task.title}`, 25, yPos);
          yPos += 8;
          
          doc.setFont('helvetica', 'normal');
          if (task.description) {
            const splitDesc = doc.splitTextToSize(task.description, 140);
            doc.text(splitDesc, 30, yPos);
            yPos += splitDesc.length * 5;
          }
          
          doc.text(`Status: ${task.status} | Priority: ${task.priority || 'N/A'}`, 30, yPos);
          yPos += 6;
          doc.text(`Assignee: ${task.assignee?.full_name || 'Unassigned'}`, 30, yPos);
          yPos += 6;
          if (task.due_date) {
            doc.text(`Due: ${new Date(task.due_date).toLocaleDateString()}`, 30, yPos);
            yPos += 6;
          }
          yPos += 8;
        });
      } else {
        doc.setFont('helvetica', 'normal');
        doc.text('No tasks found for this project.', 20, yPos);
      }

      // Documents Section
      yPos += 20;
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Documents', 20, yPos);
      yPos += 15;

      if (documents && documents.length > 0) {
        doc.setFontSize(10);
        documents.forEach((document: any) => {
          if (yPos > 250) {
            doc.addPage();
            yPos = 20;
          }
          
          doc.setFont('helvetica', 'bold');
          doc.text(`• ${document.document_name}`, 25, yPos);
          yPos += 8;
          
          doc.setFont('helvetica', 'normal');
          doc.text(`Type: ${document.document_type || 'N/A'}`, 30, yPos);
          yPos += 6;
          doc.text(`Uploaded by: ${document.uploaded_by?.full_name || 'Unknown'}`, 30, yPos);
          yPos += 6;
          doc.text(`Date: ${new Date(document.uploaded_at).toLocaleDateString()}`, 30, yPos);
          yPos += 6;
          if (document.file_size) {
            doc.text(`Size: ${(document.file_size / 1024 / 1024).toFixed(2)} MB`, 30, yPos);
            yPos += 6;
          }
          yPos += 8;
        });
      } else {
        doc.setFont('helvetica', 'normal');
        doc.text('No documents found for this project.', 20, yPos);
      }

      this.addFooter(doc);
      doc.save(`${project.project_name.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`);
      
    } catch (error) {
      console.error('Error generating project report:', error);
      throw new Error('Failed to generate project report');
    }
  }

  static async generatePortfolioReport(userId: string): Promise<void> {
    try {
      // Fetch user's projects
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .or(`project_owner_id.eq.${userId},account_manager_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (projectsError) throw projectsError;

      // Calculate portfolio stats
      const stats: PortfolioStats = {
        totalProjects: projects?.length || 0,
        projectsByPhase: {},
        projectsByStatus: {},
        totalTasks: 0,
        completedTasks: 0,
        totalDocuments: 0
      };

      projects?.forEach(project => {
        stats.projectsByPhase[project.phase] = (stats.projectsByPhase[project.phase] || 0) + 1;
        stats.projectsByStatus[project.status] = (stats.projectsByStatus[project.status] || 0) + 1;
      });

      // Create PDF
      const doc = new jsPDF();
      let yPos = this.addNSPHeader(doc, 'Portfolio Report');

      // Portfolio Summary
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Portfolio Summary', 20, yPos);
      yPos += 15;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Total Projects: ${stats.totalProjects}`, 20, yPos);
      yPos += 10;

      // Projects by Phase
      doc.setFont('helvetica', 'bold');
      doc.text('Projects by Phase:', 20, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'normal');
      Object.entries(stats.projectsByPhase).forEach(([phase, count]) => {
        doc.text(`  ${phase}: ${count}`, 25, yPos);
        yPos += 6;
      });

      yPos += 10;
      doc.setFont('helvetica', 'bold');
      doc.text('Projects by Status:', 20, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'normal');
      Object.entries(stats.projectsByStatus).forEach(([status, count]) => {
        doc.text(`  ${status}: ${count}`, 25, yPos);
        yPos += 6;
      });

      // Project List
      yPos += 20;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Project List', 20, yPos);
      yPos += 15;

      projects?.forEach((project: any) => {
        if (yPos > 240) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(project.project_name, 20, yPos);
        yPos += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Phase: ${project.phase} | Status: ${project.status}`, 25, yPos);
        yPos += 6;
        doc.text(`Created: ${new Date(project.created_at).toLocaleDateString()}`, 25, yPos);
        yPos += 6;
        if (project.site_address) {
          doc.text(`Location: ${project.site_address}`, 25, yPos);
          yPos += 6;
        }
        yPos += 8;
      });

      this.addFooter(doc);
      doc.save('Portfolio_Report.pdf');
      
    } catch (error) {
      console.error('Error generating portfolio report:', error);
      throw new Error('Failed to generate portfolio report');
    }
  }

  // Excel Export Functions
  static async exportProjectData(projectId: string): Promise<void> {
    try {
      // Fetch all project data
      const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      const { data: tasks } = await supabase
        .from('project_tasks')
        .select(`
          id,
          title,
          description,
          status,
          priority,
          due_date,
          completed_at,
          assignee:assignee_id(full_name)
        `)
        .eq('project_id', projectId);

      const { data: documents } = await supabase
        .from('project_documents')
        .select(`
          id,
          document_name,
          document_type,
          uploaded_at,
          file_size,
          uploaded_by:uploaded_by_id(full_name)
        `)
        .eq('project_id', projectId);

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Project Summary Sheet
      const summaryData = [
        ['Field', 'Value'],
        ['Project Name', project.project_name],
        ['Project Number', project.project_number || ''],
        ['Phase', project.phase],
        ['Status', project.status],
        ['Project Owner', project.project_owner || ''],
        ['Account Manager', project.account_manager || ''],
        ['Site Address', project.site_address || ''],
        ['Description', project.description || ''],
        ['Created', new Date(project.created_at).toLocaleDateString()],
        ['Last Updated', new Date(project.updated_at).toLocaleDateString()]
      ];
      const summaryWS = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWS, 'Project Summary');

      // Tasks Sheet
      if (tasks && tasks.length > 0) {
        const tasksData = [
          ['Title', 'Description', 'Status', 'Priority', 'Assignee', 'Due Date', 'Completed Date']
        ];
        tasks.forEach((task: any) => {
          tasksData.push([
            task.title,
            task.description || '',
            task.status,
            task.priority || '',
            task.assignee?.full_name || '',
            task.due_date ? new Date(task.due_date).toLocaleDateString() : '',
            task.completed_at ? new Date(task.completed_at).toLocaleDateString() : ''
          ]);
        });
        const tasksWS = XLSX.utils.aoa_to_sheet(tasksData);
        XLSX.utils.book_append_sheet(wb, tasksWS, 'Tasks');
      }

      // Documents Sheet
      if (documents && documents.length > 0) {
        const documentsData = [
          ['Document Name', 'Type', 'Uploaded By', 'Upload Date', 'File Size (MB)']
        ];
        documents.forEach((doc: any) => {
          documentsData.push([
            doc.document_name,
            doc.document_type || '',
            doc.uploaded_by?.full_name || '',
            new Date(doc.uploaded_at).toLocaleDateString(),
            doc.file_size ? (doc.file_size / 1024 / 1024).toFixed(2) : ''
          ]);
        });
        const documentsWS = XLSX.utils.aoa_to_sheet(documentsData);
        XLSX.utils.book_append_sheet(wb, documentsWS, 'Documents');
      }

      // Timeline Sheet (Mock data for demo)
      const timelineData = [
        ['Date', 'Event', 'Description'],
        [new Date(project.created_at).toLocaleDateString(), 'Project Created', 'Initial project setup'],
        [new Date().toLocaleDateString(), 'Current Status', `Project in ${project.phase} phase`]
      ];
      const timelineWS = XLSX.utils.aoa_to_sheet(timelineData);
      XLSX.utils.book_append_sheet(wb, timelineWS, 'Timeline');

      // Work Orders Sheet (Mock data for demo)
      const workOrdersData = [
        ['Work Order #', 'Type', 'Status', 'Created Date', 'Description'],
        ['WO-001', 'Installation', 'Completed', new Date().toLocaleDateString(), 'Initial site preparation'],
        ['WO-002', 'Inspection', 'In Progress', new Date().toLocaleDateString(), 'Safety inspection']
      ];
      const workOrdersWS = XLSX.utils.aoa_to_sheet(workOrdersData);
      XLSX.utils.book_append_sheet(wb, workOrdersWS, 'Work Orders');

      // Save file
      XLSX.writeFile(wb, `${project.project_name.replace(/[^a-z0-9]/gi, '_')}_Data.xlsx`);
      
    } catch (error) {
      console.error('Error exporting project data:', error);
      throw new Error('Failed to export project data');
    }
  }

  static async exportPortfolioData(userId: string): Promise<void> {
    try {
      // Fetch user's projects and related data
      const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .or(`project_owner_id.eq.${userId},account_manager_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Portfolio Summary Sheet
      const stats = {
        totalProjects: projects?.length || 0,
        projectsByPhase: {} as any,
        projectsByStatus: {} as any
      };

      projects?.forEach(project => {
        stats.projectsByPhase[project.phase] = (stats.projectsByPhase[project.phase] || 0) + 1;
        stats.projectsByStatus[project.status] = (stats.projectsByStatus[project.status] || 0) + 1;
      });

      const summaryData = [
        ['Metric', 'Value'],
        ['Total Projects', stats.totalProjects],
        ['', ''],
        ['Projects by Phase', ''],
        ...Object.entries(stats.projectsByPhase).map(([phase, count]) => [phase, count]),
        ['', ''],
        ['Projects by Status', ''],
        ...Object.entries(stats.projectsByStatus).map(([status, count]) => [status, count])
      ];
      const summaryWS = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWS, 'Portfolio Summary');

      // All Projects Sheet
      if (projects && projects.length > 0) {
        const projectsData = [
          ['Project Name', 'Number', 'Phase', 'Status', 'Owner', 'Manager', 'Created', 'Updated']
        ];
        projects.forEach(project => {
          projectsData.push([
            project.project_name,
            project.project_number || '',
            project.phase,
            project.status,
            project.project_owner || '',
            project.account_manager || '',
            new Date(project.created_at).toLocaleDateString(),
            new Date(project.updated_at).toLocaleDateString()
          ]);
        });
        const projectsWS = XLSX.utils.aoa_to_sheet(projectsData);
        XLSX.utils.book_append_sheet(wb, projectsWS, 'All Projects');
      }

      // Save file
      XLSX.writeFile(wb, 'Portfolio_Data.xlsx');
      
    } catch (error) {
      console.error('Error exporting portfolio data:', error);
      throw new Error('Failed to export portfolio data');
    }
  }

  static async exportAnalyticsData(): Promise<void> {
    try {
      // Mock analytics data for demo
      const wb = XLSX.utils.book_new();

      // Portal Utilization
      const utilizationData = [
        ['Date', 'Daily Active Users'],
        ...Array.from({ length: 30 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (29 - i));
          const dayOfWeek = date.getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          const users = isWeekend ? Math.floor(Math.random() * 8) + 2 : Math.floor(Math.random() * 20) + 15;
          return [date.toLocaleDateString(), users];
        })
      ];
      const utilizationWS = XLSX.utils.aoa_to_sheet(utilizationData);
      XLSX.utils.book_append_sheet(wb, utilizationWS, 'Portal Utilization');

      // Project Health
      const healthData = [
        ['Phase', 'Project Count'],
        ['Initiation', 8],
        ['Service Plan', 12],
        ['Design & Scoping', 15],
        ['Prep Construction', 9],
        ['Construction', 6],
        ['Final Billing', 4]
      ];
      const healthWS = XLSX.utils.aoa_to_sheet(healthData);
      XLSX.utils.book_append_sheet(wb, healthWS, 'Project Health');

      // Task Performance
      const taskData = [
        ['Status', 'Count'],
        ['Completed', 156],
        ['In Progress', 89],
        ['Pending', 67],
        ['Blocked', 23]
      ];
      const taskWS = XLSX.utils.aoa_to_sheet(taskData);
      XLSX.utils.book_append_sheet(wb, taskWS, 'Task Performance');

      // User Adoption
      const userAdoptionData = [
        ['User', 'Email', 'Role', 'Last Login', 'Projects', 'Tasks Completed'],
        ['Sarah Johnson', 'sarah.johnson@nsp.ca', 'Project Manager', '2024-02-18', 3, 24],
        ['Mike Chen', 'mike.chen@external.com', 'Contractor', '2024-02-17', 1, 18],
        ['Emma Wilson', 'emma.wilson@nsp.ca', 'Account Manager', '2024-02-18', 5, 42],
        ['David Brown', 'david.brown@external.com', 'External Partner', '2024-02-16', 2, 31],
        ['Lisa Anderson', 'lisa.anderson@nsp.ca', 'Project Member', '2024-02-18', 4, 37],
        ['James Taylor', 'james.taylor@external.com', 'Consultant', '2024-02-15', 1, 12],
        ['Maria Garcia', 'maria.garcia@nsp.ca', 'Senior PM', '2024-02-17', 6, 48],
        ['Robert Kim', 'robert.kim@external.com', 'Contractor', '2024-02-14', 2, 29]
      ];
      const userAdoptionWS = XLSX.utils.aoa_to_sheet(userAdoptionData);
      XLSX.utils.book_append_sheet(wb, userAdoptionWS, 'User Adoption');

      // Feedback Data
      const feedbackData = [
        ['Date', 'Rating', 'Category', 'Comment'],
        ['2024-02-18', 5, 'Overall Experience', 'Great improvement in the interface'],
        ['2024-02-17', 4, 'Task Management', 'Very useful for tracking progress'],
        ['2024-02-16', 4, 'Document Management', 'Easy to upload and find documents'],
        ['2024-02-15', 3, 'Communication', 'Could use better notification system'],
        ['2024-02-14', 5, 'Overall Experience', 'Love the new analytics dashboard']
      ];
      const feedbackWS = XLSX.utils.aoa_to_sheet(feedbackData);
      XLSX.utils.book_append_sheet(wb, feedbackWS, 'Feedback Data');

      XLSX.writeFile(wb, 'Analytics_Data.xlsx');
      
    } catch (error) {
      console.error('Error exporting analytics data:', error);
      throw new Error('Failed to export analytics data');
    }
  }
}